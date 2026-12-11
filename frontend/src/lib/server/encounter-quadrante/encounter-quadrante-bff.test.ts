import { describe, expect, it } from "vitest";
import { isAllowedQuadranteRequest, parseQuadranteBody } from "./encounter-quadrante-bff";
import { createPreEncounterPdfResponse } from "../pre-encounter-pdf";
import { validateProxyPath } from "../sia-proxy";

describe("BFF do Quadrante", () => {
  const allowed = (method: string, path: string[], query = "") => isAllowedQuadranteRequest(method, path, new URLSearchParams(query));
  it("restringe o PDF com saúde a um único motivo permitido", () => {
    const path = ["quadrante-versoes", "1", "pdf", "detalhado-saude"];
    for (const motivo of ["cuidado_encontro", "preparacao_encontro", "emergencia", "suporte_tecnico"]) expect(allowed("GET", path, `motivo=${motivo}`)).toBe(true);
    for (const query of ["", "motivo=invalido", "motivo=emergencia&motivo=emergencia", "motivo=emergencia&extra=1"]) expect(allowed("GET", path, query)).toBe(false);
    expect(allowed("HEAD", path, "motivo=emergencia")).toBe(false);
    for (const format of ["resumido", "detalhado"]) expect(allowed("GET", ["quadrante-versoes", "1", "pdf", format], "motivo=emergencia")).toBe(false);
  });
  it("aceita somente lista, criação e os dois PDFs", () => {
    expect(allowed("GET", ["quadrante-versoes"], "encontro=1")).toBe(true);
    expect(allowed("POST", ["quadrante-versoes"])).toBe(true);
    for (const format of ["resumido", "detalhado"]) expect(allowed("GET", ["quadrante-versoes", "1", "pdf", format])).toBe(true);
    for (const method of ["HEAD", "PUT", "PATCH", "DELETE"]) expect(allowed(method, ["quadrante-versoes"])).toBe(false);
    expect(allowed("GET", ["quadrante-versoes", "1"])).toBe(false);
    expect(allowed("GET", ["quadrante-versoes"], "encontro=1&outro=2")).toBe(false);
    expect(allowed("GET", ["quadrante-versoes"], "encontro=1&encontro=2")).toBe(false);
    expect(allowed("POST", ["quadrante-versoes"], "encontro=1")).toBe(false);
    expect(allowed("GET", ["quadrante-versoes", "1", "pdf", "detalhado"], "x=1")).toBe(false);
    expect(allowed("GET", ["quadrante-versoes", "0", "pdf", "detalhado"])).toBe(false);
    expect(allowed("GET", ["quadrante-versoes", "1", "pdf", "outro"])).toBe(false);
    expect(() => validateProxyPath(["quadrante-versoes", "1"], new URLSearchParams(), "GET")).toThrow();
    expect(() => validateProxyPath(["quadrante-versoes"], new URLSearchParams("encontro=1"), "HEAD")).toThrow();
    expect(() => validateProxyPath(["quadrante-versoes"], new URLSearchParams("encontro=1"), "GET")).not.toThrow();
  });
  it("valida o corpo e restringe cabeçalhos de PDF", () => {
    expect(parseQuadranteBody({ encontro_id: 1, justificativa: "motivo", confirmar_remocao_id: 2 })).toEqual({ encontro_id: 1, justificativa: "motivo", confirmar_remocao_id: 2 });
    for (const body of [{}, { encontro_id: 0 }, { encontro_id: 1, extra: 1 }, { encontro_id: 1, justificativa: "\0" }, { encontro_id: 1, justificativa: "x".repeat(501) }, { encontro_id: 1, confirmar_remocao_id: 0 }]) expect(() => parseQuadranteBody(body)).toThrow();
    const result = createPreEncounterPdfResponse(new Response("pdf", { headers: { "content-type": "application/pdf", "content-disposition": "attachment", "content-length": "3", "x-extra": "secret" } }));
    expect(result.headers.get("cache-control")).toBe("private, no-store");
    expect(result.headers.get("x-content-type-options")).toBe("nosniff");
    expect(result.headers.get("content-type")).toBe("application/pdf");
    expect(result.headers.get("content-disposition")).toBe("attachment");
    expect(result.headers.get("content-length")).toBe("3");
    expect(result.headers.get("x-extra")).toBeNull();
  });
});
