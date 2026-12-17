import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { AppPreferencesProvider } from "@/providers/AppPreferencesProvider";
import { AuthSessionProvider } from "@/providers/AuthSessionProvider";
import { StockStoreProvider } from "@/providers/StockStoreProvider";
import { ProcurementStoreProvider } from "@/providers/ProcurementStoreProvider";
import { SalesStoreProvider } from "@/providers/SalesStoreProvider";
import { LogisticsStoreProvider } from "@/providers/LogisticsStoreProvider";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "AZEE Management — Tableau de bord Facturation & Stocks",
  description:
    "Plateforme SaaS de facturation, gestion de stocks multi-entrepôts et suivi logistique en Afrique.",
};

const THEME_INIT_SCRIPT = `
(function() {
  try {
    var theme = localStorage.getItem('azee-theme');
    var root = document.documentElement;
    if (theme === 'light' || theme === 'dark') {
      root.classList.remove('dark', 'light');
      root.classList.add(theme);
    }
    var locale = localStorage.getItem('azee-locale');
    if (locale === 'fr' || locale === 'en') {
      root.lang = locale;
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`${inter.variable} ${jetbrainsMono.variable} dark`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased selection:bg-primary/25 selection:text-foreground">
        <AppPreferencesProvider>
          <AuthSessionProvider>
            <StockStoreProvider>
              <ProcurementStoreProvider>
                <SalesStoreProvider>
                  <LogisticsStoreProvider>{children}</LogisticsStoreProvider>
                </SalesStoreProvider>
              </ProcurementStoreProvider>
            </StockStoreProvider>
          </AuthSessionProvider>
        </AppPreferencesProvider>
      </body>
    </html>
  );
}
