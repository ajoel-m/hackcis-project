# Arquitectura del Sistema — Orientador Vocacional IA
### HACK[CIS] · Track Manantial

**Stack:** Next.js (App Router) · TypeScript · Tailwind CSS · Gemini API (Free Tier) · Web Speech API · JSON Estático · Deploy en Vercel.

---

## 1. Visión General y Diagrama de Componentes

El sistema sigue una **arquitectura híbrida en dos capas**: un **motor determinista** que calcula puntajes y valida restricciones reales sobre datos verificados, y una **capa de IA conversacional** que extrae el perfil humano del estudiante y redacta explicaciones claras sin inventar cifras.

```mermaid
flowchart LR
    U["Estudiante 15 a 17 años / Familia"] --> UI["Frontend Web (Next.js Client)"]

    subgraph Cliente["Capa de Presentación en Navegador"]
        UI --> CHAT["Chat Progresivo 5 a 6 Turnos"]
        UI --> VOZ["Modo Voz Opcional (Web Speech API)"]
        UI --> RES["Tarjetas 2 Capas + Comparativa + Ficha Familia"]
        UI --> GAME["Minijuego: Un día en la vida de..."]
        UI --> OBS["Panel de Observabilidad y FinOps"]
    end

    CHAT -->|"POST /api/chat"| API["Route Handler (/api/chat)"]
    API -->|"Prompt + Top 3 Verificado"| GEM["Gemini API (Free Tier)"]
    API -->|"Si falla cuota o red"| FB["Fallback Determinista Local"]

    RES --> SCORING["Motor Determinista (lib/scoring.ts)"]
    OBS --> SCORING

    subgraph Datos["Capa de Datos Verificados (JSON Estático)"]
        D1["carreras_maestro.json (40 opciones)"]
        D2["instituciones_region.json (84 instituciones)"]
        D3["perfiles_prueba.json (10 perfiles ficticios)"]
        D4["minijuegos_escenarios.json"]
    end

    SCORING --> D1
    SCORING --> D2
    UI --> D3
    GAME --> D4
```

---

## 2. Arquitectura del Motor de Análisis (`motor/scoring.py` / `lib/scoring.ts`)

El motor evalúa las 40 opciones educativas de `carreras_maestro.json` y devuelve un **Top 3 contrastado**, junto con el desglose numérico y las instituciones locales licenciadas.

```mermaid
flowchart TD
    IN["Perfil Estructurado del Estudiante"] --> NORM["Normalización y Expansión de Sinónimos Juveniles"]
    NORM --> EVAL["Evaluación de las 40 Carreras y Programas"]

    subgraph Formula["Fórmula de Puntaje 0 a 100"]
        direction TB
        F1["Afinidad vocacional 30%: intereses + fortalezas + preferencia"]
        F2["Base académica 20%: notas AD-C vs cursos relacionados"]
        F3["Viabilidad económica FinOps 25%: presupuesto vs pensión, pública S/ 0 y Beca 18"]
        F4["Viabilidad geográfica 15%: presencial en su ciudad, virtual o traslado"]
        F5["Prospectiva laboral e IA 10%: demanda, tendencia e impacto IA"]
    end

    EVAL --> Formula
    Formula --> FLOOR["Piso de Afinidad: descarta opciones fuera de vocación"]
    FLOOR --> DIV["Selector de Diversidad Top 3"]

    DIV --> C1["Camino 1: Mejor ajuste global"]
    DIV --> C2["Camino 2: Mejor ajuste práctico (ciudad y presupuesto)"]
    DIV --> C3["Camino 3: Alternativa complementaria o puente"]

    C1 --> OUT["Salida Estructurada + Instituciones Locales + Carreras Afines"]
    C2 --> OUT
    C3 --> OUT
```

### Detalle de cálculo por dimensión

| Dimensión | Peso | Reglas de cálculo |
|---|---|---|
| **Afinidad vocacional** | 30% | Normaliza texto sin tildes, expande términos cotidianos (ej. *videojuegos* → *programar*, *música/videos* → *medios/creatividad*), calcula intersección contra `intereses_afines` y `salidas_laborales`, y aplica un ajuste según preferencia de duración (técnica vs. universitaria). Si no hay coincidencia directa, limita el puntaje para evitar falsos positivos. |
| **Base académica** | 20% | Convierte las notas escolares (`AD = 4`, `A = 3`, `B = 2`, `C = 1`) y promedia el rendimiento en los `cursos_relacionados` de cada carrera, escalado de 0 a 100. No bloquea opciones por una nota baja. |
| **Viabilidad económica (FinOps)** | 25% | Compara `presupuesto_mensual_soles` contra `pension_min_soles` y `pension_max_soles`. Etiqueta cada opción como: *Dentro de tu presupuesto (privada o pública)* (100 pts), *Accesible en privadas iniciales* (82 pts), *Viable vía institución pública S/ 0* (76–92 pts), *Requiere Beca 18 / beca socioeconómica* (45 pts) o *Supera el presupuesto* (20 pts). |
| **Viabilidad geográfica** | 15% | Cruza `ciudad` del estudiante con `instituciones_region.json` filtrando por tipo (`Universidad` vs. `Instituto`) y áreas/carreras confirmadas. Puntúa 100 si hay oferta presencial pública/accesible local, 80 si solo hay privada local, 65 si tiene modalidad virtual y 25 si requiere traslado. |
| **Prospectiva laboral e IA** | 10% | Combina `demanda_laboral` (hasta 50 pts), `tendencia_sector` (hasta 30 pts) y resiliencia frente a automatización según `impacto_ia` (hasta 20 pts). |

### Regla de diversidad Top 3
Para evitar recomendar tres opciones casi idénticas:
1. Se calcula un **piso de afinidad** (`max(45, 0.60 * max_afinidad)`) que excluye carreras sin relación vocacional real.
2. **Camino 1:** mayor `score_total` dentro del pool viable.
3. **Camino 2:** prioriza viabilidad económica y geográfica (`40% económica + 30% geográfica + 30% afinidad`) con bonificación si contrasta en tipo (*Programa técnico* vs. *Carrera universitaria*).
4. **Camino 3:** prioriza un área distinta a los caminos 1 y 2, penalizando duplicar el mismo nombre base de carrera.

---

## 3. Flujo Conversacional y Capa de IA (`/api/chat`)

La conversación dura **5 a 6 turnos** y separa estrictamente la recolección humana de la recomendación:

1. **Extracción progresiva:** en cada turno, el agente IA recibe el historial y devuelve tanto la siguiente pregunta empática como el estado parcial del perfil JSON (`intereses`, `fortalezas`, `notas`, `ciudad`, `presupuesto`, `preferencia`, `preocupacion`).
2. **Espejo de validación (Turno 5):** antes de recomendar, resume lo comprendido (*"Esto es lo que vemos en usted..."*) para confirmar con el estudiante.
3. **Explicación controlada (Turno 6):** una vez que `lib/scoring.ts` calcula el Top 3, la IA recibe únicamente ese JSON verificado y redacta:
   - *"¿Por qué encaja con usted?"* conectando sus palabras exactas con la carrera.
   - Respuesta empática a su preocupación emocional detectada.
   - Bloque *"Para conversar en casa"* con duración, pensión, becas, instituciones locales, salario referencial y proyección.
4. **Respaldo sin conexión (Fallback):** si Gemini API falla o excede cuota, el servidor/cliente ensambla las explicaciones directamente con plantillas deterministas basadas en el desglose del motor.

---

## 4. Capa de Datos (`data/`)


| Archivo | Contenido | Fuente principal |
|---|---|---|
| `carreras_maestro.json` | 40 carreras/programas con 34 campos normalizados | CSV Manantial + Mi Carrera MTPE + SUNEDU + WEF 2025 + PRONABEC |
| `instituciones_region.json` | 84 instituciones licenciadas en 26 ciudades / 22 regiones | SUNEDU Licenciadas + MINEDU SIGA / SENATI |
| `perfiles_prueba.json` | 10 perfiles ficticios de secundaria para pruebas y demo | CSV Perfiles Manantial |
| `minijuegos_escenarios.json` | Escenarios curados + plantillas por área para el minijuego | Diseño propio sobre `salidas_laborales` |

---

## 5. Subsistema de Voz y Minijuego

- **Voz opcional (Web Speech API):** módulo cliente desacoplado (`VoiceControls`) que usa `SpeechSynthesisUtterance` (es-PE / es-ES) para leer resúmenes cortos y `SpeechRecognition` para dictado, con degradación automática a texto si el navegador no lo soporta.
- **Minijuego ("Un día en la vida de..."):** máquina de estados simple de 3 a 4 escenas de decisión cotidiana. Al finalizar cada escena, muestra una reflexión que conecta la elección del estudiante con sus fortalezas declaradas.

---

## 6. Seguridad, Privacidad y Observabilidad

- **Cero PII de menores:** no se solicitan nombres reales, DNI, correos ni teléfonos; no hay base de datos persistente.
- **Protección de credenciales:** `GEMINI_API_KEY` reside exclusivamente en variables de entorno del servidor (`/api/chat`).
- **Observabilidad y FinOps:** la interfaz incluye un panel técnico colapsable que expone el desglose de puntajes (0–100) por dimensión, las fuentes citadas por cada cifra y el comparativo de retorno educativo (técnica vs. universitaria, pública vs. privada).

---

## 7. Estructura de Carpetas

```text
hackcis/
├── data/                         # JSONs maestros generados desde CSVs verificados
├── motor/                        # Scripts Python de generación y validación de scoring
├── web/                          # Aplicación Next.js (App Router + TypeScript + Tailwind)
│   ├── src/
│   │   ├── app/
│   │   │   ├── api/chat/route.ts # Endpoint de conversación + fallback local
│   │   │   └── page.tsx          # Flujo principal (chat, resultados, minijuego)
│   │   ├── lib/
│   │   │   ├── scoring.ts        # Motor determinista portado de motor/scoring.py
│   │   │   └── minigames.ts      # Escenarios curados + plantillas por área
│   │   └── components/           # Tarjetas, comparativa, voz, observabilidad, ficha familia
└── ARQUITECTURA.md
```
