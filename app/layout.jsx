import "./globals.css";

export const metadata = {
  title: "Claro Hub | Consulta de Cobertura",
  description: "Experiencia Next/React para captacao consultiva de leads Claro"
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
