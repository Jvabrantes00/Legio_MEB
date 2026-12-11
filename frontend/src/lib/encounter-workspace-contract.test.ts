import { describe, expect, it } from "vitest";

import {
  parseEncounterCandidateFull,
  parseEncounterCandidatePage,
  parseEncounterCandidateSummary,
  parseEncounterRegistrationConfig,
  parseEncounterWorkspaceCapabilities,
  parseEncounterWorkspaceContext,
  parseEncounterWorkspaceSummary,
} from "./encounter-workspace-contract";

const summary = {
  ref: { origem_tipo: "INSCRICAO", origem_id: "2a62fca6-e0cc-4fb4-9728-8ff8be832adc" },
  nome: "Candidata",
  origem: { codigo: "INSCRICAO", label: "Inscrição" },
  situacao: { codigo: "INSCRITO", label: "Inscrito" },
  presenca_pre: false,
  aptidao: null,
  pessoa_id: null,
};

describe("contrato do Workspace do Encontro", () => {
  it("valida o contexto mínimo e rejeita campos ausentes ou inválidos", () => {
    const contexto = { encontro: { id: 37, nome: "Encontro", tipo: "ESCALADA" }, lifecycle: "ADIADO" };
    expect(parseEncounterWorkspaceContext(contexto)).toEqual(contexto);
    expect(() => parseEncounterWorkspaceContext({ lifecycle: "ADIADO" })).toThrow();
    expect(() => parseEncounterWorkspaceContext({ ...contexto, encontro: { ...contexto.encontro, id: "37" } })).toThrow();
    expect(() => parseEncounterWorkspaceContext({ ...contexto, lifecycle: null })).toThrow();
  });
  it("mantém summary sem contato ou dados sensíveis", () => {
    const parsed = parseEncounterCandidateSummary(summary);
    expect(parsed.situacao.codigo).toBe("INSCRITO");
    expect("telefone" in parsed).toBe(false);
    expect("cuidados" in parsed).toBe(false);
    expect("cpf" in parsed).toBe(false);
  });

  it("modela full somente com telefone e nunca cuidados", () => {
    const parsed = parseEncounterCandidateFull({ ...summary, telefone: "61999990000" });
    expect(parsed.telefone).toBe("61999990000");
    expect("cuidados" in parsed).toBe(false);
  });

  it("torna paginação explícita", () => {
    const page = parseEncounterCandidatePage({ count: 12, next: "?page=2", previous: null, results: [summary] });
    expect(page.count).toBe(12);
    expect(page.results).toHaveLength(1);
  });

  it("aceita somente códigos canônicos de origem e situação", () => {
    expect(() => parseEncounterCandidateSummary({ ...summary, origem: { codigo: "LEGADO", label: "Legado" } })).toThrow();
    expect(() => parseEncounterCandidateSummary({ ...summary, situacao: { codigo: "PENDENTE", label: "Pendente" } })).toThrow();
  });

  it("usa capabilities server-driven sem roles", () => {
    const capabilities = parseEncounterWorkspaceCapabilities({
      consultar_resumo: true,
      consultar_encontristas: true,
      consultar_contato: false,
      acessar_pre_encontro: true,
      acessar_equipes: false,
      acessar_formacao: false,
      gerenciar_formacao: false,
      acessar_grupos_cores: true,
      gerenciar_grupos_cores: false,
      acessar_quadrante: false, acessar_saude_quadrante: false, gerar_quadrante: false, exigir_justificativa_quadrante: false,
      acessar_agenda: true,
      consultar_inscricoes: true,
      configurar_inscricoes: true,
    });
    expect(capabilities.consultar_contato).toBe(false);
    expect(capabilities.gerenciar_formacao).toBe(false);
    expect(() => parseEncounterWorkspaceCapabilities({ ...capabilities, gerenciar_formacao: undefined })).toThrow();
    expect(() => parseEncounterWorkspaceCapabilities({ ...capabilities, gerenciar_formacao: "sim" })).toThrow();
    for (const key of ["acessar_grupos_cores", "gerenciar_grupos_cores", "acessar_quadrante", "acessar_saude_quadrante", "gerar_quadrante", "exigir_justificativa_quadrante"] as const) {
      expect(() => parseEncounterWorkspaceCapabilities({ ...capabilities, [key]: undefined })).toThrow();
      expect(() => parseEncounterWorkspaceCapabilities({ ...capabilities, [key]: "sim" })).toThrow();
    }
    expect("roles" in capabilities).toBe(false);
  });

  it("valida o resumo agregado sem reconstruir contagens", () => {
    const parsed = parseEncounterWorkspaceSummary({
      encontro: { id: 37, nome: "Escalada Demo", tipo: "ESCALADA", local: "Casa" },
      lifecycle: "EM_PREPARACAO",
      agenda: {
        configurada: true,
        oficializada: true,
        quantidade_itens: 4,
        proximo_item: "2030-02-01",
        datas_principais: ["2030-02-01", "2030-02-02"],
        pre_encontro_data: "2030-01-20",
      },
      encontristas: {
        inscricoes_recebidas: 12,
        pendentes: 5,
        confirmados: 7,
        total_funil: 12,
        por_situacao: {
          INSCRITO: 3,
          CANCELADO: 0,
          AGUARDANDO_DECISAO: 1,
          APTO: 1,
          NAO_APTO: 0,
          CONFIRMADO: 7,
        },
      },
      pre_encontro: {
        configurado: true,
        data: "2030-01-20",
        capacidade: 30,
        quantidade_checkins: 8,
        quantidade_aptos: 7,
        quantidade_aguardando_decisao: 1,
      },
      equipes: { modelo_equipes: "LEGADO", quantidade_equipes: 4, quantidade_funcoes: 8, vagas_estruturais: 20, vagas_preenchidas: 12 },
      formacao: { total_sessoes: 3, planejadas: 2, realizadas: 1, canceladas: 0 },
      alertas: [{ codigo: "TESTE", mensagem: "Alerta canônico." }],
    });
    expect(parsed.encontristas.pendentes).toBe(5);
    expect(parsed.equipes.modelo_equipes).toBe("LEGADO");
    expect(parseEncounterWorkspaceSummary({ ...parsed, equipes: { ...parsed.equipes, modelo_equipes: "CANONICO" } }).equipes.modelo_equipes).toBe("CANONICO");
    expect(() => parseEncounterWorkspaceSummary({ ...parsed, equipes: { ...parsed.equipes, modelo_equipes: "OUTRO" } })).toThrow();
    expect(() => parseEncounterWorkspaceSummary({ ...parsed, equipes: { ...parsed.equipes, modelo_equipes: undefined } })).toThrow();
    expect(parsed.encontristas.confirmados).toBe(7);
    expect(parsed.alertas[0].mensagem).toBe("Alerta canônico.");
  });

  it("modela a ausência e a configuração sem tornar public_id editável", () => {
    const ausente = parseEncounterRegistrationConfig({
      configurado: false,
      capacidade: null,
      idade_minima: null,
      idade_maxima: null,
      inscricoes_abrem_em: null,
      inscricoes_encerram_em: null,
      public_id: null,
      status_janela: null,
    });
    expect(ausente.configurado).toBe(false);

    const configurada = parseEncounterRegistrationConfig({
      configurado: true,
      capacidade: 30,
      idade_minima: 15,
      idade_maxima: 18,
      inscricoes_abrem_em: "2030-01-01T08:00:00-03:00",
      inscricoes_encerram_em: "2030-02-01T08:00:00-03:00",
      public_id: "2a62fca6-e0cc-4fb4-9728-8ff8be832adc",
      status_janela: "abertas",
    });
    expect(configurada.configurado && configurada.public_id).toBe(
      "2a62fca6-e0cc-4fb4-9728-8ff8be832adc",
    );
  });
});
