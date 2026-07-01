import type {Metadata} from "next";
import {Geist, Geist_Mono} from "next/font/google";
import "./globals.css";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    title: "SkillSync AI | Candidate Matching",
    description: "AI-Driven Candidate Matching Dashboard MVP. Powered by Next.js",
    // 1. OpenGraph metadata explicitly controls how links look in LinkedIn, Slack, Telegram, etc.
    openGraph: {
        title: "SkillSync AI | Enterprise Architecture Demo",
        description: "An AI-Driven Candidate Matching Dashboard demonstrating Enterprise architecture, DDD, RAG, and Agentic Workflows.",
        type: "website",
        images: [
            {
                url: "https://skill-sync-ai-olive.vercel.app/docs/dashboard.png",
                width: 1000,
                height: 630,
                alt: "SkillSync AI Dashboard Preview",
            },
        ],
    },
};

export default function RootLayout({
                                       children,
                                   }: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html
            lang="en"
            className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
        >
        <body className="min-h-full flex flex-col">{children}</body>
        </html>
    );
}
