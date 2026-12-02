"""3-Phase RIASEC Vectorial Scoring Engine for vocational orientation."""

import json
import math
import unicodedata
from pathlib import Path
from typing import Any

DATA_DIR = Path(__file__).resolve().parent.parent / "datasets" / "processed"
GRADE_POINTS = {"AD": 4.0, "A": 3.0, "B": 2.0, "C": 1.0}
RIASEC_KEYS = ("R", "I", "A", "S", "E", "C")

RIASEC_KEYWORDS: dict[str, tuple[str, ...]] = {
    "R": (
        "maquina", "auto", "reparar", "armar", "circuito", "robotica",
        "construccion", "campo", "trabajo manual", "instalacion",
        "electricidad", "naturaleza", "deporte", "redes", "cocinar",
    ),
    "I": (
        "tecnologia", "programar", "videojuego", "dato", "investigar",
        "analizar", "ciencia", "logica", "observacion", "calculo",
        "seguridad digital", "redes", "software", "salud",
    ),
    "A": (
        "dibujar", "diseno", "musica", "video", "creatividad",
        "comunicacion visual", "contar historias", "medios",
        "redes sociales", "cocinar", "arte", "arquitectura",
    ),
    "S": (
        "salud", "ayudar a personas", "empatia", "escuchar",
        "atender personas", "ensenar", "comunidad", "sociabilidad",
        "idioma", "viajar", "psicologia",
    ),
    "E": (
        "negocio", "emprender", "liderar", "debatir", "argumentacion",
        "justicia", "iniciativa", "viajar", "marketing", "ventas",
    ),
    "C": (
        "numero", "orden", "organizar", "responsabilidad",
        "paciencia", "redaccion", "leer", "contabilidad", "finanzas",
    ),
}

SUBJECT_RIASEC: dict[str, tuple[str, ...]] = {
    "matematica": ("I", "C"),
    "ciencia y tecnologia": ("I", "R"),
    "arte y cultura": ("A",),
    "comunicacion": ("S", "A", "E"),
    "ciencias sociales": ("S", "E"),
    "ingles": ("S", "E"),
    "educacion para el trabajo": ("R", "E", "C"),
}


def normalize(text: str) -> str:
    """Lowercase and remove diacritics for reliable matching."""
    nfkd = unicodedata.normalize("NFKD", text.lower().strip())
    return "".join(ch for ch in nfkd if not unicodedata.combining(ch))


def build_student_riasec(perfil: dict[str, Any]) -> dict[str, float]:
    """Build 6D RIASEC vector from interests, strengths, grades, and role dilemmas."""
    vec = {k: 0.5 for k in RIASEC_KEYS}

    # 1. Explicit dilemma boosts (from 4-step interactive chat)
    for k, val in perfil.get("riasec_boost", {}).items():
        if k in vec:
            vec[k] += float(val)

    # 2. Interests (weight 2.5) and strengths (weight 1.5)
    for item in perfil.get("intereses", []):
        norm = normalize(item)
        for dim, kws in RIASEC_KEYWORDS.items():
            if any(kw in norm or norm in kw for kw in kws):
                vec[dim] += 2.5

    for item in perfil.get("fortalezas", []):
        norm = normalize(item)
        for dim, kws in RIASEC_KEYWORDS.items():
            if any(kw in norm or norm in kw for kw in kws):
                vec[dim] += 1.5

    # 3. School grades subtle signal
    for subj, grade in perfil.get("notas", {}).items():
        pts = GRADE_POINTS.get(grade, 2.0)
        if pts >= 3.0:
            delta = 1.2 if pts == 4.0 else 0.6
            for dim in SUBJECT_RIASEC.get(normalize(subj), ()):
                vec[dim] += delta

    return vec


def cosine_similarity(v1: dict[str, float], v2: dict[str, float]) -> float:
    """Compute cosine similarity (0..100) between two 6D RIASEC vectors."""
    dot = sum(v1[k] * float(v2[k]) for k in RIASEC_KEYS)
    n1 = math.sqrt(sum(v1[k] ** 2 for k in RIASEC_KEYS))
    n2 = math.sqrt(sum(float(v2[k]) ** 2 for k in RIASEC_KEYS))
    if n1 == 0 or n2 == 0:
        return 50.0
    return round((dot / (n1 * n2)) * 100.0, 1)


def lexical_bonus(perfil: dict[str, Any], carrera: dict[str, Any]) -> float:
    """Small direct lexical match bonus (0..12) when explicit interests match career tags."""
    direct = [normalize(x) for x in perfil.get("intereses", [])]
    tags = normalize(
        " ".join(
            carrera.get("intereses_afines", [])
            + [carrera["nombre"]]
            + carrera.get("salidas_laborales", [])
        )
    )
    hits = sum(1 for d in direct if len(d) > 3 and d in tags)
    return min(12.0, hits * 5.0)


def score_academic(perfil: dict[str, Any], carrera: dict[str, Any]) -> float:
    """Compute academic base score (0..100) from school grades vs related courses."""
    notas = {normalize(k): v for k, v in perfil.get("notas", {}).items()}
    cursos = carrera.get("cursos_relacionados", [])
    if not cursos:
        return 70.0
    pts = [GRADE_POINTS.get(notas.get(normalize(c), "B"), 2.0) for c in cursos]
    return round((sum(pts) / len(pts) / 4.0) * 100.0, 1)


def score_economic(perfil: dict[str, Any], carrera: dict[str, Any]) -> tuple[float, str]:
    """Compute FinOps economic viability score (0..100) and human label."""
    budget = perfil.get("presupuesto_mensual_soles", 0)
    p_min = carrera["pension_min_soles"]
    p_max = carrera["pension_max_soles"]
    is_public = carrera["tiene_opcion_publica"]
    beca18 = carrera["beca18_elegible"]
    pref = normalize(perfil.get("preferencia", ""))

    if budget >= p_max:
        return 100.0, "Dentro de su presupuesto (privada o pública)"
    if p_min > 0 and budget >= p_min:
        return 82.0, "Accesible en opciones privadas dentro de su presupuesto"
    if is_public:
        if "publica" in pref or "beca" in pref or budget <= 600:
            return 92.0, "Viable mediante institución pública (pensión S/ 0)"
        return 76.0, "Viable vía pública (S/ 0); privadas superan su presupuesto"
    if beca18:
        return 45.0, "Requiere beca (ej. Beca 18 o beca socioeconómica)"
    return 20.0, "Supera su presupuesto mensual actual"


def find_local_institutions(
    ciudad: str, carrera: dict[str, Any], instituciones: list[dict[str, Any]]
) -> list[dict[str, Any]]:
    """Return licensed institutions in the student's city matching the career."""
    city_norm = normalize(ciudad)
    nombre_norm = normalize(carrera["nombre"])
    area_norm = normalize(carrera["area"])
    is_univ = carrera["tipo"] == "Carrera universitaria"

    matched = []
    for inst in instituciones:
        if normalize(inst["ciudad"]) != city_norm:
            continue
        if is_univ != (inst["tipo_institucion"] == "Universidad"):
            continue
        areas_conf = [normalize(a) for a in inst.get("areas_carreras_confirmadas", [])]
        if any(nombre_norm in a or a in nombre_norm or area_norm == a for a in areas_conf):
            matched.append(inst)
    return matched


def score_geographic(
    perfil: dict[str, Any],
    carrera: dict[str, Any],
    instituciones: list[dict[str, Any]],
) -> tuple[float, str, list[dict[str, Any]]]:
    """Compute geographic viability score (0..100), label, and local institutions."""
    ciudad = perfil.get("ciudad", "")
    local_insts = find_local_institutions(ciudad, carrera, instituciones)
    modalidades = [normalize(m) for m in carrera.get("modalidad", [])]

    if local_insts:
        has_public = any(i["gestion"] == "Pública" for i in local_insts)
        if perfil.get("presupuesto_mensual_soles", 0) <= 600 and not has_public:
            return 80.0, f"Disponible en {ciudad} (solo gestión privada)", local_insts
        return 100.0, f"Disponible presencial en {ciudad}", local_insts

    if "virtual" in modalidades or "semipresencial" in modalidades:
        return 65.0, f"Sin sede confirmada en {ciudad}; opción virtual disponible", []

    return 25.0, f"No confirmada en {ciudad}; requeriría traslado", []


def score_prospectiva(carrera: dict[str, Any]) -> float:
    """Compute labor market & AI resilience score (0..100)."""
    demanda_map = {"Alta": 50.0, "Media-Alta": 42.0, "Media": 32.0, "Baja": 20.0}
    tendencia_map = {
        "En alza muy fuerte": 30.0,
        "En alza fuerte": 26.0,
        "En alza": 22.0,
        "En alza (post-pandemia)": 22.0,
        "Estable-En alza": 18.0,
        "Estable": 14.0,
    }
    ia_map = {"Baja": 20.0, "Baja-Media": 17.0, "Media": 14.0, "Media-Alta": 10.0, "Alta": 7.0}
    return round(
        demanda_map.get(carrera["demanda_laboral"], 30.0)
        + tendencia_map.get(carrera["tendencia_sector"], 15.0)
        + ia_map.get(carrera["impacto_ia"], 12.0),
        1,
    )


def concern_weights(perfil: dict[str, Any]) -> tuple[float, float, float, bool]:
    """Recalibrate (w_eco, w_geo, w_pro, prefer_short) based on student concern."""
    concern = normalize(perfil.get("preocupacion", ""))
    pref = normalize(perfil.get("preferencia", ""))
    prefer_short = any(k in concern or k in pref for k in ("larga", "corta", "pronto", "tecnico", "trabajar y estudiar"))

    if any(k in concern for k in ("cara", "pagar", "dinero", "pension")):
        return 0.50, 0.25, 0.25, prefer_short
    if any(k in concern for k in ("ciudad", "mudarse", "cerca")):
        return 0.30, 0.50, 0.20, prefer_short
    if any(k in concern for k in ("presion", "trabajo")):
        return 0.25, 0.25, 0.50, prefer_short
    return 0.40, 0.30, 0.30, prefer_short


def evaluate_profile(
    perfil: dict[str, Any],
    carreras: list[dict[str, Any]],
    instituciones: list[dict[str, Any]],
) -> dict[str, Any]:
    """3-Phase evaluation: Intrinsic RIASEC filter -> Viability -> Strategic Top 3."""
    carreras_by_id = {c["id"]: c for c in carreras}
    student_vec = build_student_riasec(perfil)
    w_eco, w_geo, w_pro, prefer_short = concern_weights(perfil)
    pref = normalize(perfil.get("preferencia", ""))

    scored: list[dict[str, Any]] = []
    for c in carreras:
        s_riasec = cosine_similarity(student_vec, c["riasec"])
        s_aca = score_academic(perfil, c)
        lex = lexical_bonus(perfil, c)
        intrinsic = min(100.0, round(0.74 * s_riasec + 0.20 * s_aca + lex, 1))

        s_eco, eco_label = score_economic(perfil, c)
        s_geo, geo_label, local_insts = score_geographic(perfil, c, instituciones)
        s_pro = score_prospectiva(c)
        viability = round(w_eco * s_eco + w_geo * s_geo + w_pro * s_pro, 1)

        is_tech = c["tipo"] == "Programa técnico"
        pref_bonus = 0.0
        if prefer_short and is_tech:
            pref_bonus = 6.0
        elif "universidad" in pref and not is_tech:
            pref_bonus = 5.0

        total = round(min(100.0, 0.65 * intrinsic + 0.35 * viability + pref_bonus), 1)

        scored.append({
            "id": c["id"],
            "nombre": c["nombre"],
            "tipo": c["tipo"],
            "area": c["area"],
            "duracion_anios": c["duracion_anios"],
            "duracion_detalle": c["duracion_detalle"],
            "intrinsic": intrinsic,
            "viability": viability,
            "score_total": total,
            "desglose": {
                "afinidad": round(s_riasec, 1),
                "academica": s_aca,
                "economica": s_eco,
                "geografica": s_geo,
                "prospectiva": s_pro,
            },
            "etiqueta_economica": eco_label,
            "etiqueta_geografica": geo_label,
            "instituciones_locales": [
                {"sigla": i["sigla"], "nombre": i["institucion"], "gestion": i["gestion"]}
                for i in local_insts
            ],
            "carreras_afines": [
                {"id": aid, "nombre": carreras_by_id[aid]["nombre"]}
                for aid in c.get("carreras_afines_ids", [])
                if aid in carreras_by_id
            ],
            "carrera": c,
        })

    # Phase A Hard Compatibility Filter: only careers with genuine vocational match enter the pool
    max_intrinsic = max(x["intrinsic"] for x in scored)
    threshold = max(55.0, max_intrinsic * 0.78)
    pool = sorted(
        [x for x in scored if x["intrinsic"] >= threshold],
        key=lambda x: x["score_total"],
        reverse=True,
    )
    if len(pool) < 3:
        pool = sorted(scored, key=lambda x: x["intrinsic"], reverse=True)[:5]

    # Phase C: Strategic 3-Role Portfolio inside the compatible pool
    top3: list[dict[str, Any]] = []
    c1 = dict(pool[0], rol_camino="Camino Ideal (máxima afinidad)")
    top3.append(c1)

    c2_candidates = [x for x in pool[1:] if x["id"] != c1["id"]]
    if c2_candidates:
        c2_pick = max(
            c2_candidates,
            key=lambda x: (
                0.40 * x["intrinsic"]
                + 0.60 * x["viability"]
                + (8.0 if x["tipo"] != c1["tipo"] else 0.0)
            ),
        )
        c2 = dict(c2_pick, rol_camino="Ruta Ágil / FinOps (ciudad y presupuesto)")
        top3.append(c2)

    used_ids = {x["id"] for x in top3}
    c1_affines = set(c1["carrera"].get("carreras_afines_ids", []))
    c1_base = normalize(c1["nombre"].split("(")[0])
    c3_candidates = [x for x in pool if x["id"] not in used_ids]
    if c3_candidates:
        c3_pick = max(
            c3_candidates,
            key=lambda x: (
                x["score_total"]
                + (8.0 if x["id"] in c1_affines else 0.0)
                - (10.0 if normalize(x["nombre"].split("(")[0]) == c1_base else 0.0)
            ),
        )
        c3 = dict(c3_pick, rol_camino="Camino Puente (alternativa conectada)")
        top3.append(c3)

    return {
        "perfil_id": perfil["id"],
        "ciudad": perfil["ciudad"],
        "presupuesto_mensual_soles": perfil["presupuesto_mensual_soles"],
        "preocupacion": perfil["preocupacion"],
        "top3": top3,
    }


def load_data() -> tuple[list[dict[str, Any]], list[dict[str, Any]], list[dict[str, Any]]]:
    """Load unified JSON datasets."""
    carreras = json.loads((DATA_DIR / "carreras_maestro.json").read_text(encoding="utf-8"))
    instituciones = json.loads((DATA_DIR / "instituciones_region.json").read_text(encoding="utf-8"))
    perfiles = json.loads((DATA_DIR / "perfiles_prueba.json").read_text(encoding="utf-8"))
    return carreras, instituciones, perfiles
