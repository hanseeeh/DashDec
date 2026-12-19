import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DashDec",
  description: "Dashboard pencatatan akun",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
