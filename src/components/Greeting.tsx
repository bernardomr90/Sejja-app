"use client";

import { useEffect, useState } from "react";
import { useSession } from "@/lib/localStore";

function greetingFor(hour: number) {
  if (hour < 5) return "Boa noite";
  if (hour < 12) return "Bom dia";
  if (hour < 18) return "Boa tarde";
  return "Boa noite";
}

/** Saudação pela hora local do aparelho, com o nome da sessão. */
export function Greeting({ fallbackName }: { fallbackName: string }) {
  const session = useSession();
  const [text, setText] = useState("Olá");
  useEffect(() => setText(greetingFor(new Date().getHours())), []);
  return (
    <>
      {text}, {session?.name ?? fallbackName}.
    </>
  );
}
