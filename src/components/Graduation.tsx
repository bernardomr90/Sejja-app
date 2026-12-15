import { Belt } from "./Belt";
import {
  adultBelts,
  blackBeltText,
  degreesText,
  graduationSource,
  houseNote,
  kidsGroups,
  masterBelts,
} from "@/data/graduation";

function Sub({ children }: { children: string }) {
  return <p className="eyebrow mb-4 mt-8 first:mt-0">{children}</p>;
}

function Row({ belt, title, detail, degrees }: { belt: Parameters<typeof Belt>[0]["belt"]; title: string; detail?: string; degrees?: number }) {
  return (
    <li className="grid grid-cols-[96px_1fr] items-center gap-4">
      <Belt belt={belt} degrees={degrees} />
      <div>
        <p className="text-[14px] font-medium">{title}</p>
        {detail && <p className="mt-0.5 text-[12px] text-muted">{detail}</p>}
      </div>
    </li>
  );
}

const age = (n: number | null) => (n ? `Idade mínima ${n} anos` : "Faixa inicial");

export function Graduation() {
  return (
    <div>
      <Sub>Infanto-juvenil · 4 a 15 anos</Sub>
      <ul className="space-y-3">
        {kidsGroups.flatMap((g) =>
          g.belts.map((b) => <Row key={b.name} belt={b} title={b.name} detail={age(g.minAge)} />),
        )}
      </ul>
      <p className="mt-4 text-[13px] leading-relaxed text-muted">
        Nas faixas infantis não há tempo mínimo de permanência. A troca é avaliada pelo professor.
      </p>

      <Sub>Adulto · a partir de 16 anos</Sub>
      <ul className="space-y-3">
        {adultBelts.map((b) => (
          <Row key={b.name} belt={b} title={b.name} detail={[age(b.minAge), b.minTime].filter(Boolean).join(" · ")} />
        ))}
      </ul>

      <Sub>Graus</Sub>
      <p className="mb-4 text-[14px] leading-relaxed text-stone">{degreesText}</p>
      <ul className="space-y-3">
        {[0, 1, 2, 3, 4].map((d) => (
          <Row key={d} belt={{ name: "Azul", color: "azul" }} degrees={d} title={d === 0 ? "Sem grau" : `${d} ${d === 1 ? "grau" : "graus"}`} />
        ))}
      </ul>

      <Sub>Faixa preta</Sub>
      <p className="mb-4 text-[14px] leading-relaxed text-stone">{blackBeltText}</p>
      <ul className="space-y-3">
        <Row belt={{ name: "Preta", color: "preta" }} degrees={1} title="1º grau" />
        <Row belt={{ name: "Preta", color: "preta" }} degrees={6} title="6º grau" />
        {masterBelts.map((b) => (
          <li key={b.name} className="grid grid-cols-[96px_1fr] items-center gap-4">
            <Belt belt={b} bar={false} />
            <p className="text-[14px] font-medium">{b.name}</p>
          </li>
        ))}
      </ul>

      <div className="mt-8 space-y-1 border-t border-line pt-4">
        <p className="text-[13px] leading-relaxed text-stone">{houseNote}</p>
        <p className="text-[12px] text-muted">{graduationSource}</p>
      </div>
    </div>
  );
}
