import type { Metadata } from "next";
import { Inter, Red_Hat_Mono } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { ThemeScript } from "@/components/ThemeScript";
import { site } from "@/lib/site";
import "./globals.css";

// next/font downloads the fonts at build time and serves them from this site, so visitors'
// browsers never contact Google.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const redHatMono = Red_Hat_Mono({
  variable: "--font-red-hat-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: `${site.name} · AI assistants and business dashboards`,
    template: `%s · ${site.name}`,
  },
  description: `${site.name} builds AI support assistants, document data extractors and sales dashboards for small businesses. Try the live demos.`,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: ThemeScript may set data-theme on <html> before React loads.
    <html
      lang="en"
      className={`${inter.variable} ${redHatMono.variable} h-full scroll-smooth antialiased`}
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
      </head>
      <body className="flex min-h-full flex-col font-sans">
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
