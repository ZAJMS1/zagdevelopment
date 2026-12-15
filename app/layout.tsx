import type { Metadata, Viewport } from "next";
import { Archivo, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { SmoothScroll } from "@/components/smooth-scroll";
import { getContent } from "@/lib/content";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const SITE_URL = "https://zagdevelopment.com";

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await getContent();
  const title = `${site.name} | ${site.tagline}`;
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s | ${site.name}` },
    description: site.metaDescription,
    keywords: [
      "web design Springfield MO",
      "small business websites",
      "Next.js websites",
      "website rebuild",
      "ZAG Development",
    ],
    authors: [{ name: site.name }],
    creator: site.name,
    openGraph: {
      type: "website",
      locale: "en_US",
      url: SITE_URL,
      title,
      description: site.metaDescription,
      siteName: site.name,
      images: [{ url: "/logo-full.png", width: 1024, height: 1024, alt: `${site.name} logo` }],
    },
    twitter: { card: "summary_large_image", title, description: site.metaDescription, images: ["/logo-full.png"] },
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "any" },
        { url: "/icon.png", type: "image/png", sizes: "512x512" },
      ],
      shortcut: "/favicon.ico",
      apple: "/icon.png",
    },
  };
}

export const viewport: Viewport = {
  themeColor: "#050b16",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { site } = await getContent();
  return (
    <html lang="en" className={`${archivo.variable} ${geistMono.variable}`}>
      <body className="min-h-screen">
        <SmoothScroll />
        <Navbar availability={site.availability} />
        <main>{children}</main>
        <Footer site={site} />
      </body>
    </html>
  );
}
