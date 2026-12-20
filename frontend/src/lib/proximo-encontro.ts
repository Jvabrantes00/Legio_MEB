import { dateKey, parseDateOnly, type CalendarEncounterItem } from "./institutional-calendar";

const DIA = 24 * 60 * 60 * 1000;

function utc(data: string): number {
  const { year, month, day } = parseDateOnly(data);
  return Date.UTC(year, month, day);
}

function deslocar(data: string, dias: number): string {
  const valor = new Date(utc(data) + dias * DIA);
  return dateKey({ year: valor.getUTCFullYear(), month: valor.getUTCMonth(), day: valor.getUTCDate() });
}

export function janelaProximoEncontro(hoje: string): { inicio: string; fim: string } {
  return { inicio: deslocar(hoje, -30), fim: deslocar(hoje, 335) };
}

export function proximoEncontro(itens: CalendarEncounterItem[], hoje: string) {
  const hojeUtc = utc(hoje);
  let escolhido: { id: number; nome: string; inicio: string; fim: string; diasQueFaltam: number; provisorio: boolean } | null = null;
  for (const item of itens) {
    if (["cancelado", "adiado", "finalizado"].includes(item.status) || item.dias.length === 0) continue;
    const datas = item.dias.map(({ data }) => { utc(data); return data; }).sort();
    const inicio = datas[0];
    const fim = datas[datas.length - 1];
    if (fim < hoje) continue;
    if (escolhido && (inicio > escolhido.inicio || (inicio === escolhido.inicio && item.encontro_id >= escolhido.id))) continue;
    escolhido = { id: item.encontro_id, nome: item.titulo, inicio, fim, diasQueFaltam: Math.max(0, (utc(inicio) - hojeUtc) / DIA), provisorio: item.confirmacao === "PROVISORIA" };
  }
  if (!escolhido) return null;
  return { nome: escolhido.nome, inicio: escolhido.inicio, fim: escolhido.fim, diasQueFaltam: escolhido.diasQueFaltam, provisorio: escolhido.provisorio };
}
