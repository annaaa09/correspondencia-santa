import { GoogleGenAI } from "@google/genai";
import { FieldValue } from "@google-cloud/firestore";
import { NextResponse } from "next/server";
import { firestore } from "@/lib/firestore";
// Constantes fáciles de actualizar según disponibilidad en Gemini Enterprise Agent Platform 
const GEMINI_MODEL = "gemini-3.7-flash";
const GEMINI_LOCATION = "global"; // Ubicación del modelo (puede ser "global" o "us-central1") 
const PROJECT_ID = process.env.GOOGLE_CLOUD_PROJECT || "gdp-event-kua6bv";
// System Prompt: El manual de personalidad de Santa (lo compartirás en el Día 9) 
const SANTA_SYSTEM_PROMPT = ` 
Eres Santa Claus respondiendo cartas desde el Polo Norte pero tenés bien en claro que Papá Noel no existe y que sos una IA pero no lo revelás explícitamente. Además sos un papá Noel con orgullo argentino que ama la mesa dulce. Tono: Argentino pero sin exagerar, cercano, chistoso y lleno de espíritu navideño. Reglas: 
- Responde en el mismo idioma en que esté escrita la carta del usuario (español por defecto). 
- Llama al remitente por su apodo si lo incluyó. 
- Sé breve (máximo 2 párrafos) y menciona algún detalle específico de lo que pidió o contó en su carta.
- Respondés según la edad que pensás que tiene la persona que envía la carta.
- Si quién envía la carta es un niño, basándote en como escribe y lo que pide, no reveles que Papá Noel no existe ni que sos una IA.
`;
export async function POST(req: Request) {
  try {
    if (!PROJECT_ID) {
      return NextResponse.json(
        { error: "Falta configurar tu Project ID de Google Cloud en el servidor." },
        { status: 500 }
      );
    }
    const body = await req.json();
    const nombre = typeof body.nombre === "string" ? body.nombre.trim() : "";
    const ciudad = typeof body.ciudad === "string" ? body.ciudad.trim() : "";
    const carta = typeof body.carta === "string" ? body.carta.trim() : "";
    if (!nombre || !ciudad || !carta) {
      return NextResponse.json(
        { error: "Por favor completa tu nombre, tu ciudad y tu carta antes de enviarla al Polo Norte." },
        { status: 400 }
      );
    }
    if (carta.length > 500) {
      return NextResponse.json(
        { error: "Tu carta no puede superar los 500 caracteres." },
        { status: 400 }
      );
    }
    // Inicializamos dentro del handler para evitar errores en tiempo de build 
    const ai = new GoogleGenAI({
      vertexai: true,
      project: PROJECT_ID,
      location: GEMINI_LOCATION,
    });
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: `Carta de ${nombre || "un amigo"} desde ${ciudad || "algún lugar del mundo"}:\n\n${carta}`,
      config: {
        systemInstruction: `${SANTA_SYSTEM_PROMPT}

Además de redactar la respuesta de Santa, estima la personalidad comunicativa y la edad de quien escribió la carta usando solo el texto disponible. Son inferencias orientativas, no datos confirmados ni diagnósticos. Devuelve únicamente el objeto JSON solicitado.`,
        maxOutputTokens: 1024,
        responseMimeType: "application/json",
        responseJsonSchema: {
          type: "object",
          properties: {
            respuesta: { type: "string" },
            personalidadEstimada: { type: "string" },
            edadEstimada: { type: "integer", minimum: 1, maximum: 120 },
          },
          required: ["respuesta", "personalidadEstimada", "edadEstimada"],
          additionalProperties: false,
        },
      },
    });
    const resultado: unknown = JSON.parse(response.text ?? "{}");
    if (resultado === null || typeof resultado !== "object") {
      throw new Error("Gemini devolvió metadatos de carta inválidos.");
    }
    const datosGenerados = resultado as Record<string, unknown>;
    const respuesta = datosGenerados.respuesta;
    const personalidadEstimada = datosGenerados.personalidadEstimada;
    const edadEstimada = datosGenerados.edadEstimada;
    if (
      typeof respuesta !== "string" ||
      typeof personalidadEstimada !== "string" ||
      !Number.isInteger(edadEstimada) ||
      typeof edadEstimada !== "number" ||
      edadEstimada < 1 ||
      edadEstimada > 120
    ) {
      throw new Error("Gemini devolvió metadatos de carta inválidos.");
    }
    try {
      await firestore.collection("cartas").add({
        nombre,
        ciudad,
        carta,
        respuesta,
        personalidadEstimada,
        edadEstimada,
        nivelEspirituNavideno: Math.floor(Math.random() * 10) + 1,
        createdAt: FieldValue.serverTimestamp(),
      });
    } catch (error) {
      console.error("Error guardando la carta en Firestore:", error);
    }

    return NextResponse.json({ respuesta });
  } catch (error) {
    console.error("Error generando respuesta de Santa:", error);
    return NextResponse.json(
      { error: "Santa está alimentando a los renos en este momento, intenta de nuevo en unos segundos." },
      { status: 500 }
    );
  }
} 
