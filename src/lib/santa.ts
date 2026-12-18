export interface CartaInput {
  nombre: string;
  ciudad: string;
  carta: string;
}

export interface CartaGuardada {
  id: string;
  nombre: string;
  ciudad: string;
  carta?: string;
  respuesta: string;
  createdAt: string;
}

type PlantillaPapaNoel = (datos: CartaInput) => string;

const PLANTILLAS_PAPA_NOEL: PlantillaPapaNoel[] = [
  ({ nombre, ciudad }) =>
    `Querido/a ${nombre},\n\n¡Jo, jo, jo! Muchas gracias por tu hermosa carta enviada desde ${ciudad}. Hoy a la mañana, mientras me preparaba unos mates en el taller, los elfos llegaron corriendo con tu sobre recién sellado.\n\nRodolfo ya está practicando sus vuelos nocturnos y el trineo brilla más que nunca para el gran viaje hacia ${ciudad}, donde sé que el calorcito de diciembre se disfruta en familia. ¡Que no falte el brindis ni el pan dulce!\n\nCon todo mi cariño navideño,\nPapá Noel, Polo Norte`,

  ({ nombre, ciudad }) =>
    `Hola ${nombre},\n\n¡Qué alegría recibir noticias tuyas desde ${ciudad}! Te agradezco de corazón cada palabra de tu carta; mensajes como el tuyo llenan de magia nuestro taller del Polo Norte.\n\nMis elfos ya anotaron tus deseos en el Gran Libro Dorado y están revisando cada detalle junto al trineo. Incluso Rodolfo movió su nariz luminosa de emoción al saber que pronto volaremos sobre ${ciudad} en plena Nochebuena.\n\n¡Un abrazo enorme y muy Feliz Navidad!\nPapá Noel, Polo Norte`,

  ({ nombre, ciudad }) =>
    `Estimado/a ${nombre},\n\n¡Jo, jo, jo! Gracias por escribirme desde ${ciudad}. Tu carta llegó justo a tiempo mientras los elfos afinaban los cascabeles del trineo y preparaban las últimas sorpresas de la temporada.\n\nQuedate tranquilo/a: Rodolfo conoce perfectamente la ruta hacia ${ciudad} y siempre guarda un lugar especial en el trineo para los corazones generosos. Gracias por mantener vivo el espíritu de las fiestas.\n\nNos vemos en Nochebuena,\nPapá Noel, Polo Norte`,

  ({ nombre, ciudad }) =>
    `Mi querido/a ${nombre},\n\n¡Muchas gracias por tu carta! Desde aquí en el Polo Norte, el viento helado nos trajo el calor de tu mensaje desde ${ciudad}. Los elfos dejaron por un momento sus herramientas para leerla conmigo.\n\nTodo está casi listo: el trineo está cargado, los renos descansan bien y Rodolfo lidera el equipo con entusiasmo para visitar ${ciudad} muy pronto. ¡Guardame un poquito de garrapiñada!\n\nCon magia y gratitud,\nPapá Noel, Polo Norte`,
];

/**
 * Genera una respuesta cálida y festiva de Papá Noel usando plantillas locales.
 *
 * Esta función está aislada a propósito para poder sustituirse en el futuro
 * por una llamada a un modelo de IA sin modificar los endpoints ni la interfaz.
 */
export function generarRespuesta({ nombre, ciudad, carta }: CartaInput): string {
  const semilla = (nombre.length + ciudad.length + carta.length) % PLANTILLAS_PAPA_NOEL.length;
  const indiceAleatorio = Math.floor(Math.random() * PLANTILLAS_PAPA_NOEL.length);
  const indice = (semilla + indiceAleatorio) % PLANTILLAS_PAPA_NOEL.length;

  return PLANTILLAS_PAPA_NOEL[indice]({ nombre, ciudad, carta });
}
