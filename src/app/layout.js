import "./globals.css";

export const metadata = {
  title: "Fresh AI - Career Assistant",
  description: "AI-powered career guidance for freshers.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}