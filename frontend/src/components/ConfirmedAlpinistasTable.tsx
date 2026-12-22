import type { ConfirmedAlpinista } from "../lib/sia-profile-contracts";
import { Card } from "./ui/Card";

interface Props {
  people: ConfirmedAlpinista[];
  selected: number[];
  toggle: (id: number) => void;
}

export function ConfirmedAlpinistasTable({ people, selected, toggle }: Props) {
  return <Card className="overflow-hidden">
    <table className="w-full text-left">
      <thead className="bg-sia-nevoa border-b border-sia-linha text-sm text-sia-texto-sec uppercase">
        <tr><th className="px-4 py-3 w-10 text-center">Selecionar</th><th className="px-4 py-3 font-semibold">Nome</th></tr>
      </thead>
      <tbody className="divide-y divide-sia-linha">
        {people.map((person) => <tr key={person.id} className="hover:bg-sia-suave transition-colors cursor-pointer" onClick={() => toggle(person.id)}>
          <td className="px-4 py-4 text-center">
            <input type="checkbox" className="min-h-11 min-w-11 accent-sia-acao" checked={selected.includes(person.id)} onChange={() => toggle(person.id)} onClick={(event) => event.stopPropagation()} aria-label={`Selecionar ${person.nome}`} />
          </td>
          <td className="px-4 py-4 font-medium text-sia-tinta"><span aria-hidden="true" className="mr-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-sia-suave text-sm font-bold text-sia-acao-forte">{person.nome.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()}</span>{person.nome}</td>
        </tr>)}
      </tbody>
    </table>
  </Card>;
}
