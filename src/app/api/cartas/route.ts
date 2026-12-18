import { NextResponse } from "next/server";
import { firestore } from "@/lib/firestore";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  try {
    const snapshot = await firestore
      .collection("cartas")
      .orderBy("createdAt", "desc")
      .limit(20)
      .get();

    const cartas = snapshot.docs.map((document) => {
      const data = document.data();
      return {
        id: document.id,
        nombre: data.nombre,
        ciudad: data.ciudad,
        respuesta: data.respuesta,
        createdAt: data.createdAt.toDate().toISOString(),
      };
    });

    return NextResponse.json({ cartas });
  } catch (error) {
    console.error("Error leyendo cartas recientes de Firestore:", error);
    return NextResponse.json(
      { error: "No se pudieron cargar las cartas recientes." },
      { status: 500 }
    );
  }
}