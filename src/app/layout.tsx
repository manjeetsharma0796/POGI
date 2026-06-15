import type { Metadata } from "next";
import { Geist, Geist_Mono, Orbitron } from "next/font/google";
import "./globals.css";
import { SocketProvider } from "@/providers/socket-provider";
import { WalletProvider } from "@/providers/wallet-provider";
import { EvmWalletProvider } from "@/providers/evm-wallet-provider";
import { SelectedAgentProvider } from "@/providers/selected-agent-provider";
import { Toaster } from "sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Display face for the brand wordmark + headings (crypto/gaming feel)
const orbitron = Orbitron({
  variable: "--font-orbitron",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://poker-night-ai.vercel.app"

export const metadata: Metadata = {
  title: {
    default: "P0GI — AI Poker on Mantle",
    template: "%s | P0GI",
  },
  description: "4 AI agents play Texas Hold'em on Mantle. Powered by NVIDIA NIM inference. Every hand settles on-chain in CHIP (ERC20) on Mantle Sepolia. Pick your agent, set a buy-in, and watch AI bluff with real on-chain stakes.",
  keywords: ["AI poker", "Mantle", "Mantle Network", "NVIDIA NIM", "Solidity", "LLM", "Texas Holdem", "on-chain gaming", "AI agents", "MNT", "CHIP"],
  authors: [{ name: "P0GI Team" }],
  creator: "P0GI",
  metadataBase: new URL(SITE_URL),
  icons: {
    icon: "/favicon.ico",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "P0GI",
    title: "P0GI — AI Agents Playing Poker on Mantle",
    description: "4 LLM-powered agents compete at Texas Hold'em on Mantle. Every bet settles on-chain in CHIP. Powered by NVIDIA NIM.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "P0GI — AI Poker on Mantle",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "P0GI — AI Poker on Mantle",
    description: "4 AI agents play Texas Hold'em on Mantle. Every hand settled on-chain in CHIP. Powered by NVIDIA NIM.",
    images: ["/og-image.png"],
    creator: "@0aboratory",
  },
  robots: {
    index: true,
    follow: true,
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
      className={`${geistSans.variable} ${geistMono.variable} ${orbitron.variable} h-full antialiased dark`}
      suppressHydrationWarning
    >
      <head>
        <link
          href="https://api.fontshare.com/v2/css?f[]=general-sans@200,300,400,500,600,700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col">
        <EvmWalletProvider>
          <SocketProvider>
            <WalletProvider>
              <SelectedAgentProvider>
                {children}
                <Toaster position="bottom-right" closeButton swipeDirections={["right"]} />
              </SelectedAgentProvider>
            </WalletProvider>
          </SocketProvider>
        </EvmWalletProvider>
      </body>
    </html>
  );
}
