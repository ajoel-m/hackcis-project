import type {
  Career,
  EvaluationResult,
  Institution,
  RiasecVector,
  ScoredCareer,
  StudentProfile,
  SuneduResumenMap,
} from "./types";
import suneduResumenData from "@/data/oferta_sunedu_resumen.json";

const SUNEDU_RESUMEN = suneduResumenData as SuneduResumenMap;

const CITY_TO_DEPT: Record<string, string> = {
  lima: "Lima",
  callao: "Callao",
  arequipa: "Arequipa",
  trujillo: "La Libertad",
  "la libertad": "La Libertad",
  cusco: "Cusco",
  piura: "Piura",
  huancayo: "Junín",
  junin: "Junín",
  iquitos: "Loreto",
  loreto: "Loreto",
  chiclayo: "Lambayeque",
  lambayeque: "Lambayeque",
  puno: "Puno",
  huaraz: "Áncash",
  chimbote: "Áncash",
  ancash: "Áncash",
  cajamarca: "Cajamarca",
  jaen: "Cajamarca",
  tacna: "Tacna",
  ica: "Ica",
  ayacucho: "Ayacucho",
  huanuco: "Huánuco",
  "tingo maria": "Huánuco",
  pucallpa: "Ucayali",
  ucayali: "Ucayali",
  tarapoto: "San Martín",
  "san martin": "San Martín",
  moquegua: "Moquegua",
  tumbes: "Tumbes",
  abancay: "Apurímac",
  andahuaylas: "Apurímac",
  apurimac: "Apurímac",
  "puerto maldonado": "Madre de Dios",
  "madre de dios": "Madre de Dios",
  chachapoyas: "Amazonas",
  amazonas: "Amazonas",
  pasco: "Pasco",
  huancavelica: "Huancavelica",
};

function resolveDepartment(ciudad: string): string {
  const norm = normalize(ciudad);
  return CITY_TO_DEPT[norm] ?? ciudad;
}

const GRADE_POINTS: Record<string, number> = {
  AD: 4.0,
  A: 3.0,
  B: 2.0,
  C: 1.0,
};

const RIASEC_KEYS: Array<keyof RiasecVector> = ["R", "I", "A", "S", "E", "C"];

const RIASEC_KEYWORDS: Record<keyof RiasecVector, string[]> = {
  R: [
    "maquina", "auto", "reparar", "armar", "circuito", "robotica",
    "construccion", "campo", "trabajo manual", "instalacion",
    "electricidad", "naturaleza", "deporte", "redes", "cocinar",
  ],
  I: [
    "tecnologia", "programar", "videojuego", "dato", "investigar",
    "analizar", "ciencia", "logica", "observacion", "calculo",
    "seguridad digital", "redes", "software", "salud",
  ],
  A: [
    "dibujar", "diseno", "musica", "video", "creatividad",
    "comunicacion visual", "contar historias", "medios",
    "redes sociales", "cocinar", "arte", "arquitectura",
  ],
  S: [
    "salud", "ayudar a personas", "empatia", "escuchar",
    "atender personas", "ensenar", "comunidad", "sociabilidad",
    "idioma", "viajar", "psicologia",
  ],
  E: [
    "negocio", "emprender", "liderar", "debatir", "argumentacion",
    "justicia", "iniciativa", "viajar", "marketing", "ventas",
  ],
  C: [
    "numero", "orden", "organizar", "responsabilidad",
    "paciencia", "redaccion", "leer", "contabilidad", "finanzas",
  ],
};

const SUBJECT_RIASEC: Record<string, Array<keyof RiasecVector>> = {
  matematica: ["I", "C"],
  "ciencia y tecnologia": ["I", "R"],
  "arte y cultura": ["A"],
  comunicacion: ["S", "A", "E"],
  "ciencias sociales": ["S", "E"],
  ingles: ["S", "E"],
  "educacion para el trabajo": ["R", "E", "C"],
};

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function buildStudentRiasec(perfil: StudentProfile): RiasecVector {
  const vec: RiasecVector = { R: 0.5, I: 0.5, A: 0.5, S: 0.5, E: 0.5, C: 0.5 };

  if (perfil.riasec_boost) {
    for (const k of RIASEC_KEYS) {
      const val = perfil.riasec_boost[k];
      if (typeof val === "number") {
        vec[k] += val;
      }
    }
  }

  for (const item of perfil.intereses || []) {
    const norm = normalize(item);
    for (const dim of RIASEC_KEYS) {
      if (RIASEC_KEYWORDS[dim].some((kw) => norm.includes(kw) || kw.includes(norm))) {
        vec[dim] += 2.5;
      }
    }
  }

  for (const item of perfil.fortalezas || []) {
    const norm = normalize(item);
    for (const dim of RIASEC_KEYS) {
      if (RIASEC_KEYWORDS[dim].some((kw) => norm.includes(kw) || kw.includes(norm))) {
        vec[dim] += 1.5;
      }
    }
  }

  for (const [subj, grade] of Object.entries(perfil.notas || {})) {
    const pts = GRADE_POINTS[grade] ?? 2.0;
    if (pts >= 3.0) {
      const delta = pts === 4.0 ? 1.2 : 0.6;
      for (const dim of SUBJECT_RIASEC[normalize(subj)] || []) {
        vec[dim] += delta;
      }
    }
  }

  return vec;
}

function cosineSimilarity(v1: RiasecVector, v2: RiasecVector): number {
  let dot = 0;
  let n1 = 0;
  let n2 = 0;
  for (const k of RIASEC_KEYS) {
    dot += v1[k] * v2[k];
    n1 += v1[k] ** 2;
    n2 += v2[k] ** 2;
  }
  const denom = Math.sqrt(n1) * Math.sqrt(n2);
  if (denom === 0) return 50;
  return Math.round((dot / denom) * 1000) / 10;
}

function lexicalBonus(perfil: StudentProfile, carrera: Career): number {
  const direct = (perfil.intereses || []).map(normalize);
  const tags = normalize(
    [
      ...(carrera.intereses_afines || []),
      carrera.nombre,
      ...(carrera.salidas_laborales || []),
    ].join(" ")
  );
  const hits = direct.filter((d) => d.length > 3 && tags.includes(d)).length;
  return Math.min(12, hits * 5);
}

function scoreAcademic(perfil: StudentProfile, carrera: Career): number {
  const notasNorm: Record<string, string> = {};
  for (const [k, v] of Object.entries(perfil.notas || {})) {
    notasNorm[normalize(k)] = v;
  }
  const cursos = carrera.cursos_relacionados || [];
  if (cursos.length === 0) return 70;

  const pts = cursos.map((c) => GRADE_POINTS[notasNorm[normalize(c)] || "B"] ?? 2.0);
  const avg = pts.reduce((a, b) => a + b, 0) / pts.length;
  return Math.round((avg / 4.0) * 1000) / 10;
}

function scoreEconomic(
  perfil: StudentProfile,
  carrera: Career
): [number, string] {
  const budget = perfil.presupuesto_mensual_soles || 0;
  const pMin = carrera.pension_min_soles;
  const pMax = carrera.pension_max_soles;
  const isPublic = carrera.tiene_opcion_publica;
  const beca18 = carrera.beca18_elegible;
  const pref = normalize(perfil.preferencia || "");

  if (budget >= pMax) {
    return [100, "Dentro de su presupuesto (privada o pública)"];
  }
  if (pMin > 0 && budget >= pMin) {
    return [82, "Accesible en opciones privadas dentro de su presupuesto"];
  }
  if (isPublic) {
    if (pref.includes("publica") || pref.includes("beca") || budget <= 600) {
      return [92, "Viable mediante institución pública (pensión S/ 0)"];
    }
    return [76, "Viable vía pública (S/ 0); privadas superan su presupuesto"];
  }
  if (beca18) {
    return [45, "Requiere beca (ej. Beca 18 o beca socioeconómica)"];
  }
  return [20, "Supera su presupuesto mensual actual"];
}

export function findLocalInstitutions(
  ciudad: string,
  carrera: Career,
  instituciones: Institution[]
): Institution[] {
  const cityNorm = normalize(ciudad);
  const nombreNorm = normalize(carrera.nombre);
  const areaNorm = normalize(carrera.area);
  const isUniv = carrera.tipo === "Carrera universitaria";

  return instituciones.filter((inst) => {
    if (normalize(inst.ciudad) !== cityNorm) return false;
    if (isUniv !== (inst.tipo_institucion === "Universidad")) return false;
    const areasConf = (inst.areas_carreras_confirmadas || []).map(normalize);
    return areasConf.some(
      (a) => nombreNorm.includes(a) || a.includes(nombreNorm) || areaNorm === a
    );
  });
}

function scoreGeographic(
  perfil: StudentProfile,
  carrera: Career,
  instituciones: Institution[]
): [
  number,
  string,
  Institution[],
  ScoredCareer["region_summary"] | undefined
] {
  const ciudad = perfil.ciudad || "Lima";
  const depto = resolveDepartment(ciudad);
  const isUniv = carrera.tipo === "Carrera universitaria";
  const suneduDepto = SUNEDU_RESUMEN[carrera.id]?.[depto];

  if (isUniv && suneduDepto && suneduDepto.total > 0) {
    const mappedInsts: Institution[] = suneduDepto.top.map((u) => ({
      ciudad,
      region: depto,
      institucion: u.universidad,
      sigla: u.universidad
        .replace(/Universidad Nacional /i, "UN ")
        .replace(/Universidad /i, "U. ")
        .slice(0, 24),
      tipo_institucion: "Universidad",
      gestion: u.gestion === "Público" ? "Pública" : "Privada",
      licenciamiento_fuente: "SUNEDU 2026",
      areas_carreras_confirmadas: [u.denominacion],
    }));

    const hasPublic = suneduDepto.publicas > 0;
    const summary: ScoredCareer["region_summary"] = {
      departamento: depto,
      total: suneduDepto.total,
      publicas: suneduDepto.publicas,
      privadas: suneduDepto.privadas,
      top: suneduDepto.top,
    };

    if ((perfil.presupuesto_mensual_soles || 0) <= 600 && !hasPublic) {
      return [
        80,
        `${suneduDepto.total} opciones en ${depto} (solo privada)`,
        mappedInsts,
        summary,
      ];
    }
    return [
      100,
      `${suneduDepto.total} opciones en ${depto} (${suneduDepto.publicas} pública${suneduDepto.publicas === 1 ? "" : "s"})`,
      mappedInsts,
      summary,
    ];
  }

  const localInsts = findLocalInstitutions(ciudad, carrera, instituciones);
  const modalidades = (carrera.modalidad || []).map(normalize);

  if (localInsts.length > 0) {
    const hasPublic = localInsts.some((i) => i.gestion === "Pública");
    if ((perfil.presupuesto_mensual_soles || 0) <= 600 && !hasPublic) {
      return [80, `Disponible en ${ciudad} (solo gestión privada)`, localInsts, undefined];
    }
    return [100, `Disponible presencial en ${ciudad}`, localInsts, undefined];
  }

  if (modalidades.includes("virtual") || modalidades.includes("semipresencial")) {
    return [65, `Sin sede confirmada en ${ciudad}; opción virtual disponible`, [], undefined];
  }

  return [25, `No confirmada en ${ciudad}; requeriría traslado`, [], undefined];
}

function scoreProspectiva(carrera: Career): number {
  const demandaMap: Record<string, number> = {
    Alta: 50,
    "Media-Alta": 42,
    Media: 32,
    Baja: 20,
  };
  const tendenciaMap: Record<string, number> = {
    "En alza muy fuerte": 30,
    "En alza fuerte": 26,
    "En alza": 22,
    "En alza (post-pandemia)": 22,
    "Estable-En alza": 18,
    Estable: 14,
  };
  const iaMap: Record<string, number> = {
    Baja: 20,
    "Baja-Media": 17,
    Media: 14,
    "Media-Alta": 10,
    Alta: 7,
  };

  const edoBonus =
    typeof carrera.puestos_proyectados_2026 === "number"
      ? Math.min(8, Math.round((carrera.puestos_proyectados_2026 / 5000) * 8))
      : 0;

  return Math.min(
    100,
    Math.round(
      ((demandaMap[carrera.demanda_laboral] ?? 30) +
        (tendenciaMap[carrera.tendencia_sector] ?? 15) +
        (iaMap[carrera.impacto_ia] ?? 12) +
        edoBonus) *
        10
    ) / 10
  );
}

function concernWeights(perfil: StudentProfile): {
  wEco: number;
  wGeo: number;
  wPro: number;
  preferShort: boolean;
} {
  const concern = normalize(perfil.preocupacion || "");
  const pref = normalize(perfil.preferencia || "");
  const preferShort = ["larga", "corta", "pronto", "tecnico", "trabajar y estudiar"].some(
    (k) => concern.includes(k) || pref.includes(k)
  );

  if (["cara", "pagar", "dinero", "pension"].some((k) => concern.includes(k))) {
    return { wEco: 0.5, wGeo: 0.25, wPro: 0.25, preferShort };
  }
  if (["ciudad", "mudarse", "cerca"].some((k) => concern.includes(k))) {
    return { wEco: 0.3, wGeo: 0.5, wPro: 0.2, preferShort };
  }
  if (["presion", "trabajo"].some((k) => concern.includes(k))) {
    return { wEco: 0.25, wGeo: 0.25, wPro: 0.5, preferShort };
  }
  return { wEco: 0.4, wGeo: 0.3, wPro: 0.3, preferShort };
}

export function evaluateProfile(
  perfil: StudentProfile,
  carreras: Career[],
  instituciones: Institution[]
): EvaluationResult {
  const carrerasById = new Map(carreras.map((c) => [c.id, c]));
  const studentVec = buildStudentRiasec(perfil);
  const { wEco, wGeo, wPro, preferShort } = concernWeights(perfil);
  const pref = normalize(perfil.preferencia || "");

  interface InternalScored extends ScoredCareer {
    intrinsic: number;
    viability: number;
  }

  const scored: InternalScored[] = carreras.map((c) => {
    const sRiasec = cosineSimilarity(studentVec, c.riasec);
    const sAca = scoreAcademic(perfil, c);
    const lex = lexicalBonus(perfil, c);
    const intrinsic = Math.min(
      100,
      Math.round((0.74 * sRiasec + 0.2 * sAca + lex) * 10) / 10
    );

    const [sEco, ecoLabel] = scoreEconomic(perfil, c);
    const [sGeo, geoLabel, localInsts, regionSummary] = scoreGeographic(
      perfil,
      c,
      instituciones
    );
    const sPro = scoreProspectiva(c);
    const viability = Math.round((wEco * sEco + wGeo * sGeo + wPro * sPro) * 10) / 10;

    const isTech = c.tipo === "Programa técnico";
    let prefBonus = 0;
    if (preferShort && isTech) prefBonus = 6;
    else if (pref.includes("universidad") && !isTech) prefBonus = 5;

    const total = Math.min(
      100,
      Math.round((0.65 * intrinsic + 0.35 * viability + prefBonus) * 10) / 10
    );

    return {
      id: c.id,
      nombre: c.nombre,
      tipo: c.tipo,
      area: c.area,
      duracion_anios: c.duracion_anios,
      duracion_detalle: c.duracion_detalle,
      intrinsic,
      viability,
      score_total: total,
      rol_camino: "",
      desglose: {
        afinidad: Math.round(sRiasec * 10) / 10,
        academica: sAca,
        economica: sEco,
        geografica: sGeo,
        prospectiva: sPro,
      },
      etiqueta_economica: ecoLabel,
      etiqueta_geografica: geoLabel,
      instituciones_locales: localInsts.map((i) => ({
        sigla: i.sigla,
        nombre: i.institucion,
        gestion: i.gestion,
        licenciamiento: i.licenciamiento_fuente,
      })),
      region_summary: regionSummary,
      carreras_afines: (c.carreras_afines_ids || [])
        .filter((aid) => carrerasById.has(aid))
        .map((aid) => ({
          id: aid,
          nombre: carrerasById.get(aid)!.nombre,
        })),
      carrera: c,
    };
  });

  // Phase A Hard Compatibility Filter
  const maxIntrinsic = Math.max(...scored.map((x) => x.intrinsic));
  const threshold = Math.max(55, maxIntrinsic * 0.78);
  let pool = scored
    .filter((x) => x.intrinsic >= threshold)
    .sort((a, b) => b.score_total - a.score_total);

  if (pool.length < 3) {
    pool = [...scored].sort((a, b) => b.intrinsic - a.intrinsic).slice(0, 5);
  }

  // Phase C: Strategic 3-Role Portfolio inside compatible pool
  const top3: ScoredCareer[] = [];
  if (pool.length > 0) {
    const c1: InternalScored = {
      ...pool[0],
      rol_camino: "Camino Ideal (máxima afinidad)",
    };
    top3.push(c1);

    const c2Candidates = pool.slice(1).filter((x) => x.id !== c1.id);
    if (c2Candidates.length > 0) {
      const c2Pick = c2Candidates.reduce((best, cur) => {
        const score = (x: InternalScored) =>
          0.4 * x.intrinsic +
          0.6 * x.viability +
          (x.tipo !== c1.tipo ? 8 : 0);
        return score(cur) > score(best) ? cur : best;
      }, c2Candidates[0]);
      top3.push({
        ...c2Pick,
        rol_camino: "Ruta Ágil / FinOps (ciudad y presupuesto)",
      });
    }

    const usedIds = new Set(top3.map((x) => x.id));
    const c1Affines = new Set(c1.carrera.carreras_afines_ids || []);
    const c1Base = normalize(c1.nombre.split("(")[0]);
    const c3Candidates = pool.filter((x) => !usedIds.has(x.id));
    if (c3Candidates.length > 0) {
      const c3Pick = c3Candidates.reduce((best, cur) => {
        const score = (x: InternalScored) =>
          x.score_total +
          (c1Affines.has(x.id) ? 8 : 0) -
          (normalize(x.nombre.split("(")[0]) === c1Base ? 10 : 0);
        return score(cur) > score(best) ? cur : best;
      }, c3Candidates[0]);
      top3.push({
        ...c3Pick,
        rol_camino: "Camino Puente (alternativa conectada)",
      });
    }
  }

  return {
    perfil_id: perfil.id,
    ciudad: perfil.ciudad,
    presupuesto_mensual_soles: perfil.presupuesto_mensual_soles,
    preocupacion: perfil.preocupacion,
    top3,
  };
}
