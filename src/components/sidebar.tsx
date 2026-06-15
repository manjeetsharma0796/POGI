"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

type IconKey = "agents" | "skills" | "lobby"

const NAV_ITEMS: { href: string; label: string; icon: IconKey }[] = [
  { href: "/agents", label: "Agents", icon: "agents" },
  { href: "/skills", label: "Skills", icon: "skills" },
  { href: "/lobby", label: "Lobby", icon: "lobby" },
]

function NavIcon({ name }: { name: IconKey }) {
  const p = {
    width: 18, height: 18, viewBox: "0 0 24 24", fill: "none",
    stroke: "currentColor", strokeWidth: 2,
    strokeLinecap: "round" as const, strokeLinejoin: "round" as const,
  }
  if (name === "agents") {
    // CPU / chip — represents the AI agents
    return (
      <svg {...p}>
        <rect x="4" y="4" width="16" height="16" rx="2" />
        <rect x="9" y="9" width="6" height="6" />
        <path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3" />
      </svg>
    )
  }
  if (name === "skills") {
    return (
      <svg {...p}>
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
      </svg>
    )
  }
  // gamepad — lobby
  return (
    <svg {...p}>
      <line x1="6" x2="10" y1="12" y2="12" />
      <line x1="8" x2="8" y1="10" y2="14" />
      <line x1="15" x2="15.01" y1="13" y2="13" />
      <line x1="18" x2="18.01" y1="11" y2="11" />
      <rect width="20" height="12" x="2" y="6" rx="4" />
    </svg>
  )
}

export function Sidebar() {
  const pathname = usePathname()

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-56 shrink-0 border-r border-border bg-card flex-col h-screen sticky top-0">
        <div className="p-4 border-b border-border">
          <h1 className="text-xl font-bold text-white tracking-tight font-display text-glow-accent">P0GI</h1>
          <p className="text-xs text-muted mt-0.5">AI Texas Hold&apos;em</p>
        </div>
        <nav className="flex-1 p-2 flex flex-col gap-1">
          {NAV_ITEMS.map(item => {
            const active = pathname.startsWith(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200 cursor-pointer ${
                  active
                    ? "bg-accent/10 text-accent"
                    : "text-muted hover:text-foreground hover:bg-card-hover"
                }`}
              >
                <NavIcon name={item.icon} />
                {item.label}
              </Link>
            )
          })}
        </nav>
        <div className="p-3 border-t border-border">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
            <span className="text-xs text-muted">Mantle · Sepolia Testnet</span>
          </div>
        </div>
      </aside>

      {/* Mobile bottom bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 h-16 bg-card border-t border-border flex items-center justify-around">
        {NAV_ITEMS.map(item => {
          const active = pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              className={`flex items-center justify-center w-12 h-12 rounded-lg transition-colors duration-200 cursor-pointer ${
                active ? "text-accent" : "text-muted"
              }`}
            >
              <NavIcon name={item.icon} />
            </Link>
          )
        })}
      </nav>
    </>
  )
}
