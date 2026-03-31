import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { Providers } from "@/components/providers";
import { APP_DISPLAY_NAME, APP_SHORT_NAME } from "@/lib/app-name";
import "./globals.css";

/** UI principal: boa legibilidade em ecrãs pequenos, tom acolhedor para app de família. */
const fontSans = Plus_Jakarta_Sans({
  variable: "--font-app-sans",
  subsets: ["latin"],
  display: "swap",
});

const fontMono = JetBrains_Mono({
  variable: "--font-app-mono",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  // Valor único evita metadados condicionais extra no boundary interno do Next (menos superfície para mismatch).
  // Cores por modo em PWA: ver theme_color em public/manifest.json.
  themeColor: "#ffffff",
};

export const metadata: Metadata = {
  applicationName: APP_DISPLAY_NAME,
  title: {
    default: APP_DISPLAY_NAME,
    template: `%s · ${APP_DISPLAY_NAME}`,
  },
  description:
    "Rotina, tarefas, recompensas e pontos em família — pensado para telemóvel.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: APP_SHORT_NAME,
    statusBarStyle: "default",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [{ url: "/icons/app-icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/icons/app-icon.svg" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt"
      suppressHydrationWarning
      className={`${fontSans.variable} ${fontMono.variable} h-full antialiased`}
    >
      <body className="flex h-dvh max-h-dvh flex-col overflow-hidden">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
