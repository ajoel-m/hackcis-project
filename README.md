# Ruta Vocacional — Orientador Educativo y Financiero IA

Prototipo desarrollado para **HACK[CIS] · Track Educación (Manantial)** orientado a estudiantes de 4.° y 5.° de secundaria (15–17 años) y sus familias en el Perú.

Cruza intereses, estilo de trabajo (modelo RIASEC de 6 dimensiones), rendimiento escolar, presupuesto familiar y ubicación geográfica con datos oficiales del Perú para proponer **3 caminos educativos contrastados** y explicarlos en lenguaje claro.

---

## Características principales

- **Motor Vectorial RIASEC en 3 Fases (`motor/scoring.py`, `web/src/lib/scoring.ts`):**
  1. *Compatibilidad intrínseca:* similitud coseno en 6 dimensiones (`R, I, A, S, E, C`) + base académica con filtro de umbral vocacional.
  2. *Viabilidad realista (FinOps + Geografía):* evaluación de pensión vs. presupuesto, opción pública (`S/ 0`), becas y oferta regional en los **25 departamentos del Perú**.
  3. *Portafolio estratégico:* entrega **Camino Ideal**, **Ruta Ágil / FinOps** y **Camino Puente**, recalibrando los pesos según la preocupación principal del estudiante.
- **Experiencia de 4 pasos sin saturación:** flujo interactivo con micro-dilemas de rol, modo voz opcional (*Web Speech API*) y botón de **Modo jurado** con los 10 perfiles ficticios de prueba.
- **Objetos visuales rápidos:** gráfico Radar SVG, cuadrante comparativo de 3 burbujas, balanza FinOps (*Esfuerzo vs. Retorno*), línea de tiempo año por año y ficha resumida compartible por WhatsApp o PDF.
- **Minijuegos gráficos por área:** circuito rotable SVG (*Tecnología / Ingeniería / Industria*), mezclador en vivo (*Negocios / Diseño*) y escena ilustrada interactiva (*Salud / Sociales / Servicios*).
- **Capa IA controlada con respaldo local:** utiliza Gemini API (`/api/chat`) cuando `GEMINI_API_KEY` está configurada, y cuenta con respaldo determinista sin conexión (*fallback*) que nunca inventa cifras.

---

## Fuentes oficiales utilizadas

- **SUNEDU (noviembre 2026):** registro de programas universitarios licenciados en los 25 departamentos (`datasets/raw/programas_universidades_2026.csv`).
- **MTPE — Encuesta de Demanda Ocupacional (EDO 2026) & Mi Carrera:** puestos proyectados por grupo ocupacional y salarios referenciales (`18–29` años).
- **PRONABEC & BCP:** programas de becas (`Beca 18`, `Beca Perú`, `Beca Permanencia`, `Becas BCP`).
- **WEF Future of Jobs 2025 / OCDE:** análisis cualitativo de impacto de la IA por categoría ocupacional.

---

## Estructura del repositorio

```text
hackcis/
├── README.md
├── docs/
│   ├── ARQUITECTURA.md           # Arquitectura del sistema y del motor
│   └── diccionario-datos.md      # Diccionario de columnas y fuentes
├── datasets/
│   ├── raw/                      # Fuentes originales del reto y datos oficiales
│   ├── enriched/                 # Catálogos enriquecidos y curados
│   └── processed/                # JSONs maestros generados por build_data.py
├── motor/
│   ├── build_data.py             # Pipeline de generación de JSONs
│   ├── scoring.py                # Motor RIASEC en 3 fases (Python)
│   └── test_profiles.py          # Validación contra los 10 perfiles ficticios
└── web/                          # Aplicación Next.js (App Router + TypeScript + Tailwind)
```

---

## Cómo ejecutarlo en local

### Requisitos
- Node.js 20+ y `pnpm`
- Python 3.10+ *(solo si desea regenerar los JSONs desde los CSVs)*

### Levantar la aplicación web
```bash
pnpm --dir web install
pnpm --dir web dev
```
Abrir `http://localhost:3000`.

*(Opcional)* Para habilitar explicaciones redactadas por Gemini API, cree `web/.env.local` con:
```env
GEMINI_API_KEY=tu_clave_de_gemini
```

### Regenerar datasets y probar el motor en Python
```bash
python motor/build_data.py
python motor/test_profiles.py
```
