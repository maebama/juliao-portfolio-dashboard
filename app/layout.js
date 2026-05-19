import './globals.css';

export const metadata = {
  title: 'Juliao Portfolio Dashboard',
  description: 'Dashboard de inteligencia de portafolio comercial',
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
