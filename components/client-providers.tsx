"use client"

import type React from "react"
import { useEffect } from "react"
import { seedDatabase } from "@/lib/db"
import { usePreferencesStore } from "@/lib/store"

export function ClientProviders({ children }: { children: React.ReactNode }) {
  const theme = usePreferencesStore((state) => state.theme)

  useEffect(() => {
    // Initialize database and seed on first load
    seedDatabase().catch(console.error)
  }, [])

  useEffect(() => {
    const root = document.documentElement

    if (theme === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
      root.classList.toggle("dark", systemTheme === "dark")
    } else {
      root.classList.toggle("dark", theme === "dark")
    }
  }, [theme])

  return <>{children}</>
}
