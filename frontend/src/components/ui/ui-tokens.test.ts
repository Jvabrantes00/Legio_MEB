// @vitest-environment node
import { readdirSync, readFileSync } from "node:fs";
import { dirname, extname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const ui = dirname(fileURLToPath(import.meta.url));
const src = resolve(ui, "../..");
const proibido = /(?:#[\da-f]{3,8}\b|\brgba?\s*\(|\bescalada\b|\b(?!(?:border-(?:[trblxy](?:-\d+(?:\.\d+)?)?|dashed)|ring-inset)(?![\w./-]))(?:bg|text|border|outline|ring|fill|stroke|decoration|placeholder)-(?!sia-|offset-|\d+\b|(?:xs|sm|base|lg|xl|[2-9]xl|left|right|center|justify)\b)[\w\[\]#.-]+|\b(?:bg|text|border|outline|ring|fill|stroke|decoration|placeholder)-sia-[\w-]+\/[^\s"'`}]+)/i;
const login = resolve(src, "app/login/page.tsx");
const inicio = resolve(src, "app/(painel)/page.tsx");
const calendario = [resolve(src, "app/(painel)/calendario/page.tsx"), resolve(src, "components/InstitutionalCalendarHeader.tsx"), resolve(src, "components/InstitutionalCalendarViews.tsx"), resolve(src, "components/CalendarEncounterDrawer.tsx"), resolve(src, "components/CalendarExportDialog.tsx")];
const formulario = resolve(src, "components/CalendarEncounterForm.tsx");
const editor = resolve(src, "components/CalendarEncounterEditor.tsx");
const encontros = resolve(src, "app/(painel)/encontros/page.tsx");
const workspace = resolve(src, "components/EncounterWorkspace.tsx");
const workspaceHeader = resolve(src, "components/EncounterWorkspaceHeader.tsx");
const preEncontro = resolve(src, "components/PreEncounterCheckin.tsx");
const interiorEncontro = [resolve(src, "app/(painel)/encontros/[id]/page.tsx"), resolve(src, "components/EncounterCandidatesPanel.tsx"), resolve(src, "components/EncounterCandidatesFunnel.tsx"), resolve(src, "components/EncounterRegistrationConfigCard.tsx"), resolve(src, "components/EncounterAgendaSection.tsx"), resolve(src, "components/ConfirmedAlpinistasTable.tsx")];
const gruposCores = resolve(src, "components/encounter-color-groups/EncounterColorGroupsSection.tsx");
const equipesEncontro = [resolve(src, "components/encounter-team/EncounterTeamPanel.tsx"), resolve(src, "components/encounter-team/EncounterTeamShortcuts.tsx"), resolve(src, "components/encounter-team/EncounterTeamOverview.tsx"), resolve(src, "components/encounter-team/EncounterTeamSetup.tsx"), resolve(src, "components/encounter-team/EncounterTeamInvites.tsx"), resolve(src, "components/encounter-team/EncounterTeamInviteActions.tsx"), resolve(src, "components/encounter-team/EncounterTeamWorkActions.tsx"), gruposCores];
const quadrante = resolve(src, "components/encounter-quadrante/EncounterQuadranteSection.tsx");
const quadranteTab = resolve(src, "components/encounter-quadrante/QuadranteTab.tsx");
const formacaoQuadrante = [resolve(src, "components/encounter-formation/EncounterFormationSection.tsx"), resolve(src, "components/encounter-formation/EncounterFormationSessionCard.tsx"), quadrante];
const formularioAlpinista = resolve(src, "components/AlpinistaFormDialog.tsx");
const alpinistas = [resolve(src, "app/(painel)/alpinistas/page.tsx"), resolve(src, "components/AlpinistaList.tsx"), formularioAlpinista, resolve(src, "components/AlpinistaRecordDialog.tsx"), resolve(src, "components/AlpinistaHistoryDialog.tsx"), resolve(src, "components/AlpinistaDeleteDialog.tsx"), resolve(src, "components/AlpinistaSummaryPanel.tsx")];
const inscricaoPublica = ["PublicRegistrationForm.tsx", "PublicInvitation.tsx", "public-registration/PublicRegistrationFields.tsx", "public-registration/PublicRegistrationReview.tsx", "public-registration/PublicRegistrationSections.tsx", "public-registration/PublicRegistrationSteps.tsx"].map((nome) => resolve(src, "components", nome));
const importsUiPermitidos = [...inscricaoPublica, ...alpinistas, editor, formulario, inicio, encontros, workspace, workspaceHeader, preEncontro, ...interiorEncontro, ...equipesEncontro, ...formacaoQuadrante, quadranteTab];

function arquivos(pasta: string, profundidade = 0, encontrados: string[] = []): string[] {
  if (profundidade > 30 || encontrados.length > 10000) throw new Error("Limite da inspeção excedido");
  for (const item of readdirSync(pasta, { withFileTypes: true })) {
    const caminho = join(pasta, item.name);
    if (item.isDirectory()) arquivos(caminho, profundidade + 1, encontrados);
    else if (item.isFile()) {
      encontrados.push(caminho);
      if (encontrados.length > 10000) throw new Error("Limite da inspeção excedido");
    }
  }
  return encontrados;
}
describe("limites dos componentes base", () => {
  it("rejeita exemplos proibidos", () => {
    for (const exemplo of ["bg-red-500", "text-white", "border-r-red-500", "bg-sia-acao/10", "#abcdef", "rgb(1, 2, 3)", "escalada"]) expect(proibido.test(exemplo)).toBe(true);
  });
  it("aceita utilitários de borda e anel que não são cores", () => {
    for (const exemplo of ["border-t", "border-r", "border-b", "border-l", "border-x", "border-y", "border-t-2", "border-r-4", "border-b-0", "border-l-2", "border-x-2", "border-y-2", "border-dashed", "ring-inset"]) expect(proibido.test(exemplo)).toBe(false);
  });
  it("usa somente cores autorizadas", () => {
    for (const arquivo of [...arquivos(ui).filter((nome) => nome.endsWith(".tsx") && !nome.endsWith(".test.tsx")), login, inicio, ...calendario, formulario, editor, encontros, workspace, workspaceHeader, preEncontro, ...interiorEncontro, ...equipesEncontro, ...formacaoQuadrante, quadranteTab, ...alpinistas, ...inscricaoPublica]) {
      const textoOriginal = readFileSync(arquivo, "utf8").replaceAll("Movimento Escalada de Brasília", "Movimento de Brasília");
      const textoPublico = inscricaoPublica.includes(arquivo) ? textoOriginal.replaceAll("Como conheceu o Movimento Escalada?", "Como conheceu o Movimento?").replaceAll("Já conhecia o Movimento Escalada", "Já conhecia o Movimento").replaceAll("Agora aguarde o contato ou convite do Movimento Escalada.", "Agora aguarde o contato ou convite do Movimento.") : textoOriginal;
      const texto = arquivo === formularioAlpinista ? textoOriginal.replace("Como conheceu a Escalada", "Como conheceu o Movimento") : arquivo === gruposCores ? textoOriginal.replaceAll('"#000000"', '"cor inicial"') : arquivo === quadrante ? textoOriginal.replaceAll('["Escalada", "Esppa"]', '["Encontro", "Esppa"]') : arquivo === formacaoQuadrante[0] ? textoOriginal.replace('title: "Pré-Escalada"', 'title: "Pré-Encontro"') : arquivo === formulario || arquivo === encontros ? textoOriginal.replaceAll('"Escalada"', '"Encontro"').replaceAll(">Escalada<", ">Encontro<").replaceAll("Ex.: Escalada 2027", "Ex.: Encontro 2027").replaceAll("Movimento Escalada", "Movimento") : textoPublico;
      expect(texto, relative(src, arquivo)).not.toMatch(proibido);
    }
  });
  it("não é importado fora de ui e shell", () => {
    const shell = resolve(ui, "../shell");
    for (const arquivo of arquivos(src).filter((nome) => nome !== login && !calendario.includes(nome) && !importsUiPermitidos.includes(nome) && !nome.startsWith(`${ui}/`) && !nome.startsWith(`${shell}/`) && [".ts", ".tsx", ".js", ".jsx"].includes(extname(nome)))) {
      const texto = readFileSync(arquivo, "utf8");
      const imports = texto.matchAll(/(?:from\s*|import\s*\(|import\s*)["']([^"']+)["']/g);
      for (const item of imports) {
        const caminho = item[1].startsWith("@/") ? resolve(src, item[1].slice(2)) : resolve(dirname(arquivo), item[1]);
        expect(caminho === ui || caminho.startsWith(`${ui}/`), relative(src, arquivo)).toBe(false);
      }
    }
  });
});
