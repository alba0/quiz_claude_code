import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

const title = "Quiz Claude Code — Verdadeiro ou Falso";
const description =
  "10 perguntas de Verdadeiro ou Falso sobre o Claude Code, do iniciante ao avançado. Aprenda com as explicações e links para a documentação oficial.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: title, template: "%s · Quiz Claude Code" },
  description,
  openGraph: {
    title,
    description,
    type: "website",
    locale: "pt_BR",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: title }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/og-image.png"] },
};

export const viewport: Viewport = {
  themeColor: "#faf9f7",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${inter.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <div className="mx-auto flex w-full max-w-[720px] flex-1 flex-col px-4 py-6 sm:py-10">
          {children}
        </div>
        <footer className="border-t border-black/10 px-4 py-6 text-center text-sm text-muted">
          <p>Projeto não oficial, criado pela comunidade. Não é afiliado à Anthropic.</p>
          <p className="mt-1">
            <a
              href="https://code.claude.com/docs"
              className="font-medium text-accent-700 underline underline-offset-2 hover:text-accent-800"
            >
              Documentação oficial do Claude Code
            </a>
          </p>
        </footer>
      </body>
    </html>
  );
}
