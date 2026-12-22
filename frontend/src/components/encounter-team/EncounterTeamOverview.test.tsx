// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { parseEncounterTeams } from "../../lib/encounter-team/encounter-team-contract";
import { EncounterTeamOverview, teamSituation } from "./EncounterTeamOverview";

afterEach(cleanup);
const base = { id: 1, encontro_id: 1, codigo: "A", nome: "Equipe", ordem: 1, capacidade_minima_recomendada: 1, capacidade_maxima_recomendada: 4, capacidade: { resultado: "ELEGIVEL", motivos: [] }, composicao: { resultado: "ELEGIVEL", motivos: [] }, roles: [{ id: 1, codigo: "R", nome: "Apoio", ordem: 1, quantidade_estrutural: 3, concede_registro_presenca: false, trabalhos: [{ id: 1, pessoa_id: 1, pessoa_nome: "Um", status: "alocado" }, { id: 2, pessoa_id: 2, pessoa_nome: "Dois", status: "retirado" }, { id: 3, pessoa_id: 3, pessoa_nome: "Três", status: "trabalhou" }] }] };
const quantidade = (label: string) => within(screen.getByText(label).parentElement!).getByText(/^[0-9]+( \/ [0-9]+)?$/).textContent;

it("conta trabalhos não retirados e soma referências, equipes completas e abaixo", () => {
  const abaixo = { ...base, id: 2, nome: "Outra", roles: [], capacidade: { resultado: "AVISO", motivos: [{ codigo: "CAPACIDADE_MINIMA_NAO_ATINGIDA", categoria: "AVISO", mensagem: "Abaixo" }] } };
  render(<EncounterTeamOverview teams={parseEncounterTeams([base, abaixo])} />);
  expect(quantidade("Vagas preenchidas")).toBe("2 / 3");
  expect(quantidade("Equipes completas")).toBe("1");
  expect(quantidade("Abaixo da referência")).toBe("1");
  expect(quantidade("Total de equipes")).toBe("2");
});

it("omite o total quando não há quantidade estrutural", () => {
  const sem = { ...base, capacidade_minima_recomendada: null, capacidade_maxima_recomendada: null, roles: [{ ...base.roles[0], quantidade_estrutural: null }] };
  const teams = parseEncounterTeams([sem]);
  expect(teamSituation(teams[0])).toBe("Sem referência");
  render(<EncounterTeamOverview teams={teams} />);
  expect(quantidade("Vagas preenchidas")).toBe("2");
});
