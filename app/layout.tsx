import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { getIndustriesList } from "@backend/queries/content";
import { Navbar } from "@frontend/components/layout/Navbar";
import { Footer } from "@frontend/components/layout/Footer";
import { BookDemoProvider } from "@frontend/components/ui/BookDemoModal";
import { CursorGlow } from "@frontend/components/ui/CursorGlow";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Mystical Productions — Enterprise AR, VR & VR Safety Training",
  description:
    "We design and deliver AR, VR, and VR Safety Training experiences that connect people, transform learning, and build safer, smarter workplaces.",
  icons: {
    icon: [
      { url: "/images/mp-logo.png", type: "image/png" },
    ],
    shortcut: "/images/mp-logo.png",
    apple: "/images/mp-logo.png",
  },
};

async function NavbarWithData() {
  const list = await getIndustriesList();
  const industries = list.map((i) => ({
    slug: i.slug,
    name: i.name,
    cardSubtitle: i.cardSubtitle,
    navIcon: i.navIcon,
  }));
  return <Navbar industries={industries} />;
}

async function FooterWithData() {
  const list = await getIndustriesList();
  const industries = list.map((i) => ({
    slug: i.slug,
    name: i.name,
  }));
  return <Footer industries={industries} />;
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <head>
        <link
          rel="preconnect"
          href="https://mystical-website-media.s3.ap-south-1.amazonaws.com"
          crossOrigin="anonymous"
        />
        <link
          rel="dns-prefetch"
          href="https://mystical-website-media.s3.ap-south-1.amazonaws.com"
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#060a1b] text-white">
        <CursorGlow />
        <BookDemoProvider>
          <Suspense fallback={null}>
            <NavbarWithData />
          </Suspense>
          <main className="flex-1">{children}</main>
          <Suspense fallback={null}>
            <FooterWithData />
          </Suspense>
        </BookDemoProvider>
      </body>
    </html>
  );
}
