import type React from "react"
import type { Metadata, Viewport } from "next"
import { Inter } from "next/font/google"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import "./globals.css"
import { ClientProviders } from "@/components/client-providers"
import { Suspense } from "react"
import { BottomNav } from "@/components/bottom-nav"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
})

export const metadata: Metadata = {
  title: "GymTracker - Allenamenti Offline",
  description: "Traccia i tuoi allenamenti offline con un'interfaccia iOS-style",
  generator: "Next.js",
  manifest: "/manifest.json",
  themeColor: "#1C1C1E",
  keywords: ["fitness", "gym", "workout", "tracker", "pwa", "offline"],
  authors: [{ name: "GymTracker" }],
  icons: [
    { rel: "icon", url: "/icon-192.jpg" },
    { rel: "apple-touch-icon", url: "/icon-192.jpg" },
  ],
}

export const viewport: Viewport = {
  themeColor: "#1C1C1E",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="it" className="dark" suppressHydrationWarning>
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
      </head>
      <body className={`${inter.variable} ${GeistMono.variable} font-sans`}>
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[env(safe-area-inset-top)] bg-[#1C1C1E]"
        />
        <Suspense fallback={<div>Loading...</div>}>
          <ClientProviders>
            {children}
            <BottomNav />
          </ClientProviders>
        </Suspense>
        <Analytics />
      </body>
    </html>
  )
}
