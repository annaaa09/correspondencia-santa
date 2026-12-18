"use client";

import { FormEvent, useEffect, useState } from "react";
import type { CartaGuardada } from "@/lib/santa";

const MAX_CARACTERES = 500;

type PestanaBuzon = "postal" | "recientes";

function formatearFecha(iso: string): string {
  try {
    return new Intl.DateTimeFormat("es-ES", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export default function HomePage() {
  const [nombre, setNombre] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [carta, setCarta] = useState("");

  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [pestanaActiva, setPestanaActiva] = useState<PestanaBuzon>("postal");
  const [postalActual, setPostalActual] = useState<CartaGuardada | null>(null);
  const [cartasRecientes, setCartasRecientes] = useState<CartaGuardada[]>([]);
  const [cargandoRecientes, setCargandoRecientes] = useState(false);

  async function cargarCartasRecientes() {
    setCargandoRecientes(true);
    try {
      const res = await fetch("/api/cartas", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { cartas?: CartaGuardada[] };
        setCartasRecientes(data.cartas ?? []);
      }
    } catch {
      // Silencioso en carga inicial; el usuario puede reintentar cambiando de pestaña
    } finally {
      setCargandoRecientes(false);
    }
  }

  useEffect(() => {
    void cargarCartasRecientes();
  }, []);

  async function manejarEnvio(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const nombreLimpio = nombre.trim();
    const ciudadLimpia = ciudad.trim();
    const cartaLimpia = carta.trim();

    if (!nombreLimpio || !ciudadLimpia || !cartaLimpia) {
      setError("Por favor completá tu nombre, tu ciudad y tu carta para Papá Noel.");
      return;
    }

    if (cartaLimpia.length > MAX_CARACTERES) {
      setError(`Tu carta no puede superar los ${MAX_CARACTERES} caracteres.`);
      return;
    }

    setEnviando(true);
    try {
      const res = await fetch("/api/carta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: nombreLimpio,
          ciudad: ciudadLimpia,
          carta: cartaLimpia,
        }),
      });

      const data = (await res.json()) as {
        carta?: CartaGuardada;
        respuesta?: string;
        error?: string;
      };

      const textoRespuesta = data.respuesta ?? data.carta?.respuesta;

      if (!res.ok || !textoRespuesta) {
        setError(data.error ?? "No se pudo enviar tu carta. Inténtalo nuevamente.");
        return;
      }

      const cartaResultante: CartaGuardada = data.carta ?? {
        id: crypto.randomUUID(),
        nombre: nombreLimpio,
        ciudad: ciudadLimpia,
        carta: cartaLimpia,
        respuesta: textoRespuesta,
        createdAt: new Date().toISOString(),
      };

      setPostalActual(cartaResultante);
      setPestanaActiva("postal");
      setCartasRecientes((prev) => [cartaResultante, ...prev]);
      setCarta("");

    } catch {
      setError("Ocurrió un problema de conexión con el Polo Norte. Intenta de nuevo.");
    } finally {
      setEnviando(false);
    }
  }

  const caracteresRestantes = MAX_CARACTERES - carta.length;

  return (
    <div className="fondo-navidad relative min-h-screen overflow-x-hidden font-serif text-[#304830]">
      {/* Estrellas y destellos sutiles con la paleta oficial */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      >
        <span className="absolute left-[8%] top-28 text-lg text-[#A89048]/60">✦</span>
        <span className="absolute right-[10%] top-36 text-base text-[#A86078]/50">★</span>
        <span className="hidden sm:block absolute left-[45%] bottom-16 text-xl text-[#A8A860]/60">✦</span>
        <span className="hidden sm:block absolute right-[6%] bottom-24 text-lg text-[#90A860]/70">✦</span>
      </div>

      {/* Encabezado festivo */}
      <header className="relative z-10 border-b-2 border-[#A89048]/60 bg-[#304830] text-[#F0EDE9] shadow-md">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#90A860]">
              ★ Oficina Postal ★
            </p>
            <h1 className="font-serif text-3xl font-bold tracking-tight text-[#F0EDE9] sm:text-4xl">
              La Correspondencia de Papá Noel
            </h1>
          </div>
        </div>
      </header>

      {/* Contenido principal en dos paneles */}
      <main className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Panel izquierdo: Formulario */}
          <section
            aria-labelledby="titulo-formulario"
            className="rounded-2xl border-2 border-[#E0E2E5] bg-[#F0EDE9]/95 p-6 shadow-[0_8px_24px_#E7E5E2] backdrop-blur-sm sm:p-8 lg:col-span-6"
          >
            <div className="mb-6 border-b border-[#E0E2E5] pb-4">
              <h2
                id="titulo-formulario"
                className="font-serif text-2xl font-semibold text-[#486030]"
              >
                Escribí tu carta a Papá Noel
              </h2>
              <p className="mt-1 text-sm text-[#607848]">
                Enviale a Papá Noel una carta contándole qué querés para Navidad.
                Los elfos la van a llevar directo al taller.
              </p>
            </div>

            <form onSubmit={manejarEnvio} className="space-y-5" noValidate>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="nombre"
                    className="mb-1.5 block text-sm font-semibold text-[#304830]"
                  >
                    Tu nombre
                  </label>
                  <input
                    id="nombre"
                    name="nombre"
                    type="text"
                    required
                    maxLength={80}
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Ej. Sofía"
                    disabled={enviando}
                    className="w-full rounded-xl border border-[#E0E2E5] bg-[#F0EDE9] px-3.5 py-2.5 text-sm text-[#304830] placeholder-[#607848]/70 transition focus:border-[#486030] focus:outline-none focus:ring-2 focus:ring-[#90A860]/40 disabled:opacity-60"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ciudad"
                    className="mb-1.5 block text-sm font-semibold text-[#304830]"
                  >
                    Tu ciudad
                  </label>
                  <input
                    id="ciudad"
                    name="ciudad"
                    type="text"
                    required
                    maxLength={80}
                    value={ciudad}
                    onChange={(e) => setCiudad(e.target.value)}
                    placeholder="Ej. Buenos Aires"
                    disabled={enviando}
                    className="w-full rounded-xl border border-[#E0E2E5] bg-[#F0EDE9] px-3.5 py-2.5 text-sm text-[#304830] placeholder-[#607848]/70 transition focus:border-[#486030] focus:outline-none focus:ring-2 focus:ring-[#90A860]/40 disabled:opacity-60"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="carta"
                    className="block text-sm font-semibold text-[#304830]"
                  >
                    Tu carta para Papá Noel
                  </label>
                  <span
                    className={`text-xs font-medium ${caracteresRestantes < 50
                      ? "text-[#A84848]"
                      : "text-[#607848]"
                      }`}
                  >
                    {carta.length}/{MAX_CARACTERES}
                  </span>
                </div>
                <textarea
                  id="carta"
                  name="carta"
                  required
                  rows={5}
                  maxLength={MAX_CARACTERES}
                  value={carta}
                  onChange={(e) => setCarta(e.target.value)}
                  placeholder="Querido Papá Noel, este año quiero pedir..."
                  disabled={enviando}
                  className="w-full resize-y rounded-xl border border-[#E0E2E5] bg-[#F0EDE9] px-3.5 py-3 text-sm leading-relaxed text-[#304830] placeholder-[#607848]/70 transition focus:border-[#486030] focus:outline-none focus:ring-2 focus:ring-[#90A860]/40 disabled:opacity-60"
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#A84848]/50 bg-[#E7E5E2] px-4 py-3 text-sm font-medium text-[#A84848]"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={enviando}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#90A860]/50 bg-[#486030] px-5 py-3.5 text-sm font-semibold text-[#F0EDE9] shadow-sm transition hover:bg-[#304830] focus:outline-none focus:ring-2 focus:ring-[#90A860] focus:ring-offset-2 focus:ring-offset-[#F0EDE9] disabled:cursor-not-allowed disabled:bg-[#607848]"
              >
                {enviando ? (
                  <>
                    <span
                      aria-hidden="true"
                      className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-[#F0EDE9] border-t-transparent"
                    />
                    <span>Los elfos están entregando tu carta...</span>
                  </>
                ) : (
                  <span>Enviar carta al Polo Norte</span>
                )}
              </button>
            </form>
          </section>

          {/* Panel derecho: Buzón postal navideño */}
          <section
            aria-labelledby="titulo-buzon"
            className="overflow-hidden rounded-2xl border-2 border-[#E0E2E5] bg-[#F0EDE9]/95 shadow-[0_8px_24px_#E7E5E2] backdrop-blur-sm lg:col-span-6"
          >
            {/* Borde superior estilo correo aéreo navideño */}
            <div className="borde-postal h-2.5 w-full" aria-hidden="true" />

            <div className="p-6 sm:p-8">
              <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2
                    id="titulo-buzon"
                    className="font-serif text-2xl font-semibold text-[#486030]"
                  >
                    Buzón Postal Navideño
                  </h2>
                  <p className="text-xs text-[#607848]">
                    Correspondencia oficial del taller de Papá Noel
                  </p>
                </div>

                {/* Pestañas */}
                <div
                  role="tablist"
                  aria-label="Secciones del buzón"
                  className="inline-flex rounded-xl border border-[#E0E2E5] bg-[#E7E5E2] p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={pestanaActiva === "postal"}
                    onClick={() => setPestanaActiva("postal")}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm ${pestanaActiva === "postal"
                      ? "bg-[#486030] text-[#F0EDE9] shadow-sm"
                      : "text-[#304830] hover:text-[#A84860]"
                      }`}
                  >
                    Postal de Papá Noel
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={pestanaActiva === "recientes"}
                    onClick={() => {
                      setPestanaActiva("recientes");
                      void cargarCartasRecientes();
                    }}
                    className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition sm:text-sm ${pestanaActiva === "recientes"
                      ? "bg-[#304830] text-[#F0EDE9] shadow-sm"
                      : "text-[#304830] hover:text-[#A84860]"
                      }`}
                  >
                    Cartas recientes ({cartasRecientes.length})
                  </button>
                </div>
              </div>

              {/* Contenido de la pestaña Postal de Santa */}
              {pestanaActiva === "postal" && (
                <div>
                  {enviando ? (
                    <div className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border border-dashed border-[#90A860] bg-[#E7E5E2]/60 p-8 text-center">
                      <div className="mb-3 h-8 w-8 animate-spin rounded-full border-4 border-[#486030] border-t-transparent" />
                      <p className="font-serif text-lg font-semibold text-[#486030]">
                        Los elfos están entregando tu carta...
                      </p>
                      <p className="mt-1 text-sm text-[#607848]">
                        Sellando el sobre en el Polo Norte y preparando tu postal.
                      </p>
                    </div>
                  ) : postalActual ? (
                    <article className="borde-postal rounded-xl p-2 shadow-md">
                      <div className="relative rounded-lg border-2 border-dashed border-[#A89048]/70 bg-[#F0EDE9] p-5 sm:p-7">
                        {/* Encabezado de postal con sello perforado y matasellos */}
                        <div className="mb-5 flex items-start justify-between gap-4 border-b border-dashed border-[#E0E2E5] pb-4">
                          <div>
                            <span className="inline-block rounded-md bg-[#486030] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#F0EDE9]">
                              Correo Aéreo · Polo Norte
                            </span>
                            <p className="mt-2.5 text-xs font-medium text-[#607848]">
                              Para:{" "}
                              <strong className="text-[#304830]">
                                {postalActual.nombre}
                              </strong>{" "}
                              ({postalActual.ciudad})
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            {/* Matasellos circular */}
                            <div
                              aria-hidden="true"
                              className="hidden h-14 w-14 shrink-0 flex-col items-center justify-center rounded-full border-2 border-dashed border-[#A84848]/80 text-center text-[9px] font-bold uppercase leading-tight text-[#A84848] -rotate-12 sm:flex"
                            >
                              <span>Polo</span>
                              <span>Norte</span>
                              <span className="text-[8px] font-normal text-[#A86078]">★ 25 DIC ★</span>
                            </div>

                            {/* Sello postal perforado */}
                            <div
                              aria-hidden="true"
                              className="sello-postal-perforado flex h-20 w-16 shrink-0 flex-col items-center justify-center p-2 text-center text-[#F0EDE9] shadow-sm"
                            >
                              <span className="text-[9px] font-bold uppercase tracking-wider text-[#A8A860]">
                                Navidad
                              </span>
                              <span className="my-0.5 text-lg leading-none text-[#A89048]">
                                ✦
                              </span>
                              <span className="text-[8px] font-semibold uppercase tracking-wide text-[#F0EDE9]">
                                Polo Norte
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Mensaje manuscrito con firma */}
                        <div className="whitespace-pre-line font-handwriting text-3xl leading-snug text-[#304830] sm:text-[2rem]">
                          {postalActual.respuesta}
                        </div>

                        <div className="mt-6 flex items-center justify-between border-t border-dashed border-[#E0E2E5] pt-3 text-xs text-[#A86078]">
                          <span>Matasellos del Taller de Papá Noel</span>
                          <span>{formatearFecha(postalActual.createdAt)}</span>
                        </div>
                      </div>
                    </article>
                  ) : (
                    <div className="flex min-h-[300px] flex-col items-center justify-center rounded-xl border border-dashed border-[#90A860]/70 bg-[#E7E5E2]/50 p-6 text-center">
                      <img
                        src="/images/arbol-jesus-regalo.jpg"
                        alt="Árbol de Navidad ilustrado con regalos y el mensaje Jesús es el mayor regalo"
                        className="mb-4 h-56 w-auto rounded-2xl border-2 border-[#E0E2E5] object-contain shadow-sm"
                      />
                      <p className="font-serif text-lg font-semibold text-[#486030]">
                        Tu postal aparecerá aquí
                      </p>
                      <p className="mt-2 max-w-sm text-sm text-[#607848]">
                        Completá el formulario de la izquierda y enviala al Polo
                        Norte para recibir una respuesta personalizada de Papá
                        Noel.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Contenido de la pestaña Cartas recientes */}
              {pestanaActiva === "recientes" && (
                <div className="space-y-3">
                  {cargandoRecientes && cartasRecientes.length === 0 ? (
                    <p className="py-10 text-center text-sm text-[#607848]">
                      Revisando el buzón del Polo Norte...
                    </p>
                  ) : cartasRecientes.length === 0 ? (
                    <div className="flex min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-[#E0E2E5] bg-[#E7E5E2]/50 p-8 text-center">
                      <p className="font-serif text-lg font-semibold text-[#486030]">
                        Aún no hay cartas en el buzón
                      </p>
                      <p className="mt-1 text-sm text-[#607848]">
                        ¡Sé la primera persona en enviar una carta al Polo Norte!
                      </p>
                    </div>
                  ) : (
                    <ul className="max-h-[420px] space-y-3 overflow-y-auto pr-1">
                      {cartasRecientes.map((item) => (
                        <li
                          key={item.id}
                          className="rounded-xl border border-[#E0E2E5] bg-[#E7E5E2]/60 p-4 transition hover:border-[#90A860]"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-[#A86060]">
                              {item.nombre}{" "}
                              <span className="font-normal text-[#607848]">
                                desde {item.ciudad}
                              </span>
                            </p>
                            <span className="text-xs text-[#A86078]">
                              {formatearFecha(item.createdAt)}
                            </span>
                          </div>
                          <p className="mt-2 line-clamp-3 whitespace-pre-line text-sm leading-relaxed text-[#304830]">
                            {item.respuesta}
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setPostalActual(item);
                              setPestanaActiva("postal");
                            }}
                            className="mt-2.5 text-xs font-semibold text-[#486030] underline-offset-2 hover:text-[#A84860] hover:underline"
                          >
                            Ver postal de respuesta →
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </section>
        </div>

      </main>
    </div>
  );
}
