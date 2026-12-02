import type { Metadata } from "next";
import { Inter, Noto_Kufi_Arabic } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/hooks/useLanguage";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const notoKufi = Noto_Kufi_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-arabic",
});

export const metadata: Metadata = {
  title: "عيادة الشفاء للعلاج الطبيعي | Al-Shifa Physiotherapy Clinic",
  description: "Professional physiotherapy and rehabilitation services",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={`${inter.variable} ${notoKufi.variable}`}>
      <body className={`min-h-full flex flex-col bg-[#0a1628] text-white antialiased`}>
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
