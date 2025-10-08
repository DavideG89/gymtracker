"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, Dumbbell, ListOrdered, History, User } from "lucide-react"
import { cn } from "@/lib/utils"

export function BottomNav() {
  const pathname = usePathname()

  if (pathname?.startsWith("/player/")) {
    return null
  }

  const links = [
    {
      href: "/",
      label: "Home",
      icon: Home,
      isActive: pathname === "/",
    },
    {
      href: "/exercises",
      label: "Esercizi",
      icon: Dumbbell,
      isActive: pathname === "/exercises",
    },
    {
      href: "/routines",
      label: "Routine",
      icon: ListOrdered,
      isActive: pathname === "/routines",
    },
    {
      href: "/history",
      label: "Storico",
      icon: History,
      isActive: pathname === "/history",
    },
    {
      href: "/account",
      label: "Account",
      icon: User,
      isActive: pathname === "/account",
    },
  ]

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 border-t bg-card/95 backdrop-blur-lg safe-bottom"
      role="navigation"
      aria-label="Navigazione principale"
    >
      <div className="mx-auto flex max-w-3xl items-center justify-around gap-1 px-3 py-3 sm:px-4">
        {links.map((link) => {
          const Icon = link.icon
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-1 rounded-xl px-3 py-2 transition-all",
                link.isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
              )}
              aria-label={link.label}
              aria-current={link.isActive ? "page" : undefined}
            >
              <Icon className="h-6 w-6" aria-hidden="true" />
              <span className="text-[11px] font-medium">{link.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
