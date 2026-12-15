"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useSession } from "./AuthProvider";
import { isStaff } from "@/data/types";

const icon = (d: ReactNode) => (
  <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {d}
  </svg>
);

const items = [
  { href: "/", label: "Início", icon: icon(<><path d="M4 10.5 12 4l8 6.5V20H4z" /><path d="M10 20v-5h4v5" /></>) },
  { href: "/aulas", label: "Aulas", icon: icon(<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m10 9.5 4.5 2.5-4.5 2.5z" /></>) },
  { href: "/tecnicas", label: "Técnicas", icon: icon(<><rect x="4" y="4" width="7" height="7" rx="1" /><rect x="13" y="4" width="7" height="7" rx="1" /><rect x="4" y="13" width="7" height="7" rx="1" /><rect x="13" y="13" width="7" height="7" rx="1" /></>) },
  { href: "/caderno", label: "Caderno", icon: icon(<><path d="M6 3.5h11a1.5 1.5 0 0 1 1.5 1.5v14a1.5 1.5 0 0 1-1.5 1.5H6z" /><path d="M6 3.5v17M9.5 8h5.5M9.5 11.5h5.5" /></>) },
  { href: "/manual", label: "Manual", icon: icon(<><path d="M12 6.5C10 5 7 4.5 3.5 5v13.5C7 18 10 18.5 12 20c2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z" /><path d="M12 6.5V20" /></>) },
  { href: "/professor", label: "Professor", icon: icon(<><circle cx="12" cy="8" r="3.2" /><path d="M5.5 20a6.5 6.5 0 0 1 13 0" /></>) },
];

export function BottomNav() {
  const pathname = usePathname();
  const session = useSession();
  if (!session || pathname === "/entrar") return null;
  // A aba Professor só aparece para professores; o Manual, só para alunos.
  const visible = items.filter((i) =>
    i.href === "/professor" ? isStaff(session) : i.href === "/manual" ? !isStaff(session) : true,
  );
  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-ink/90 backdrop-blur-xl"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="mx-auto flex max-w-[480px] justify-between px-3">
        {visible.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center gap-1.5 pb-3 pt-3 text-[10px] font-medium tracking-[0.06em] transition-colors ${
                  active ? "text-paper" : "text-muted hover:text-stone"
                }`}
              >
                <span className="relative">
                  {item.icon}
                  {active && <span className="absolute -bottom-[5px] left-1/2 h-[3px] w-[3px] -translate-x-1/2 rounded-full bg-accent" />}
                </span>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
