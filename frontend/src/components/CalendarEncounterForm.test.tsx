// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CalendarEncounterForm } from "./CalendarEncounterForm";

const { siaFetchMock, successMock } = vi.hoisted(() => ({ siaFetchMock: vi.fn(), successMock: vi.fn() }));
vi.mock("../lib/sia-api", () => ({ siaFetch: siaFetchMock }));
vi.mock("react-hot-toast", () => ({ default: { success: successMock } }));

afterEach(() => { cleanup(); vi.clearAllMocks(); });
beforeEach(() => { siaFetchMock.mockResolvedValue(new Response(JSON.stringify({ avisos_conflito: [] }), { status: 200 })); });

describe("novo compromisso", () => {
  it("adiciona e remove dias e preparatórias", async () => {
    const user = userEvent.setup();
    render(<CalendarEncounterForm open onClose={vi.fn()} onCreated={vi.fn()} />);
    expect((screen.getByRole("button", { name: "Remover data 1" }) as HTMLButtonElement).disabled).toBe(true);
    await user.click(screen.getByRole("button", { name: "Adicionar data" }));
    expect(screen.getByLabelText("Data do Encontro 2")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Remover data 2" }));
    expect(screen.queryByLabelText("Data do Encontro 2")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Adicionar preparatória" }));
    expect(screen.getByLabelText("Horário da preparatória 1")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Remover preparatória 1" }));
    expect(screen.getByText("Nenhuma preparatória.")).toBeTruthy();
  });

  it("envia os dados, contabiliza avisos e fecha", async () => {
    const onClose = vi.fn();
    const onCreated = vi.fn();
    const user = userEvent.setup();
    siaFetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ avisos_conflito: [{}] }), { status: 200 }));
    render(<CalendarEncounterForm open initialDate="2034-04-03" onClose={onClose} onCreated={onCreated} />);
    await user.type(screen.getByLabelText("Nome"), "Encontro fictício");
    await user.click(screen.getByRole("button", { name: "Adicionar preparatória" }));
    fireEvent.change(screen.getByLabelText("Data da preparatória 1"), { target: { value: "2034-03-20" } });
    await user.click(screen.getByRole("button", { name: "Criar Encontro" }));
    await waitFor(() => expect(onCreated).toHaveBeenCalledWith(1));
    expect(onClose).toHaveBeenCalledTimes(1);
    const [url, options] = siaFetchMock.mock.calls[0];
    expect(url).toBe("/calendario-institucional/encontros/");
    expect(options.method).toBe("POST");
    expect(JSON.parse(options.body)).toMatchObject({ encontro: "Encontro fictício", dias: [{ ordem: 1, data: "2034-04-03" }], reunioes: [{ ordem: 1, data: "2034-03-20", horario: "19:30", local: "Nova Betânia" }] });
  });

  it("exibe erro sem fechar e permite fechar pelo fundo", async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    siaFetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ detail: "Falha controlada" }), { status: 400, headers: { "Content-Type": "application/json" } }));
    render(<CalendarEncounterForm open initialDate="2034-04-03" onClose={onClose} onCreated={vi.fn()} />);
    await user.type(screen.getByLabelText("Nome"), "Encontro fictício");
    await user.click(screen.getByRole("button", { name: "Criar Encontro" }));
    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.mouseDown(screen.getByRole("presentation"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
