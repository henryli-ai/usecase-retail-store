import type { Metadata } from "next";
import { IBM_Plex_Sans } from "next/font/google";
import "leaflet/dist/leaflet.css";
import "@/app/globals.css";
import { AppShell } from "@/components/app-shell";

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"]
});

export const metadata: Metadata = {
  title: "全家門市會員經營儀表板",
  description:
    "展示全台灣全家門市的地點、評分與會員經營狀況，供部長現場篩選高優先管理門市。"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-Hant">
      <body className={ibmPlexSans.className}>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
