import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthGate } from "@/components/AuthGate";
import { Providers } from "@/components/AuthProvider";
import { BottomNav } from "@/components/BottomNav";
import { SwRegister } from "@/components/SwRegister";

// Substituta da Juturu/Helvotype (tipografias da marca) até os arquivos entrarem no projeto.
const brand = Inter({ subsets: ["latin"], variable: "--font-brand", display: "swap" });

export const metadata: Metadata = {
  title: { default: "SEJJA", template: "%s · SEJJA" },
  description: "Jiu-jítsu no centro e além. O app do aluno SEJJA.",
  applicationName: "SEJJA",
  appleWebApp: { capable: true, title: "SEJJA", statusBarStyle: "black-translucent" },
  icons: {
    icon: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={brand.variable}>
      <body className="min-h-dvh">
        <Providers>
          <main className="pb-nav mx-auto min-h-dvh max-w-[480px] px-5">
            <AuthGate>{children}</AuthGate>
          </main>
          <BottomNav />
        </Providers>
        <SwRegister />
      </body>
    </html>
  );
}
