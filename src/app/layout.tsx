import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "La Correspondencia de Papá Noel | Oficina Postal",
  description:
    "Escribí tu carta navideña al Polo Norte y recibí una postal cálida y festiva directamente de Papá Noel.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Great+Vibes&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.cdnfonts.com/css/the-seasons"
          rel="stylesheet"
        />
      </head>
      <body className="font-serif antialiased min-h-screen bg-[#F0EDE9] text-[#304830]">
        {children}
      </body>
    </html>
  );
}
