# Diccionario de columnas — manantial-carreras-enriquecido.csv
# Versión 1.1 · 29-nov-2026

| Columna | Tipo | Descripción | Fuente |
|---------|------|-------------|--------|
| id | String | Código único (C01–C40) | CSV Manantial |
| nombre | String | Nombre de la carrera o programa | CSV Manantial |
| tipo | String | "Carrera universitaria" o "Programa técnico" | CSV Manantial |
| area | String | Área temática general | CSV Manantial |
| duracion_anios | Integer | Duración total en años | CSV Manantial |
| duracion_detalle | String | Desglose: años + ciclos + internado/SERUMS si aplica | Instituciones oficiales |
| pension_min_soles | Integer | Pensión mínima mensual referencial en soles (0 = pública disponible) | CSV Manantial |
| pension_max_soles | Integer | Pensión máxima mensual referencial en soles | CSV Manantial |
| tiene_opcion_publica | String | "Sí" / "No" — si existe oferta en universidad/instituto público | SUNEDU / MINEDU |
| salario_egresado_min_soles | Integer | Salario mínimo referencial para egresados jóvenes (18–29 años), mercado formal | Mi Carrera MTPE / referencial sector |
| salario_egresado_max_soles | Integer | Salario máximo referencial para egresados jóvenes (18–29 años), mercado formal | Mi Carrera MTPE / referencial sector |
| salario_fuente | String | Fuente exacta del dato salarial por fila | Ver columna por fila |
| demanda_laboral | String | Alta / Media-Alta / Media / Baja — demanda en mercado formal peruano | Mi Carrera MTPE / INEI |
| tendencia_sector | String | En alza fuerte / En alza / Estable / Estable-En alza / Presión | Mi Carrera / BCRP / INEI |
| demanda_tendencia_fuente | String | Fuente exacta de demanda y tendencia por fila | Ver columna por fila |
| tiempo_primer_empleo_ref | String | Tiempo referencial al primer empleo formal por área (SUNEDU) o indicador de no disponibilidad | SUNEDU III/IV Informe Bienal / INEI |
| tiempo_primer_empleo_fuente | String | Fuente exacta y nivel de granularidad del tiempo al primer empleo | Ver columna por fila |
| impacto_ia | String | Baja / Baja-Media / Media / Media-Alta / Alta — riesgo de automatización | WEF Future of Jobs 2025 / OCDE |
| impacto_ia_detalle | String | Explicación en lenguaje simple para un estudiante de secundaria | WEF 2025 / OCDE / referencial |
| impacto_ia_fuente | String | Fuente exacta del análisis de impacto IA por fila | Ver columna por fila |
| beca18_elegible | String | "Sí" / "No" — elegibilidad general según PRONABEC 2025 | PRONABEC 2025 |
| becas_otras | String | Otras becas o financiamiento disponible | PRONABEC / instituciones |
| universidades_referencia_publica | String | Universidades o institutos públicos de referencia nacional | SUNEDU / MINEDU SIGA |
| universidades_referencia_privada | String | Universidades o institutos privados de referencia nacional | SUNEDU / QS Latam / América Economía |
| disponibilidad_regiones | String | Regiones donde se dicta presencialmente | SUNEDU / MINEDU SIGA |
| modalidad | String | Presencial / Semipresencial / Virtual | Instituciones |
| instituciones_becas_fuente | String | Fuente exacta de instituciones y becas por fila | Ver columna por fila |
| carreras_afines_ids | String | IDs de carreras afines separadas por punto y coma | Mapeado manual sobre CSV |
| ruta_continuidad | String | Articulación técnico→universitario, posgrados o certificaciones | MINEDU / instituciones |
| cursos_representativos | String | 4–5 cursos típicos de la carrera, en lenguaje cotidiano | Mallas institucionales |
| salidas_laborales | String | Roles concretos de trabajo | CSV Manantial |
| requisitos | String | Requisitos de admisión | CSV Manantial |

---

## Notas de veracidad

- **Salarios (`salario_fuente`):** Los valores marcados como *Mi Carrera MTPE 2024* provienen de la planilla electrónica formal (T-Registro / PLAME), segmento 18–29 años. Los marcados como *referencial sector* se apoyan en portales de empleo (LinkedIn Salary, Indeed Perú, Computrabajo) cuando Mi Carrera no publica el dato desagregado.
- **Tiempo al primer empleo (`tiempo_primer_empleo_ref`):** No existe un reporte abierto desagregado por cada una de las 40 carreras. El dato incluido proviene del **III/IV Informe Bienal de SUNEDU** y de la **Encuesta Nacional a Egresados Universitarios del INEI** (~4.4 meses en promedio general formal; menos de 1 mes si hubo prácticas previas, con desglose por grandes áreas). Para programas técnicos se indica explícitamente que no está desagregado en fuentes abiertas.
- **Impacto IA (`impacto_ia_fuente`):** Clasificación cualitativa basada en **WEF Future of Jobs Report 2025** y **OCDE**, mapeada por categoría ocupacional.
- **Instituciones y becas (`instituciones_becas_fuente`):** Universidades licenciadas por **SUNEDU**, institutos por **MINEDU SIGA**, rankings **QS Latam** y elegibilidad general de **PRONABEC Beca 18-2025**. La elegibilidad específica por sede y programa debe validarse en `pronabec.gob.pe/beca-18/`.

## Pendientes opcionales para producción

- `tiempo_primer_empleo_ref` desagregado por carrera individual (requeriría consulta interactiva directa en `micarrera.trabajo.gob.pe`).
- `disponibilidad_regiones` y `universidades_referencia` exhaustivas por cada ciudad del Perú (requeriría cruce completo con el buscador de carreras de SUNEDU y SIGA).
