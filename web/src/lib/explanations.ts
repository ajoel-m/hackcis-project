import type { EvaluationResult, ScoredCareer, StudentProfile } from "./types";

export interface ExplainedResult {
  empathyMessage: string;
  careerReasons: Record<string, string>;
  familyNotes: Record<string, string>;
  source: "gemini" | "no-api-key" | "fallback";
}

function buildCareerReason(item: ScoredCareer, perfil: StudentProfile): string {
  const c = item.carrera;
  const interesesMatch = perfil.intereses.slice(0, 2).join(" y ");
  const cursosMatch = c.cursos_relacionados.slice(0, 2).join(" y ");
  const insts =
    item.instituciones_locales.length > 0
      ? ` Además, cuenta con opciones licenciadas en ${perfil.ciudad} (${item.instituciones_locales
          .slice(0, 2)
          .map((i) => i.nombre || i.sigla)
          .join(", ")}).`
      : "";

  return `Se alinea con su interés en ${interesesMatch || c.area.toLowerCase()} y aprovecha su base en ${cursosMatch}. ${item.etiqueta_economica}.${insts}`;
}

function buildFamilyNote(item: ScoredCareer, perfil: StudentProfile): string {
  const c = item.carrera;
  const pubText = c.tiene_opcion_publica
    ? "Existe opción pública con pensión S/ 0"
    : `Pensión referencial desde S/ ${c.pension_min_soles}/mes`;
  const becaText = c.beca18_elegible ? "y aplica a Beca 18 (PRONABEC)" : "";
  const salario = `S/ ${c.salario_egresado_min_soles.toLocaleString("es-PE")} a S/ ${c.salario_egresado_max_soles.toLocaleString("es-PE")}/mes`;

  return `${c.nombre} dura ${c.duracion_detalle}. ${pubText} ${becaText}. Al egresar, el rango salarial formal referencial es de ${salario} (${c.salario_fuente}) y su proyección es "${c.tendencia_sector}". Preocupación considerada: "${perfil.preocupacion || "elegir con claridad"}".`;
}

export function buildFallbackExplanation(
  perfil: StudentProfile,
  evaluation: EvaluationResult
): ExplainedResult {
  const concern = perfil.preocupacion
    ? `Tomando en cuenta su preocupación ("${perfil.preocupacion}"), `
    : "";

  const empathyMessage =
    `${concern}no tiene que tomar esta decisión a ciegas ni solo. ` +
    `Cruzamos sus intereses en ${perfil.intereses.join(", ") || "sus áreas favoritas"}, ` +
    `su presupuesto referencial de S/ ${perfil.presupuesto_mensual_soles}/mes y la oferta real en ${perfil.ciudad} ` +
    `para presentarle tres caminos concretos y comparables. Recuerde que esta herramienta orienta con datos reales; la decisión final es suya.`;

  const careerReasons: Record<string, string> = {};
  const familyNotes: Record<string, string> = {};

  for (const item of evaluation.top3) {
    careerReasons[item.id] = buildCareerReason(item, perfil);
    familyNotes[item.id] = buildFamilyNote(item, perfil);
  }

  return {
    empathyMessage,
    careerReasons,
    familyNotes,
    source: "fallback",
  };
}
