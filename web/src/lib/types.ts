export interface RiasecVector {
  R: number;
  I: number;
  A: number;
  S: number;
  E: number;
  C: number;
}

export interface Career {
  id: string;
  nombre: string;
  tipo: string;
  area: string;
  duracion_anios: number;
  duracion_detalle: string;
  pension_min_soles: number;
  pension_max_soles: number;
  tiene_opcion_publica: boolean;
  riasec: RiasecVector;
  grupo_mtpe?: string | null;
  puestos_proyectados_2026?: number | null;
  cursos_relacionados: string[];
  intereses_afines: string[];
  salario_egresado_min_soles: number;
  salario_egresado_max_soles: number;
  salario_fuente: string;
  demanda_laboral: string;
  tendencia_sector: string;
  demanda_tendencia_fuente: string;
  tiempo_primer_empleo_ref: string;
  tiempo_primer_empleo_fuente: string;
  impacto_ia: string;
  impacto_ia_detalle: string;
  impacto_ia_fuente: string;
  beca18_elegible: boolean;
  becas_otras: string;
  universidades_referencia_publica: string[];
  universidades_referencia_privada: string[];
  disponibilidad_regiones: string[];
  modalidad: string[];
  instituciones_becas_fuente: string;
  carreras_afines_ids: string[];
  ruta_continuidad: string;
  cursos_representativos: string[];
  salidas_laborales: string[];
  requisitos: string[];
}

export interface Institution {
  ciudad: string;
  region: string;
  institucion: string;
  sigla: string;
  tipo_institucion: string;
  gestion: string;
  licenciamiento_fuente: string;
  areas_carreras_confirmadas: string[];
}

export interface StudentProfile {
  id: string;
  edad: number;
  grado: string;
  ciudad: string;
  intereses: string[];
  fortalezas: string[];
  notas: Record<string, string>;
  presupuesto_mensual_soles: number;
  preferencia: string;
  preocupacion: string;
  riasec_boost?: Partial<RiasecVector>;
}

export interface ScoreBreakdown {
  afinidad: number;
  academica: number;
  economica: number;
  geografica: number;
  prospectiva: number;
}

export interface ScoredCareer {
  id: string;
  nombre: string;
  tipo: string;
  area: string;
  duracion_anios: number;
  duracion_detalle: string;
  score_total: number;
  rol_camino: string;
  desglose: ScoreBreakdown;
  etiqueta_economica: string;
  etiqueta_geografica: string;
  instituciones_locales: Array<{
    sigla: string;
    nombre: string;
    gestion: string;
    licenciamiento: string;
  }>;
  region_summary?: {
    departamento: string;
    total: number;
    publicas: number;
    privadas: number;
    top: Array<{
      universidad: string;
      gestion: string;
      correspondencia: string;
      denominacion: string;
      locales: number;
    }>;
  };
  carreras_afines: Array<{ id: string; nombre: string }>;
  carrera: Career;
}

export interface BecaItem {
  id: string;
  nombre: string;
  entidad: string;
  tipo: string;
  url: string;
}

export type SuneduResumenMap = Record<
  string,
  Record<
    string,
    {
      total: number;
      publicas: number;
      privadas: number;
      top: Array<{
        universidad: string;
        gestion: string;
        correspondencia: string;
        denominacion: string;
        locales: number;
      }>;
    }
  >
>;

export interface EvaluationResult {
  perfil_id: string;
  ciudad: string;
  presupuesto_mensual_soles: number;
  preocupacion: string;
  top3: ScoredCareer[];
}
