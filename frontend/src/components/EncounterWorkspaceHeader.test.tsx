// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { EncounterWorkspaceHeader } from "./EncounterWorkspaceHeader";
import type { EncounterWorkspaceCapabilities, EncounterWorkspaceSummary } from "../lib/encounter-workspace-contract";

const caps = { acessar_agenda: true } as EncounterWorkspaceCapabilities;
const summary = {
  encontro: { id: 1, nome: "Encontro de teste", tipo: "TIPO", local: "Local" },
  lifecycle: "EM_PREPARACAO", agenda: { datas_principais: ["2030-03-12", "2030-03-13"] },
  pre_encontro: { capacidade: 40 },
} as EncounterWorkspaceSummary;
const renderHeader = (lifecycle: string, hoje = new Date(2030, 2, 10), acessar_agenda = true) => render(<EncounterWorkspaceHeader summary={{ ...summary, lifecycle }} context={null} capabilities={{ ...caps, acessar_agenda }} hoje={hoje} />);
afterEach(cleanup);

describe("cabeçalho do Encontro", () => {
  it.each([["EM_AGENDAMENTO", "Em agendamento"], ["agendado", "Agendado"], ["em_preparacao", "Em preparação"], ["EM_ANDAMENTO", "Em andamento"], ["finalizado", "Finalizado"], ["adiado", "Adiado"], ["CANCELADO", "Cancelado"], ["Outro", "Outro"]])("mostra a situação %s", (status, label) => {
    renderHeader(status);
    expect(screen.getAllByText(label).length).toBeGreaterThan(0);
  });
  it("marca a etapa atual e oferece o calendário por permissão", () => {
    renderHeader("EM_PREPARACAO");
    expect(screen.getByRole("list", { name: "Etapas do Encontro" }).querySelector('[aria-current="step"]')?.textContent).toContain("Em preparação");
    expect(screen.getByRole("link", { name: "Ver no Calendário" }).getAttribute("href")).toBe("/calendario?data=2030-03-12");
    expect(screen.getByText("Faltam 2 dias")).toBeTruthy();
  });
  it.each([{ datas: [] }, { datas: ["2030-02-30", "inválida"] }])("usa o calendário sem data quando não há data válida: %j", ({ datas }) => {
    render(<EncounterWorkspaceHeader summary={{ ...summary, agenda: { ...summary.agenda, datas_principais: datas } }} context={null} capabilities={caps} />);
    expect(screen.getByRole("link", { name: "Ver no Calendário" }).getAttribute("href")).toBe("/calendario");
  });
  it("usa o calendário sem data quando não há resumo", () => {
    render(<EncounterWorkspaceHeader summary={null} context={null} capabilities={caps} />);
    expect(screen.getByRole("link", { name: "Ver no Calendário" }).getAttribute("href")).toBe("/calendario");
  });
  it("usa a menor data válida mesmo fora de ordem", () => {
    render(<EncounterWorkspaceHeader summary={{ ...summary, agenda: { ...summary.agenda, datas_principais: ["2030-04-01", "2030-02-30", "2030-03-12"] } }} context={null} capabilities={caps} />);
    expect(screen.getByRole("link", { name: "Ver no Calendário" }).getAttribute("href")).toBe("/calendario?data=2030-03-12");
  });
  it.each(["ADIADO", "CANCELADO", "desconhecido"])("não mostra etapas para %s", (status) => {
    renderHeader(status, new Date(2030, 2, 10), false);
    expect(screen.queryByRole("list", { name: "Etapas do Encontro" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Ver no Calendário" })).toBeNull();
    if (status !== "desconhecido") expect(screen.queryByText(/Falta/)).toBeNull();
  });
  it("calcula dias locais e período do Encontro", () => {
    const view = renderHeader("AGENDADO", new Date(2030, 2, 11));
    expect(screen.getByText("Falta 1 dia")).toBeTruthy();
    view.rerender(<EncounterWorkspaceHeader summary={summary} context={null} capabilities={caps} hoje={new Date(2030, 2, 13)} />);
    expect(screen.getByText("Acontecendo agora")).toBeTruthy();
    view.rerender(<EncounterWorkspaceHeader summary={summary} context={null} capabilities={caps} hoje={new Date(2030, 2, 14)} />);
    expect(screen.queryByText("Acontecendo agora")).toBeNull();
  });
});
