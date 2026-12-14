"use client";

import Link from "next/link";
import { useSession } from "@/lib/localStore";

export function AccountButton() {
  const session = useSession();
  if (!session) return null;
  return (
    <Link
      href="/conta"
      aria-label="Minha conta"
      className="flex h-9 w-9 items-center justify-center rounded-full border border-line text-[13px] font-medium text-stone transition-colors hover:border-graphite"
    >
      {session.name.charAt(0).toUpperCase()}
    </Link>
  );
}
