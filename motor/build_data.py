"""Build unified JSON datasets including 6D RIASEC career vectors."""

import csv
import json
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
RAW_DIR = BASE_DIR / "datasets" / "raw"
ENRICHED_DIR = BASE_DIR / "datasets" / "enriched"
DATA_DIR = BASE_DIR / "datasets" / "processed"
WEB_DATA_DIR = BASE_DIR / "web" / "src" / "data"

# Calibrated Holland RIASEC vectors (0..10) for each of the 40 careers
RIASEC_BY_ID: dict[str, dict[str, int]] = {
    "C01": {"R": 4, "I": 9, "A": 3, "S": 3, "E": 5, "C": 7},  # Ing. Sistemas
    "C02": {"R": 2, "I": 10, "A": 2, "S": 2, "E": 4, "C": 8},  # Ciencia de Datos
    "C03": {"R": 3, "I": 9, "A": 5, "S": 2, "E": 4, "C": 7},  # Ing. Software
    "C04": {"R": 4, "I": 10, "A": 1, "S": 2, "E": 3, "C": 8},  # Ciberseguridad
    "C05": {"R": 8, "I": 9, "A": 2, "S": 1, "E": 3, "C": 6},  # Ing. Electrónica
    "C06": {"R": 5, "I": 7, "A": 2, "S": 4, "E": 8, "C": 8},  # Ing. Industrial
    "C07": {"R": 8, "I": 7, "A": 4, "S": 2, "E": 5, "C": 6},  # Ing. Civil
    "C08": {"R": 9, "I": 8, "A": 2, "S": 1, "E": 3, "C": 6},  # Ing. Mecánica
    "C09": {"R": 7, "I": 8, "A": 2, "S": 5, "E": 4, "C": 5},  # Ing. Ambiental
    "C10": {"R": 9, "I": 7, "A": 1, "S": 2, "E": 5, "C": 6},  # Ing. Minas
    "C11": {"R": 4, "I": 9, "A": 1, "S": 9, "E": 3, "C": 5},  # Medicina Humana
    "C12": {"R": 5, "I": 6, "A": 1, "S": 10, "E": 3, "C": 6},  # Enfermería
    "C13": {"R": 1, "I": 7, "A": 3, "S": 10, "E": 4, "C": 4},  # Psicología
    "C14": {"R": 7, "I": 7, "A": 3, "S": 8, "E": 4, "C": 6},  # Odontología
    "C15": {"R": 2, "I": 7, "A": 2, "S": 8, "E": 4, "C": 6},  # Nutrición
    "C16": {"R": 1, "I": 4, "A": 3, "S": 6, "E": 9, "C": 8},  # Administración
    "C17": {"R": 1, "I": 5, "A": 1, "S": 2, "E": 5, "C": 10},  # Contabilidad
    "C18": {"R": 1, "I": 9, "A": 1, "S": 3, "E": 7, "C": 8},  # Economía
    "C19": {"R": 1, "I": 5, "A": 8, "S": 6, "E": 9, "C": 4},  # Marketing
    "C20": {"R": 1, "I": 4, "A": 2, "S": 6, "E": 9, "C": 7},  # Negocios Int.
    "C21": {"R": 1, "I": 7, "A": 3, "S": 7, "E": 9, "C": 7},  # Derecho
    "C22": {"R": 2, "I": 4, "A": 9, "S": 7, "E": 7, "C": 3},  # Cs. Comunicación
    "C23": {"R": 1, "I": 4, "A": 5, "S": 10, "E": 5, "C": 5},  # Educación
    "C24": {"R": 1, "I": 4, "A": 2, "S": 10, "E": 5, "C": 5},  # Trabajo Social
    "C25": {"R": 6, "I": 6, "A": 9, "S": 3, "E": 5, "C": 5},  # Arquitectura
    "C26": {"R": 2, "I": 3, "A": 10, "S": 3, "E": 5, "C": 3},  # Diseño Gráfico
    "C27": {"R": 5, "I": 9, "A": 4, "S": 2, "E": 3, "C": 7},  # Desarrollo Software (téc)
    "C28": {"R": 7, "I": 8, "A": 1, "S": 2, "E": 3, "C": 7},  # Redes y Nube (téc)
    "C29": {"R": 7, "I": 6, "A": 1, "S": 6, "E": 3, "C": 7},  # Soporte TI (téc)
    "C30": {"R": 3, "I": 6, "A": 9, "S": 3, "E": 4, "C": 5},  # Diseño y Des. Web (téc)
    "C31": {"R": 9, "I": 7, "A": 1, "S": 1, "E": 3, "C": 6},  # Electrónica Ind. (téc)
    "C32": {"R": 10, "I": 6, "A": 1, "S": 2, "E": 3, "C": 5},  # Mecatrónica Autom. (téc)
    "C33": {"R": 10, "I": 5, "A": 1, "S": 2, "E": 3, "C": 6},  # Electricidad Ind. (téc)
    "C34": {"R": 5, "I": 5, "A": 1, "S": 10, "E": 2, "C": 6},  # Enfermería Téc.
    "C35": {"R": 7, "I": 2, "A": 8, "S": 5, "E": 6, "C": 4},  # Gastronomía (téc)
    "C36": {"R": 1, "I": 3, "A": 2, "S": 6, "E": 8, "C": 9},  # Admin. Téc.
    "C37": {"R": 1, "I": 4, "A": 1, "S": 2, "E": 4, "C": 10},  # Contabilidad Téc.
    "C38": {"R": 4, "I": 5, "A": 1, "S": 3, "E": 6, "C": 9},  # Logística y Op. (téc)
    "C39": {"R": 1, "I": 4, "A": 9, "S": 5, "E": 8, "C": 4},  # Marketing Digital (téc)
    "C40": {"R": 2, "I": 2, "A": 4, "S": 9, "E": 7, "C": 5},  # Turismo y Hotelería (téc)
}


def split_list(value: str, sep: str = ";") -> list[str]:
    """Split a delimited string into trimmed non-empty items."""
    if not value:
        return []
    return [item.strip() for item in value.split(sep) if item.strip()]


def build_datasets() -> None:
    """Merge original and enriched CSVs into normalized JSON files."""
    DATA_DIR.mkdir(parents=True, exist_ok=True)

    orig_path = RAW_DIR / "manantial-carreras.csv"
    enr_path = ENRICHED_DIR / "manantial-carreras-enriquecido.csv"
    inst_path = ENRICHED_DIR / "instituciones-por-region.csv"
    perf_path = RAW_DIR / "manantial-perfiles.csv"

    with orig_path.open("r", encoding="utf-8-sig", newline="") as f:
        orig_by_id = {row["id"]: row for row in csv.DictReader(f)}

    with enr_path.open("r", encoding="utf-8-sig", newline="") as f:
        enr_rows = list(csv.DictReader(f))

    # Load MTPE EDO 2026 demand by group and career mapping
    otros_dir = RAW_DIR
    mtpe_demanda: dict[tuple[str, str], int] = {}
    with (otros_dir / "demanda_grupos_mtpe.csv").open("r", encoding="utf-8-sig", newline="") as f:
        for row in csv.DictReader(f):
            key = (row["nivel_formativo"].strip(), row["grupo_ocupacional_mtpe"].strip())
            mtpe_demanda[key] = int(row["puestos_proyectados_2026"])

    carrera_grupo: dict[str, dict[str, str]] = {}
    with (otros_dir / "carreras_grupos_demanda.csv").open("r", encoding="utf-8-sig", newline="") as f:
        for row in csv.DictReader(f):
            carrera_grupo[row["id_carrera"].strip()] = row

    carreras = []
    for row in enr_rows:
        cid = row["id"]
        orig = orig_by_id.get(cid, {})
        grp_info = carrera_grupo.get(cid, {})
        nivel = grp_info.get("nivel_formativo", "").strip()
        grupo = grp_info.get("grupo_mtpe_relacionado", "").strip()
        puestos_2026 = mtpe_demanda.get((nivel, grupo)) if grupo else None

        carreras.append({
            "id": cid,
            "nombre": row["nombre"],
            "tipo": row["tipo"],
            "area": row["area"],
            "duracion_anios": int(row["duracion_anios"]),
            "duracion_detalle": row["duracion_detalle"],
            "pension_min_soles": int(row["pension_min_soles"]),
            "pension_max_soles": int(row["pension_max_soles"]),
            "tiene_opcion_publica": row["tiene_opcion_publica"] == "Sí",
            "riasec": RIASEC_BY_ID[cid],
            "grupo_mtpe": grupo or None,
            "puestos_proyectados_2026": puestos_2026,
            "cursos_relacionados": split_list(orig.get("cursos_relacionados", ""), ";"),
            "intereses_afines": split_list(orig.get("intereses_afines", ""), ";"),
            "salario_egresado_min_soles": int(row["salario_egresado_min_soles"]),
            "salario_egresado_max_soles": int(row["salario_egresado_max_soles"]),
            "salario_fuente": row["salario_fuente"],
            "demanda_laboral": row["demanda_laboral"],
            "tendencia_sector": row["tendencia_sector"],
            "demanda_tendencia_fuente": row["demanda_tendencia_fuente"],
            "tiempo_primer_empleo_ref": row["tiempo_primer_empleo_ref"],
            "tiempo_primer_empleo_fuente": row["tiempo_primer_empleo_fuente"],
            "impacto_ia": row["impacto_ia"],
            "impacto_ia_detalle": row["impacto_ia_detalle"],
            "impacto_ia_fuente": row["impacto_ia_fuente"],
            "beca18_elegible": row["beca18_elegible"] == "Sí",
            "becas_otras": row["becas_otras"],
            "universidades_referencia_publica": split_list(row["universidades_referencia_publica"], "·"),
            "universidades_referencia_privada": split_list(row["universidades_referencia_privada"], "·"),
            "disponibilidad_regiones": split_list(row["disponibilidad_regiones"], "·"),
            "modalidad": split_list(row["modalidad"], "/"),
            "instituciones_becas_fuente": row["instituciones_becas_fuente"],
            "carreras_afines_ids": split_list(row["carreras_afines_ids"], ";"),
            "ruta_continuidad": row["ruta_continuidad"],
            "cursos_representativos": split_list(row["cursos_representativos"], "·"),
            "salidas_laborales": split_list(orig.get("salidas_laborales", row["salidas_laborales"]), ";"),
            "requisitos": split_list(row["requisitos"], ";"),
        })

    with inst_path.open("r", encoding="utf-8-sig", newline="") as f:
        instituciones = []
        for row in csv.DictReader(f):
            instituciones.append({
                "ciudad": row["ciudad"],
                "region": row["region"],
                "institucion": row["institucion"],
                "sigla": row["sigla"],
                "tipo_institucion": row["tipo_institucion"],
                "gestion": row["gestion"],
                "licenciamiento_fuente": row["licenciamiento_fuente"],
                "areas_carreras_confirmadas": split_list(row["areas_carreras_confirmadas"], ";"),
            })

    with perf_path.open("r", encoding="utf-8-sig", newline="") as f:
        perfiles = []
        for row in csv.DictReader(f):
            notas = {}
            for key, val in row.items():
                if key.startswith("nota_"):
                    notas[key.replace("nota_", "")] = val
            perfiles.append({
                "id": row["id"],
                "edad": int(row["edad"]),
                "grado": row["grado"],
                "ciudad": row["ciudad"],
                "intereses": split_list(row["intereses"], ";"),
                "fortalezas": split_list(row["fortalezas"], ";"),
                "notas": notas,
                "presupuesto_mensual_soles": int(row["presupuesto_mensual_soles"]),
                "preferencia": row["preferencia"],
                "preocupacion": row["preocupacion"],
            })

    # Build compact SUNEDU 2026 regional summary (max 3 public + 3 private per career+dept)
    sunedu_raw: dict[str, dict[str, list[dict]]] = {}
    with (otros_dir / "universidades_carreras_peru_2026.csv").open("r", encoding="utf-8-sig", newline="") as f:
        for row in csv.DictReader(f):
            cid = row["id_carrera"].strip()
            depto = row["departamento"].strip()
            sunedu_raw.setdefault(cid, {}).setdefault(depto, []).append({
                "universidad": row["universidad"].strip(),
                "gestion": row["tipo_gestion"].strip(),
                "correspondencia": row["tipo_correspondencia"].strip(),
                "denominacion": row["denominacion_sunedu"].strip(),
                "locales": int(row["cantidad_locales"] or 1),
            })

    sunedu_resumen: dict[str, dict[str, dict]] = {}
    for cid, deptos in sunedu_raw.items():
        sunedu_resumen[cid] = {}
        for depto, items in deptos.items():
            # Sort: Exacta first, then more locales
            items_sorted = sorted(
                items,
                key=lambda x: (0 if x["correspondencia"] == "Exacta" else 1, -x["locales"], x["universidad"]),
            )
            pubs = [x for x in items_sorted if x["gestion"] == "Público"]
            privs = [x for x in items_sorted if x["gestion"] == "Privado"]
            sunedu_resumen[cid][depto] = {
                "total": len(items_sorted),
                "publicas": len(pubs),
                "privadas": len(privs),
                "top": pubs[:3] + privs[:3],
            }

    # Load scholarships
    becas = []
    with (otros_dir / "becas.csv").open("r", encoding="utf-8-sig", newline="") as f:
        for row in csv.DictReader(f):
            becas.append({
                "id": row["id_beca"].strip(),
                "nombre": row["nombre"].strip(),
                "entidad": row["entidad"].strip(),
                "tipo": row["tipo_de_apoyo"].strip(),
                "url": row["web_oficial"].strip(),
            })

    outputs = {
        "carreras_maestro.json": carreras,
        "instituciones_region.json": instituciones,
        "perfiles_prueba.json": perfiles,
        "oferta_sunedu_resumen.json": sunedu_resumen,
        "becas.json": becas,
    }
    WEB_DATA_DIR.mkdir(parents=True, exist_ok=True)
    for filename, payload in outputs.items():
        text = json.dumps(payload, ensure_ascii=False, indent=2)
        (DATA_DIR / filename).write_text(text, encoding="utf-8")
        (WEB_DATA_DIR / filename).write_text(text, encoding="utf-8")

    print(
        f"Generated JSONs: {len(carreras)} carreras, "
        f"{len(sunedu_resumen)} carreras SUNEDU-2026, {len(becas)} becas."
    )


if __name__ == "__main__":
    build_datasets()
