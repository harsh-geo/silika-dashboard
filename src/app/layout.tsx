import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { LabProvider } from "@/context/LabContext";
import { Navigation } from "@/components/Layout/Navigation";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SILIKA Lab Dashboard",
  description: "Stable Isotope Organic Geochemistry Lab",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <LabProvider>
          <div className="flex flex-col-reverse md:flex-row h-[100dvh] overflow-hidden bg-[var(--background)]">
            <Navigation />
            <main className="flex-1 overflow-y-auto p-4 md:p-8">
              <div className="max-w-7xl mx-auto h-full">
                {children}
              </div>
            </main>
          </div>
        </LabProvider>
      </body>
    </html>
  );
}
