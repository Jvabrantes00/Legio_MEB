import type { ConfirmedAlpinista } from "../lib/sia-profile-contracts";

interface Props {
  people: ConfirmedAlpinista[];
  selected: number[];
  toggle: (id: number) => void;
}

export function ConfirmedAlpinistasTable({ people, selected, toggle }: Props) {
  return <div className="overflow-x-auto lg:overflow-x-visible border border-sia-linha rounded-sia-card">
    <table className="w-full text-left">
      <thead className="bg-sia-nevoa border-b border-sia-linha text-sm text-sia-texto-sec uppercase">
        <tr><th className="px-4 py-3 w-10 text-center">Selecionar</th><th className="px-4 py-3 font-semibold">Nome</th></tr>
      </thead>
      <tbody className="divide-y divide-sia-linha">
        {people.map((person) => <tr key={person.id} className="hover:bg-sia-suave transition-colors cursor-pointer" onClick={() => toggle(person.id)}>
          <td className="px-4 py-4 text-center">
            <input type="checkbox" className="min-h-11 min-w-11 accent-sia-acao" checked={selected.includes(person.id)} onChange={() => toggle(person.id)} onClick={(event) => event.stopPropagation()} aria-label={`Selecionar ${person.nome}`} />
          </td>
          <td className="px-4 py-4 font-medium text-sia-tinta">{person.nome}</td>
        </tr>)}
      </tbody>
    </table>
  </div>;
}
