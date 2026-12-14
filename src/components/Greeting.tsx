"use client";

import { useEffect, useState } from "react";

function greetingFor(hour: number) {
  if (hour < 5) return "Boa noite";
  if (hour < 12) return "Bom dia";
  if (hour < 18) return "Boa tarde";
  return "Boa noite";
}

/** Saudação pela hora local do aparelho (renderiza "Olá" até montar no cliente). */
export function Greeting({ name }: { name: string }) {
  const [text, setText] = useState("Olá");
  useEffect(() => setText(greetingFor(new Date().getHours())), []);
  return (
    <>
      {text}, {name}.
    </>
  );
}
