import type { Metadata, Viewport } from "next";
import { Open_Sans } from "next/font/google";
import { cookies } from "next/headers";
import { DEFAULT_THEME, THEME_COOKIE } from "@/lib/theme";
import { BG_COOKIE, parseBg } from "@/lib/background";
import { BackgroundProvider } from "@/components/background/background-provider";
import "./globals.css";

const openSans = Open_Sans({ subsets: ["latin"], variable: "--font-open-sans", display: "swap" });

export const metadata: Metadata = {
  title: { default: "DashDec", template: "%s | DashDec" },
  description: "Dashboard pencatatan akun",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#0b0b0d" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const jar = await cookies();
  const saved = jar.get(THEME_COOKIE)?.value;
  const bg = parseBg(jar.get(BG_COOKIE)?.value);
  const theme = saved === "light" ? "light" : DEFAULT_THEME;

  return (
    <html lang="id" className={openSans.variable} data-theme={theme}>
      <body>
        <BackgroundProvider initial={bg}>{children}</BackgroundProvider>
      </body>
    </html>
  );
}
