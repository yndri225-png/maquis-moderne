import type { Metadata } from "next";
import { Suspense } from "react";
import { Bricolage_Grotesque, DM_Sans, Fraunces } from "next/font/google";
import { NavigationLoader } from "@/components/ui/NavigationLoader";
import "./globals.css";

// Titres monumentaux (2 graisses max : 700, 800)
const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["700", "800"],
  display: "swap",
});

// Texte courant (2 graisses max : 400, 500)
const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

// Accent ponctuel italique (1 graisse, italique uniquement)
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["400"],
  style: ["italic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Le Maquis Moderne — Cuisine ivoirienne revisitée à Cocody, Abidjan",
  description:
    "Le goût d'ici, version moderne. Braise, kedjenou, poisson braisé et soirées chaleureuses à Cocody Riviera 3, Abidjan.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`${bricolage.variable} ${dmSans.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#1A120B] text-[#F5EBDD]">
        <Suspense fallback={null}>
          <NavigationLoader />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
