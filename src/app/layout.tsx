import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

import { ThemeFavicon } from "@/components/common/theme-favicon";
import { ThemeProvider } from "@/components/common/theme-provider";
import { UrlStateProvider } from "@/components/common/url-state-provider";
import { LanguageProvider } from "@/components/common/language-provider";
import { LogoTransitionProvider } from "@/components/common/logo-transition-provider";
import { ComponentEntryTransition } from "@/components/common/component-entry-transition";
import { SITE_URL } from "@/lib/site-url";
import { FONT_BOOTSTRAP_SCRIPT } from "@/lib/site-fonts";
const DESCRIPTION =
  "Moses Design Studio is a personal study library of web interactions, motion experiments and design references.";


export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Moses Design Studio — Personal component study library",
    template: "%s | Moses Design Studio",
  },
  description: DESCRIPTION,
  applicationName: "Moses Design Studio",
  authors: [{ name: "Moses Design Studio · Pengcheng Lu" }],
  creator: "Moses Design Studio",
  keywords: [
    "component library",
    "react component library",
    "vue component library",
    "svelte component library",
    "webgl component library",
    "webgpu component library",
    "webgpu components",
    "vgpu",
    "wgsl shaders",
    "canvas components",
    "ui components",
    "canvas",
    "webgl",
    "webgpu",
    "html-in-canvas",
    "creative ui",
    "shader effects",
    "web animations",
    "react",
    "vue",
    "svelte",
    "shadcn registry",
  ],
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "Moses Design Studio",
    locale: "zh_CN",
    images: [{ url: "/msd-og.png?v=msd-2", width: 1200, height: 630, alt: "Moses Design Studio" }],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/msd-og.png?v=msd-2"],
  },
  icons: {
    icon: [{ url: "/favicon.svg?v=msd-2", type: "image/svg+xml" }],
    apple: [{ url: "/apple-touch-icon.png?v=msd-2", sizes: "180x180" }],
  },
  manifest: "/site.webmanifest",
  other: {
    "font-attribution": "Chinese typeface: MiSans VF by Xiaomi. https://hyperos.mi.com/font/zh/",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh-CN"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: FONT_BOOTSTRAP_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <ThemeProvider>
          <ThemeFavicon />
          <LanguageProvider><UrlStateProvider><LogoTransitionProvider><ComponentEntryTransition>{children}</ComponentEntryTransition></LogoTransitionProvider></UrlStateProvider></LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
