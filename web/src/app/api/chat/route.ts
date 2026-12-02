import { NextResponse } from "next/server";
import { buildFallbackExplanation } from "@/lib/explanations";
import type { EvaluationResult, StudentProfile } from "@/lib/types";

interface ExplainRequest {
  profile: StudentProfile;
  evaluation: EvaluationResult;
}

export async function GET() {
  const aiAvailable = Boolean(process.env.GEMINI_API_KEY?.trim());
  return NextResponse.json({ aiAvailable });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as ExplainRequest;
    const { profile, evaluation } = body;

    if (!profile || !evaluation || !Array.isArray(evaluation.top3)) {
      return NextResponse.json(
        { error: "Datos de perfil o evaluación incompletos." },
        { status: 400 }
      );
    }

    const fallback = buildFallbackExplanation(profile, evaluation);
    const apiKey = process.env.GEMINI_API_KEY?.trim();

    if (!apiKey) {
      return NextResponse.json({
        ...fallback,
        source: "no-api-key",
      });
    }

    const compactTop3 = evaluation.top3.map((item) => ({
      id: item.id,
      nombre: item.nombre,
      tipo: item.tipo,
      duracion_detalle: item.duracion_detalle,
      rol_camino: item.rol_camino,
      etiqueta_economica: item.etiqueta_economica,
      etiqueta_geografica: item.etiqueta_geografica,
      instituciones_locales: item.instituciones_locales.map(
        (i) => `${i.nombre || i.sigla} (${i.gestion})`
      ),
      salario_min: item.carrera.salario_egresado_min_soles,
      salario_max: item.carrera.salario_egresado_max_soles,
      salario_fuente: item.carrera.salario_fuente,
      demanda: item.carrera.demanda_laboral,
      tendencia: item.carrera.tendencia_sector,
      impacto_ia_detalle: item.carrera.impacto_ia_detalle,
      salidas_laborales: item.carrera.salidas_laborales,
    }));

    const prompt = `Eres un orientador vocacional peruano empático y claro.
Reglas obligatorias:
1. Escribe SOLO en español peruano formal, SIN voseo (usa "usted" o trato neutro respetuoso, nunca "vos", "tenés", "podés").
2. NO inventes carreras, cifras, salarios, universidades ni becas que no estén en el JSON provisto.
3. Responde a la preocupación emocional del estudiante y su familia con calidez y datos concretos.
4. Devuelve estrictamente un JSON válido con esta estructura:
{
  "empathyMessage": "2 a 3 oraciones reconociendo sus fortalezas, su preocupación y recordando que la herramienta orienta pero no decide",
  "careerReasons": { "<id>": "2 oraciones claras explicando por qué encaja con el estudiante" },
  "familyNotes": { "<id>": "2 a 3 oraciones prácticas para los padres: duración, costo/opción pública, sueldo referencial y salidas" }
}

Perfil del estudiante:
${JSON.stringify({
  edad: profile.edad,
  ciudad: profile.ciudad,
  intereses: profile.intereses,
  fortalezas: profile.fortalezas,
  presupuesto_mensual_soles: profile.presupuesto_mensual_soles,
  preferencia: profile.preferencia,
  preocupacion: profile.preocupacion,
})}

Top 3 verificado:
${JSON.stringify(compactTop3)}`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    try {
      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.4,
              responseMimeType: "application/json",
            },
          }),
        }
      );

      clearTimeout(timeout);

      if (!geminiRes.ok) {
        return NextResponse.json(fallback);
      }

      const data = await geminiRes.json();
      const rawText =
        data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
      const parsed = JSON.parse(rawText);

      if (
        typeof parsed?.empathyMessage === "string" &&
        parsed?.careerReasons &&
        parsed?.familyNotes
      ) {
        return NextResponse.json({
          empathyMessage: parsed.empathyMessage,
          careerReasons: { ...fallback.careerReasons, ...parsed.careerReasons },
          familyNotes: { ...fallback.familyNotes, ...parsed.familyNotes },
          source: "gemini",
        });
      }
      return NextResponse.json(fallback);
    } catch {
      clearTimeout(timeout);
      return NextResponse.json(fallback);
    }
  } catch {
    return NextResponse.json(
      { error: "No se pudo procesar la solicitud." },
      { status: 500 }
    );
  }
}
