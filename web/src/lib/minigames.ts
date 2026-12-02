import type { Career } from "./types";

export interface CircuitPiece {
  id: string;
  label: string;
  shape: "straight" | "corner";
  initialRotation: number; // 0, 90, 180, 270
  validRotations: number[]; // e.g. [0, 180] for straight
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
  | MixerScenario
  | IllustratedSceneScenario;

export function getMinigameForCareer(career: Career): MinigameScenario {
  // 1. Circuit / Flow Puzzle for Tech, Engineering & Industry
  if (
    career.area === "Tecnología" ||
    career.area === "Ingeniería" ||
    career.area === "Industria"
  ) {
    const isTech = career.area === "Tecnología";
    return {
      mode: "circuit",
      careerId: career.id,
      title: `Conecta el flujo · ${career.nombre}`,
      mission: isTech
        ? "La señal se interrumpió entre la aplicación y el usuario. Toca cada módulo para girarlo hasta que la ruta quede conectada en verde."
        : "La línea de operación está desconectada. Toca cada pieza del tablero para alinearla y encender el sistema.",
      sourceLabel: isTech ? "Datos" : "Energía",
      targetLabel: isTech ? "Usuario" : "Planta",
      pieces: [
        {
          id: "p1",
          label: isTech ? "API" : "Sensor",
          shape: "straight",
          initialRotation: 90,
          validRotations: [0, 180],
        },
        {
          id: "p2",
          label: isTech ? "Caché" : "Control",
          shape: "corner",
          initialRotation: 180,
          validRotations: [0],
        },
        {
          id: "p3",
          label: isTech ? "Red" : "Salida",
          shape: "straight",
          initialRotation: 90,
          validRotations: [0, 180],
        },
      ],
      successTrait: "Pensamiento lógico y diagnóstico espacial",
      successMessage: `¡Flujo restablecido! En ${career.nombre} conectas piezas complejas paso a paso para que todo funcione.`,
    };
  }

  // 2. Real-Time Visual Mixer for Business & Art/Design
  if (career.area === "Negocios" || career.area === "Arte y diseño") {
    const isArt = career.area === "Arte y diseño";
    return {
      mode: "mixer",
      careerId: career.id,
      title: `Mezclador en vivo · ${career.nombre}`,
      mission: isArt
        ? "Ajusta los 3 controles de tu campaña creativa hasta llevar la aguja a la zona verde de equilibrio (sin pasarte del presupuesto)."
        : "Equilibra los 3 indicadores financieros del negocio hasta llevar el medidor a la zona verde sostenible.",
      sliders: isArt
        ? [
            { id: "s1", label: "Idea visual", initial: 35, weight: 0.45 },
            { id: "s2", label: "Claridad mensaje", initial: 40, weight: 0.4 },
            { id: "s3", label: "Ahorro presupuesto", initial: 80, weight: 0.15 },
          ]
        : [
            { id: "s1", label: "Control de costos", initial: 30, weight: 0.4 },
            { id: "s2", label: "Rotación de stock", initial: 45, weight: 0.35 },
            { id: "s3", label: "Margen justo", initial: 50, weight: 0.25 },
          ],
      targetMin: 72,
      targetMax: 92,
      successTrait: isArt
        ? "Equilibrio entre creatividad y estrategia"
        : "Criterio FinOps y toma de decisiones",
      successMessage: isArt
        ? "¡Equilibrio logrado! Combinaste estética con un mensaje claro y costo controlado."
        : "¡Negocio saludable! Lograste cuidar la caja sin frenar las ventas.",
    };
  }

  // 3. Illustrated Scene "Tap & Solve" for Health, Social Sciences & Services
  const isHealth = career.area === "Salud";
  return {
    mode: "scene",
    careerId: career.id,
    title: `Escena interactiva · ${career.nombre}`,
    mission: isHealth
      ? "Toca los objetos de la escena clínica para descubrir qué necesita el paciente y aplica la herramienta adecuada."
      : "Explora los elementos de la escena para detectar el problema principal y elige cómo intervenir.",
    setting: isHealth ? "clinic" : "desk",
    hotspots: isHealth
      ? [
          {
            id: "h1",
            label: "Monitor",
            x: 74,
            y: 56,
            hasAlert: true,
            clue: "ALERTA: Presión elevada (165/100) por estrés y olvido de medicación.",
          },
          {
            id: "h2",
            label: "Paciente",
            x: 165,
            y: 86,
            hasAlert: false,
            clue: "Comenta que dejó sus pastillas porque no entendió los horarios.",
          },
          {
            id: "h3",
            label: "Receta",
            x: 262,
            y: 112,
            hasAlert: false,
            clue: "Letra pequeña difícil de leer sin ayuda.",
          },
          {
            id: "h4",
            label: "Reloj",
            x: 294,
            y: 42,
            hasAlert: false,
            clue: "Turno de control en 10 minutos.",
          },
        ]
      : [
          {
            id: "h1",
            label: "Persona",
            x: 92,
            y: 84,
            hasAlert: true,
            clue: "ALERTA: Confusión frente a un trámite o decisión importante.",
          },
          {
            id: "h2",
            label: "Mapa / Pizarra",
            x: 184,
            y: 52,
            hasAlert: false,
            clue: "Muestra 3 rutas posibles pero sin orden de prioridad.",
          },
          {
            id: "h3",
            label: "Carpeta",
            x: 268,
            y: 110,
            hasAlert: false,
            clue: "Documentos completos y en regla.",
          },
          {
            id: "h4",
            label: "Reloj",
            x: 304,
            y: 40,
            hasAlert: false,
            clue: "Plazo límite esta semana.",
          },
        ],
    tools: isHealth
      ? [
          {
            id: "t1",
            label: "Escuchar y calmar",
            icon: "listen",
            isCorrect: false,
            feedback: "Ayuda emocionalmente, pero además necesita entender su horario médico.",
          },
          {
            id: "t2",
            label: "Estabilizar + guía visual",
            icon: "stabilize",
            isCorrect: true,
            feedback: "¡Excelente! Atendiste la presión y dejaste un horario claro para su familia.",
          },
          {
            id: "t3",
            label: "Solo archivar",
            icon: "plan",
            isCorrect: false,
            feedback: "Archivar sin orientar al paciente deja el problema sin resolver.",
          },
        ]
      : [
          {
            id: "t1",
            label: "Escuchar primero",
            icon: "listen",
            isCorrect: true,
            feedback: "¡Acertado! Escuchar y ordenar prioridades despeja el conflicto con claridad.",
          },
          {
            id: "t2",
            label: "Apurar el cierre",
            icon: "stabilize",
            isCorrect: false,
            feedback: "Apurar sin aclarar dudas genera errores posteriores.",
          },
          {
            id: "t3",
            label: "Plan paso a paso",
            icon: "plan",
            isCorrect: true,
            feedback: "¡Muy bien! Traducir lo complejo en pasos simples es clave en esta carrera.",
          },
        ],
    successTrait: isHealth
      ? "Empatía clínica y cuidado humano"
      : "Escucha activa y orientación clara",
  };
}
