import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";

import "./globals.css";
import Providers from "@/Providers";
import { ProgressBar } from "@/components/UI/ProgressBar";
import Header from "@/Modules/Header";
import Footer from "@/Modules/Footer";
import { Suspense } from "react";
import ScrollIndicator from "@/components/UI/ScrollIndicator";
import { FrostyEdge, WinterThemeProvider } from "@/components/UI/WinterTheme";

import { Analytics } from "@vercel/analytics/next";

const inter = Inter({
    variable: "--font-inter",
    subsets: ["latin"],
});

const outfit = Outfit({
    variable: "--font-outfit",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    title: "Stride - Step into Style",
    description:
        "Premium footwear for every step of your journey. From athletic performance to everyday comfort.",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    const themeLoader = `(function() {
                          try {
                            var stored = localStorage.getItem('stride-theme');
                            var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                            var theme = stored || 'system';

                            if (theme === 'dark' || (theme === 'system' && prefersDark)) {
                                document.documentElement.classList.add('dark');
                            } else {
                                document.documentElement.classList.add('light');
                            }
                          } catch(e) {}
                        })();`;

    return (
        <html
            lang="en"
            suppressHydrationWarning
            className={`${inter.variable} ${outfit.variable} h-full antialiased`}
            data-scroll-behavior="smooth"
        >
            <head>
                <script
                    dangerouslySetInnerHTML={{
                        __html: themeLoader,
                    }}
                />
            </head>
            <body
                suppressHydrationWarning
                className="min-h-screen bg-background text-foreground"
            >
                <Suspense fallback={null}>
                    <ProgressBar />
                </Suspense>
                <div id="modal-root"></div>
                <Providers>
                    <WinterThemeProvider>
                        <FrostyEdge />
                        <Header />
                        <main>{children}</main>
                        <Footer />
                        <ScrollIndicator />
                    </WinterThemeProvider>
                </Providers>
                <Analytics />
            </body>
        </html>
    );
}
