import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "三条ものづくりノート",
  description: "Chromebook向け動画撮影ナビ・編集支援",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
