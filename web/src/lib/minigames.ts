import type { Career } from "./types";

export interface CircuitPiece {
  id: string;
  label: string;
  shape: "straight" | "corner";
  initialRotation: number;
  validRotations: number[];
}

export interface CircuitScenario {
  mode: "circuit";
  careerId: string;
  title: string;
  mission: string;
  sourceLabel: string;
  targetLabel: string;
  pieces: CircuitPiece[];
  successTrait: string;
  successMessage: string;
}

export interface CodeBlockItem {
  id: string;
  label: string;
  correctOrder: number; // 1..4
}

export interface CodeBlocksScenario {
  mode: "code-blocks";
  careerId: string;
  title: string;
  mission: string;
  blocks: CodeBlockItem[];
  successTrait: string;
  successMessage: string;
}

export interface NetworkPacket {
  id: string;
  label: string;
  detail: string;
  shouldBlock: boolean;
}

export interface CyberShieldScenario {
  mode: "cyber-shield";
  careerId: string;
  title: string;
  mission: string;
  packets: NetworkPacket[];
  successTrait: string;
  successMessage: string;
}

export interface BudgetCardItem {
  id: string;
  label: string;
  cost: number;
  impact: number;
  category: string;
}

export interface BudgetKanbanScenario {
  mode: "budget-kanban";
  careerId: string;
  title: string;
  mission: string;
  maxBudget: number;
  targetImpact: number;
  cards: BudgetCardItem[];
  successTrait: string;
  successMessage: string;
}

export interface LedgerRow {
  id: string;
  concept: string;
  recorded: string;
  bank: string;
  hasAnomaly: boolean;
}

export interface LedgerMatchScenario {
  mode: "ledger-match";
  careerId: string;
  title: string;
  mission: string;
  rows: LedgerRow[];
  successTrait: string;
  successMessage: string;
}

export interface MixerSlider {
  id: string;
  label: string;
  initial: number;
  weight: number;
}

export interface MixerScenario {
  mode: "mixer";
  careerId: string;
  title: string;
  mission: string;
  sliders: MixerSlider[];
  targetMin: number;
  targetMax: number;
  successTrait: string;
  successMessage: string;
}

export interface SceneHotspot {
  id: string;
  label: string;
  x: number;
  y: number;
  hasAlert: boolean;
  clue: string;
}

export interface SceneTool {
  id: string;
  label: string;
  icon: "listen" | "stabilize" | "plan";
  isCorrect: boolean;
  feedback: string;
}

export interface IllustratedSceneScenario {
  mode: "scene";
  careerId: string;
  title: string;
  mission: string;
  setting: "clinic" | "desk";
  hotspots: SceneHotspot[];
  tools: SceneTool[];
  successTrait: string;
}

export type MinigameScenario =
  | CircuitScenario
  | CodeBlocksScenario
  | CyberShieldScenario
  | BudgetKanbanScenario
  | LedgerMatchScenario
  | MixerScenario
  | IllustratedSceneScenario;

export function getMinigameForCareer(career: Career): MinigameScenario {
  const id = career.id;

  // 1. Code Blocks (Software & Web Development: C03, C27, C30)
  if (id === "C03" || id === "C27" || id === "C30") {
    return {
      mode: "code-blocks",
      careerId: id,
      title: `Ordena la lógica · ${career.nombre}`,
      mission:
        id === "C30"
          ? "Toca los bloques en el orden correcto para que una tienda web cargue y cobre sin errores."
          : "Toca los 4 bloques en secuencia lógica para que la aplicación procese un pedido sin fallos.",
      blocks: [
        { id: "b3", label: "3. Guardar pedido en la base", correctOrder: 3 },
        { id: "b1", label: "1. Verificar datos del usuario", correctOrder: 1 },
        { id: "b4", label: "4. Mostrar confirmación visual", correctOrder: 4 },
        { id: "b2", label: "2. Calcular total y descuento", correctOrder: 2 },
      ],
      successTrait: "Pensamiento algorítmico y orden lógico",
      successMessage: `¡Programa ejecutado sin errores! En ${career.nombre} divides problemas grandes en pasos ordenados.`,
    };
  }

  // 2. Cyber Shield / Network Firewall (Sistemas, Ciberseguridad, Redes, Soporte TI: C01, C04, C28, C29)
  if (id === "C01" || id === "C04" || id === "C28" || id === "C29") {
    return {
      mode: "cyber-shield",
      careerId: id,
      title: `Escudo de Red · ${career.nombre}`,
      mission:
        "Están entrando 4 conexiones al sistema de la empresa. Toca cada una para decidir si la DEJAS PASAR o la BLOQUEAS en el firewall.",
      packets: [
        {
          id: "pk1",
          label: "Acceso HTTPS del equipo",
          detail: "Certificado verificado · Oficina Lima",
          shouldBlock: false,
        },
        {
          id: "pk2",
          label: "Intento en Puerto 22",
          detail: "420 claves fallidas desde IP desconocida",
          shouldBlock: true,
        },
        {
          id: "pk3",
          label: "Respaldo nocturno",
          detail: "Servidor interno autorizado",
          shouldBlock: false,
        },
        {
          id: "pk4",
          label: "Adjunto .exe oculto",
          detail: "Correo externo imitando a Finanzas",
          shouldBlock: true,
        },
      ],
      successTrait: "Criterio de seguridad y análisis de red",
      successMessage: `¡Servidor protegido! En ${career.nombre} mantienes los servicios seguros y disponibles para las personas.`,
    };
  }

  // 3. Budget Kanban (Administración, Negocios Int., Ing. Industrial, Logística: C06, C16, C20, C36, C38)
  if (id === "C06" || id === "C16" || id === "C20" || id === "C36" || id === "C38") {
    return {
      mode: "budget-kanban",
      careerId: id,
      title: `Tablero de decisiones · ${career.nombre}`,
      mission:
        "Tienes S/ 10,000 de presupuesto trimestral. Activa las inversiones correctas para lograr al menos 75 puntos de impacto sin pasarte del tope.",
      maxBudget: 10000,
      targetImpact: 75,
      cards: [
        {
          id: "k1",
          label: "Automatizar control de inventario",
          cost: 4000,
          impact: 38,
          category: "Eficiencia",
        },
        {
          id: "k2",
          label: "Capacitar al equipo en ventas y servicio",
          cost: 3000,
          impact: 30,
          category: "Personas",
        },
        {
          id: "k3",
          label: "Remodelar sala VIP sin clientes",
          cost: 4500,
          impact: 10,
          category: "Bajo retorno",
        },
        {
          id: "k4",
          label: "Mejorar rutas de despacho y proveedores",
          cost: 2500,
          impact: 26,
          category: "Operación",
        },
      ],
      successTrait: "Visión estratégica y optimización FinOps",
      successMessage: `¡Meta superada cuidando la caja! En ${career.nombre} priorizas dónde invertir cada sol para generar resultados reales.`,
    };
  }

  // 4. Ledger / Data Anomaly Match (Ciencia de Datos, Contabilidad, Economía: C02, C17, C18, C37)
  if (id === "C02" || id === "C17" || id === "C18" || id === "C37") {
    const isData = id === "C02" || id === "C18";
    return {
      mode: "ledger-match",
      careerId: id,
      title: isData
        ? `Caza de anomalías · ${career.nombre}`
        : `Cuadre de caja · ${career.nombre}`,
      mission: isData
        ? "Revisa esta tabla de métricas reales y marca las 2 filas con datos atípicos o inconsistentes antes de entrenar el modelo."
        : "Compara el registro interno frente al banco y marca los 2 movimientos que explican el descuadre.",
      rows: isData
        ? [
            { id: "r1", concept: "Ventas Lima", recorded: "1,420 unid.", bank: "Normal", hasAnomaly: false },
            { id: "r2", concept: "Edad cliente #89", recorded: "245 años", bank: "Error captura", hasAnomaly: true },
            { id: "r3", concept: "Ticket promedio", recorded: "S/ 84.50", bank: "Normal", hasAnomaly: false },
            { id: "r4", concept: "Tráfico web 3 AM", recorded: "+9,800% bots", bank: "Pico anómalo", hasAnomaly: true },
          ]
        : [
            { id: "r1", concept: "Ventas POS día 12", recorded: "S/ 4,200", bank: "S/ 4,200", hasAnomaly: false },
            { id: "r2", concept: "Factura #408", recorded: "S/ 640 (x2)", bank: "S/ 1,280", hasAnomaly: true },
            { id: "r3", concept: "Planilla mensual", recorded: "S/ 8,500", bank: "S/ 8,500", hasAnomaly: false },
            { id: "r4", concept: "Comisión no reg.", recorded: "S/ 0", bank: "-S/ 180", hasAnomaly: true },
          ],
      successTrait: "Precisión analítica y detección de patrones",
      successMessage: `¡Anomalías detectadas! En ${career.nombre} conviertes datos desordenados en decisiones confiables.`,
    };
  }

  // 5. Circuit for Physical Engineering & Industry (C05, C07, C08, C09, C10, C31, C32, C33)
  if (career.area === "Ingeniería" || career.area === "Industria") {
    return {
      mode: "circuit",
      careerId: id,
      title: `Tablero técnico · ${career.nombre}`,
      mission:
        "La línea de operación está desconectada. Toca cada módulo para girarlo hasta encender la planta.",
      sourceLabel: "Energía",
      targetLabel: "Planta",
      pieces: [
        { id: "p1", label: "Sensor", shape: "straight", initialRotation: 90, validRotations: [0, 180] },
        { id: "p2", label: "Control", shape: "corner", initialRotation: 180, validRotations: [0] },
        { id: "p3", label: "Salida", shape: "straight", initialRotation: 90, validRotations: [0, 180] },
      ],
      successTrait: "Diagnóstico espacial y criterio técnico",
      successMessage: `¡Operación restablecida! En ${career.nombre} resuelves fallas reales conectando sistemas físicos.`,
    };
  }

  // 6. Visual Mixer for Art, Design, Marketing & Gastronomy (C19, C25, C26, C35, C39)
  if (
    career.area === "Arte y diseño" ||
    id === "C19" ||
    id === "C35"
  ) {
    return {
      mode: "mixer",
      careerId: id,
      title: `Mesa de equilibrio · ${career.nombre}`,
      mission:
        "Ajusta los 3 controles creativos y de costo hasta llevar la aguja a la zona verde de equilibrio.",
      sliders: [
        { id: "s1", label: "Propuesta creativa", initial: 35, weight: 0.45 },
        { id: "s2", label: "Claridad al público", initial: 40, weight: 0.4 },
        { id: "s3", label: "Control de presupuesto", initial: 80, weight: 0.15 },
      ],
      targetMin: 72,
      targetMax: 92,
      successTrait: "Equilibrio entre creatividad y viabilidad",
      successMessage: `¡Equilibrio logrado! En ${career.nombre} combinas estética, mensaje y presupuesto.`,
    };
  }

  // 7. Illustrated Scene for Health, Social Sciences, Education, Law & Tourism
  const isHealth = career.area === "Salud";
  return {
    mode: "scene",
    careerId: id,
    title: `Escena interactiva · ${career.nombre}`,
    mission: isHealth
      ? "Toca los objetos de la escena clínica para descubrir qué necesita el paciente y aplica la acción correcta."
      : "Explora los objetos de la escena para detectar el problema principal y elige cómo intervenir.",
    setting: isHealth ? "clinic" : "desk",
    hotspots: isHealth
      ? [
          { id: "h1", label: "Monitor", x: 74, y: 56, hasAlert: true, clue: "ALERTA: Presión elevada (165/100) por olvido de medicación." },
          { id: "h2", label: "Paciente", x: 165, y: 86, hasAlert: false, clue: "Comenta que no entendió los horarios de sus pastillas." },
          { id: "h3", label: "Receta", x: 262, y: 112, hasAlert: false, clue: "Letra pequeña difícil de leer sin apoyo." },
          { id: "h4", label: "Reloj", x: 294, y: 42, hasAlert: false, clue: "Control en 10 minutos." },
        ]
      : [
          { id: "h1", label: "Persona", x: 92, y: 84, hasAlert: true, clue: "ALERTA: Confusión frente a una decisión o trámite clave." },
          { id: "h2", label: "Mapa / Pizarra", x: 184, y: 52, hasAlert: false, clue: "Muestra 3 opciones sin orden de prioridad." },
          { id: "h3", label: "Carpeta", x: 268, y: 110, hasAlert: false, clue: "Documentos completos y en regla." },
          { id: "h4", label: "Reloj", x: 304, y: 40, hasAlert: false, clue: "Plazo límite esta semana." },
        ],
    tools: isHealth
      ? [
          { id: "t1", label: "Escuchar y calmar", icon: "listen", isCorrect: false, feedback: "Ayuda emocionalmente, pero además necesita entender su horario médico." },
          { id: "t2", label: "Estabilizar + guía visual", icon: "stabilize", isCorrect: true, feedback: "¡Excelente! Atendiste la presión y dejaste un horario claro para su familia." },
          { id: "t3", label: "Solo archivar", icon: "plan", isCorrect: false, feedback: "Archivar sin orientar al paciente deja el problema sin resolver." },
        ]
      : [
          { id: "t1", label: "Escuchar primero", icon: "listen", isCorrect: true, feedback: "¡Acertado! Escuchar y ordenar prioridades despeja el conflicto." },
          { id: "t2", label: "Apurar el cierre", icon: "stabilize", isCorrect: false, feedback: "Apurar sin aclarar dudas genera errores posteriores." },
          { id: "t3", label: "Plan paso a paso", icon: "plan", isCorrect: true, feedback: "¡Muy bien! Traducir lo complejo en pasos simples es clave aquí." },
        ],
    successTrait: isHealth ? "Empatía clínica y cuidado humano" : "Escucha activa y orientación clara",
  };
}
