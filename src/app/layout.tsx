import type { Metadata } from "next";
import { IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const ibmPlexMono = IBM_Plex_Mono({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-ibm-plex-mono",
});

export const metadata: Metadata = {
  title: {
    default: "PaperFront — Universal Research Aggregator",
    template: "%s | PaperFront",
  },
  description:
    "Search OpenAlex, Semantic Scholar, arXiv, PubMed, Crossref, and Europe PMC in one brutalist research interface. Free, no auth.",
  keywords: [
    "scientific papers",
    "research",
    "OpenAlex",
    "Semantic Scholar",
    "arXiv",
    "PubMed",
  ],
  openGraph: {
    title: "PaperFront",
    description: "Universal aggregator of scientific research.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${ibmPlexMono.variable} h-full`}>
      <body className="min-h-full flex flex-col font-mono antialiased">
        {children}
      </body>
    </html>
  );
}
