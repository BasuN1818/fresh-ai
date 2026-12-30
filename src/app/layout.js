import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata = {
  title: "FreshAI — Your AI Career Partner for Indian Freshers & Students",
  description:
    "Build your resume, discover genuine job opportunities, prepare for interviews and become job-ready with your personal AI career assistant.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans antialiased bg-[#07111F] text-[#F8FAFC]">
        {children}
      </body>
    </html>
  );
}
