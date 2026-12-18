# Especificación — La Correspondencia de Papá Noel

## Objetivo

- **La Correspondencia de Papá Noel** es una aplicación web interactiva con temática navideña veraniega al estilo latinoamericano y tono cálido de la cultura argentina. Permite escribir una carta dirigida a Papá Noel, enviarla al Polo Norte y recibir de inmediato una respuesta festiva en formato de postal —con guiños a la Nochebuena al aire libre, el brindis, el pan dulce y el calorcito de diciembre—, además de consultar las cartas enviadas recientemente.

---

## Stack técnico

- **Framework:** Next.js 15 (App Router) con modo `output: "standalone"`
- **Lenguaje:** TypeScript
- **Estilos y UI:** Tailwind CSS y tipografías exclusivas `The Seasons` y `Great Vibes`
- **Backend:** Route Handlers de Next.js (`src/app/api/carta/route.ts`)
- **Contenedorización y despliegue:** Docker (multi-etapa sobre `node:20-alpine`) listo para Google Cloud Run (`0.0.0.0:8080`)

---

## Funcionalidades

### 1. Formulario de envío
- Ubicado en el panel izquierdo de `src/app/page.tsx`, con la consigna *"Enviale a Papá Noel una carta contándole qué querés para Navidad. Los elfos la van a llevar directo al taller."*
- Incluye tres campos obligatorios:
  - **Tu nombre** (`nombre`)
  - **Tu ciudad** (`ciudad`, con ejemplo argentino como `Ej. Buenos Aires`)
  - **Tu carta para Papá Noel** (`carta`), con contador de caracteres y límite máximo de **500 caracteres**.
- **Validación y estado de carga:** Valida en cliente y servidor que los campos no estén vacíos y que la carta no supere los 500 caracteres. Al enviar, muestra el estado *"Los elfos están entregando tu carta..."*.

### 2. Postal de Papá Noel
- Pestaña **"Postal de Papá Noel"** en el panel derecho (buzón postal navideño).
- Muestra la respuesta generada por Papá Noel en formato de postal real (borde aéreo, sello postal perforado, matasellos, tipografía manuscrita y firma **"Papá Noel, Polo Norte"**) con destinatario y fecha/hora de envío.
- Antes del primer envío muestra un estado vacío informativo.

### 3. Cartas recientes
- Pestaña **"Cartas recientes"** en el panel derecho.
- Consulta `GET /api/cartas` para listar las 20 cartas más recientes de Firestore, ordenadas por fecha descendente.
- Permite abrir la postal de respuesta correspondiente a cualquier carta reciente.

### 4. Ambiente visual, tipografías y paleta de colores
- **Tipografías exclusivas:**
  - **`Great Vibes`:** Tipografía caligráfica para el mensaje manuscrito de la postal y detalles festivos.
- **Paleta oficial exclusiva (con protagonismo del verde):**
  - **Verde muy profundo (`#304830`):** Base principal, encabezado superior, tipografía de alto contraste y acentos estructurales.
  - **Verde oscuro (`#486030`):** Botón principal de envío, encabezados de panel, pestaña activa y acentos principales.
  - **Verde medio (`#607848`):** Textos secundarios, etiquetas, bordes activos y franjas del borde postal.
  - **Verde claro (`#90A860`):** Subtítulo del encabezado (`★ Oficina Postal ★`), luces, destellos y acentos frescos.
  - **Crema muy clara (`#F0EDE9`):** Fondo base de tarjetas, formularios, postal y texto claro sobre verde.
  - **Gris cálido (`#E7E5E2`):** Sombras suaves, fondo de contenedores secundarios y tarjetas de cartas recientes.
  - **Gris azulado claro (`#E0E2E5`):** Bordes sutiles de tarjetas, campos de texto y divisores.
  - **Rojo (`#A84848`):** Alertas de error, contador límite de caracteres y matasellos circular.
  - **Rojo rosado (`#A86060`):** Sello postal perforado, nombres de remitentes y detalles festivos.
  - **Rosa frambuesa (`#A84860`):** Franjas del borde aéreo postal y acentos decorativos.
  - **Mauve rosado (`#A86078`):** Detalles tipográficos secundarios y destellos sutiles.
  - **Dorado apagado (`#A89048`):** Estrellas decorativas, borde interior de la postal y detalles del sello.
  - **Amarillo verdoso (`#A8A860`):** Lazos, bordes sutiles y destellos complementarios.
- **Fondo de la página (`public/images/fondo-navidad.jpg`):**
  - Imagen ilustrativa de guirnaldas navideñas con ramas verdes, moños, bayas y estrellas sobre fondo crema (`#F0EDE9`), utilizada como fondo completo de la aplicación web.
- **Uso estético de ilustraciones (`public/images/`):**
  - **Árbol de Navidad (`public/images/arbol-jesus-regalo.jpg`):** Integrado en el estado vacío de la postal ("Tu postal aparecerá aquí"), con marco redondeado sutil y sombra suave en tonos `#E0E2E5` y `#E7E5E2`.
- **Encabezado:** En la parte superior de la página se muestra únicamente el rótulo `"Oficina Postal"` junto al título principal, sin menciones a `"Navidad en verano"` ni a `"Nochebuena austral, elfos y trineo"`.
- **Sin galería inferior:** No se incluye la sección `"Tradición y calidez"`.
---

## Estructura de archivos

```text
correspondencia-santa/
├── Dockerfile                 # Build multi-etapa para producción en Cloud Run (puerto 8080)
├── .dockerignore              # Excluye node_modules, .next, .git, .env*, etc.
├── .gcloudignore              # Excluye node_modules, .next, .git, .env*, etc.
├── .gitignore                 # Reglas estándar para Next.js incluyendo .env*
├── SPEC.md                    # Especificación técnica del proyecto
├── next.config.ts             # Configuración de Next.js con output: "standalone"
├── package.json               # Dependencias y scripts (dev, build, start, lint)
├── postcss.config.mjs         # Configuración de PostCSS
├── tailwind.config.ts         # Paleta navideña y tipografías personalizadas
├── tsconfig.json              # Configuración de TypeScript
├── public/
│   └── images/
│       ├── arbol-jesus-regalo.jpg  # Ilustración de árbol navideño con el mensaje "Jesús es el mayor regalo"
│       └── fondo-navidad.jpg       # Ilustración de guirnaldas navideñas para el fondo de la página
└── src/
    ├── app/
    │   ├── api/
    │   │   ├── carta/
    │   │   │   └── route.ts   # POST /api/carta: genera y guarda una carta
    │   │   └── cartas/
    │   │       └── route.ts   # GET /api/cartas: últimas 20 cartas
    │   ├── globals.css        # Estilos base y patrón de borde postal
    │   ├── layout.tsx         # Layout raíz y carga de fuentes
    │   └── page.tsx           # Interfaz principal en dos paneles
    └── lib/
        ├── firestore.ts       # Cliente Firestore de servidor con ADC
        └── santa.ts           # Tipos y función generarRespuesta() con plantillas locales
```

---

## Cómo correr en local

Requisitos: **Node.js 20+** (o `>= 18.18.0`) y **npm**.

1. Instalar dependencias:
   ```bash
   npm install
   ```
2. Iniciar el servidor de desarrollo:
   ```bash
   npm run dev
   ```
3. Abrir [http://localhost:3000](http://localhost:3000) en el navegador.

Para probar el build de producción en local:
```bash
npm run build
npm run start
```

---

## Cómo desplegar en Cloud Run

El proyecto incluye `output: "standalone"` en `next.config.ts`, un `Dockerfile` multi-etapa configurado para escuchar en `0.0.0.0:8080` y archivos `.dockerignore` / `.gcloudignore`.

Con Google Cloud CLI (`gcloud`) autenticado y un proyecto configurado:

```bash
gcloud run deploy correspondencia-santa \
  --source . \
  --region us-central1 \
  --port 8080 \
  --allow-unauthenticated
```

---

## Decisiones tomadas

- **Respuestas prediseñadas sin IA ni API keys:** La función `generarRespuesta({ nombre, ciudad, carta })` en `src/lib/santa.ts` utiliza un conjunto de 4 plantillas en español rioplatense que personalizan el saludo con el nombre y la ciudad del remitente, mencionan a los elfos, a Rodolfo o al trineo, e incluyen guiños a la Navidad argentina. Se aisló en su propio módulo para facilitar su reemplazo futuro.
- **Firestore con ADC:** las cartas se guardan en la colección `cartas` mediante `@google-cloud/firestore` y Application Default Credentials. No se requieren API keys ni archivos de credenciales; en Cloud Run, la identidad de servicio debe tener permisos para leer y escribir en Firestore. Si falla el guardado, se registra el error y la respuesta generada se entrega igualmente.
- **Next.js `standalone`:** Reduce el tamaño de la imagen Docker final al copiar únicamente `.next/standalone`, `.next/static` y `public`.

---

## Pendientes

- **Conectar un modelo de IA:** Reemplazar la lógica de plantillas en `generarRespuesta` (`src/lib/santa.ts`) por una llamada a un modelo de IA generativa para producir respuestas dinámicas basadas en el contenido específico de cada carta.
