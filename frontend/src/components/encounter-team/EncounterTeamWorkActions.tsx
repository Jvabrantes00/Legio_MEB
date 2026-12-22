"use client";

import { useEffect, useRef, useState } from "react";
import { buildWorkActionBody, buildWorkActionPath, parseEligibilityError, parseWorkSubstitution, type EncounterTeam, type WorkAction } from "../../lib/encounter-team/encounter-team-contract";
import { siaFetch } from "../../lib/sia-api";

export function EncounterTeamWorkActions({ trabalhoId, teams, currentRoleId, personName, candidates = [], canWithdraw = false, canResult = false, finalizado = false, disabled, onBusy, refresh }: { trabalhoId: number; teams: EncounterTeam[]; currentRoleId?: number; personName?: string; candidates?: { id: number; name: string }[]; canWithdraw?: boolean; canResult?: boolean; finalizado?: boolean; disabled?: boolean; onBusy?: (busy: boolean) => boolean; refresh?: () => void }) {
  const [action, setAction] = useState<WorkAction | null>(null);
  const [roleId, setRoleId] = useState("");
  const [candidateId, setCandidateId] = useState("");
  const [result, setResult] = useState<"" | "trabalhou" | "faltou">("");
  const [assessment, setAssessment] = useState<ReturnType<typeof parseEligibilityError> | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const busy = useRef(false);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const confirm = useRef<HTMLButtonElement | null>(null);
  const roles = teams.flatMap((team) => team.roles.map((role) => ({ ...role, team: team.nome })));
  const current = roles.find((role) => role.id === currentRoleId);
  const selected = roles.find((role) => String(role.id) === roleId);
  const blocked = assessment?.resultado === "BLOQUEIO" || assessment?.motivos.some((reason) => reason.categoria === "BLOQUEIO");
  useEffect(() => { if (action) confirm.current?.focus(); else if (trigger.current) { trigger.current.focus(); trigger.current = null; } }, [action]);
  function close() { if (!busy.current) { setAction(null); setAssessment(null); setConfirmed(false); setMessage(""); setRoleId(""); setCandidateId(""); setResult(""); } }
  async function submit() {
    if (!action || busy.current || disabled || blocked || ((action === "alocar" || action === "realocar") && !selected) || (action === "substituir" && (!current || !candidates.some((candidate) => String(candidate.id) === candidateId))) || (action === "resultado" && !result) || (assessment && !confirmed) || ((action === "retirar" || action === "substituir") && !canWithdraw) || (action === "resultado" && !canResult)) return;
    if (onBusy?.(true) === false) return;
    busy.current = true; setSaving(true); setMessage("");
    try {
      const response = await siaFetch(buildWorkActionPath(trabalhoId, action), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(buildWorkActionBody(action, action === "substituir" ? currentRoleId : selected?.id, !!assessment, Number(candidateId), result || undefined)) });
      const data: unknown = await response.json();
      if (!response.ok) {
        if (response.status === 403) { setMessage("Você não tem permissão para alterar este trabalho."); return; }
        if (response.status === 400) {
          try { setAssessment(parseEligibilityError(data)); setConfirmed(false); return; } catch { /* Erro simples de domínio. */ }
          const errors = data && typeof data === "object" ? (data as Record<string, unknown>).non_field_errors : null;
          if (Array.isArray(errors) && errors.every((item) => typeof item === "string")) { setMessage(errors.join(" ")); return; }
        }
        setMessage("Não foi possível concluir a operação."); return;
      }
      if (action === "substituir") parseWorkSubstitution(data);
      setAction(null); setAssessment(null); setConfirmed(false); setRoleId(""); setCandidateId(""); setResult(""); setMessage("Operação concluída.");
    } catch { setMessage("Não foi possível contatar o servidor."); }
    finally { refresh?.(); busy.current = false; onBusy?.(false); setSaving(false); }
  }
  return <div className="mt-2 space-y-2">
    {(currentRoleId === undefined ? [["alocar", "Alocar"], ...(canWithdraw ? [["retirar", "Retirar"]] : [])] : [["realocar", "Realocar"], ["desalocar", "Desalocar"], ...(canResult ? [["resultado", "Registrar resultado"]] : []), ...(canWithdraw ? [["substituir", "Substituir"], ["retirar", "Retirar"]] : [])]).map(([kind, label]) => <button key={kind} type="button" disabled={disabled || saving || action !== null} className="min-h-11 mr-2 rounded-lg border border-sia-linha px-3 py-2 text-sm font-semibold disabled:text-sia-desativado" onClick={(event) => { trigger.current = event.currentTarget; setAction(kind as WorkAction); setMessage(""); }}>{label}</button>)}
    {action && <div role="dialog" aria-label={`Confirmar ${action}`} className="space-y-3 rounded-lg border border-sia-atencao bg-sia-atencao-fundo p-4 text-sm" onKeyDown={(event) => { if (event.key === "Escape") { event.preventDefault(); close(); } }}>
      {(action === "alocar" || action === "realocar") && <label>Função <select className="min-h-11 rounded-lg border border-sia-linha bg-sia-branco px-3" value={roleId} disabled={saving || !!assessment} onChange={(event) => setRoleId(event.target.value)}><option value="">Selecione</option>{roles.filter((role) => role.id !== currentRoleId).map((role) => { const occupied = role.trabalhos.filter((work) => work.status === "alocado").length; return <option key={role.id} value={role.id}>{role.team} — {role.nome} (ocupação: {occupied} / vagas estruturais: {role.quantidade_estrutural ?? "não definidas"})</option>; })}</select></label>}
      {action === "realocar" && <p>De {current ? `${current.team} — ${current.nome}` : "função atual"} para {selected ? `${selected.team} — ${selected.nome}` : "a função selecionada"}.</p>}
      {action === "desalocar" && <p>O trabalho permanecerá existente e voltará a aguardando alocação. Esta operação não é a retirada definitiva do trabalhador.</p>}
      {action === "retirar" && <p>A retirada é definitiva e diferente de Desalocar.</p>}
      {action === "resultado" && <><p>O resultado é final e não pode ser reaberto. Somente Trabalhou conta como experiência histórica.</p><label>Resultado <select className="min-h-11 rounded-lg border border-sia-linha bg-sia-branco px-3" value={result} disabled={saving} onChange={(event) => setResult(event.target.value as "" | "trabalhou" | "faltou")}><option value="">Selecione</option><option value="trabalhou">Trabalhou</option><option value="faltou">Faltou</option></select></label></>}
      {action === "substituir" && <><label>Substituto <select className="min-h-11 rounded-lg border border-sia-linha bg-sia-branco px-3" value={candidateId} disabled={saving || !!assessment} onChange={(event) => setCandidateId(event.target.value)}><option value="">Selecione</option>{candidates.map((candidate) => <option key={candidate.id} value={candidate.id}>{candidate.name}</option>)}</select></label><p>De {personName ?? "pessoa atual"} para {candidates.find((candidate) => String(candidate.id) === candidateId)?.name ?? "pessoa selecionada"}, na função {current ? `${current.team} — ${current.nome}` : "atual"}.</p><p>São exibidos os trabalhos aguardando alocação na página atual de convites.</p></>}
      {finalizado && ["retirar", "substituir", "resultado"].includes(action) && <p>Correção controlada com registro de auditoria.</p>}
      {assessment && <div role="alert"><strong>{blocked ? "Bloqueios" : "Avisos"}</strong>{assessment.motivos.some((reason) => reason.codigo === "QUANTIDADE_ESTRUTURAL_EXCEDIDA") && <p>A função está sem vagas e nada foi alterado.</p>}<ul>{assessment.motivos.map((reason, index) => <li key={index}>{reason.mensagem}</li>)}</ul>{!blocked && <label><input className="min-h-11 min-w-11 accent-sia-acao" type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} /> Confirmo os avisos</label>}</div>}
      {message && <p role="alert">{message}</p>}
      {!blocked && <button className="min-h-11 rounded-lg bg-sia-acao px-4 py-2 font-semibold text-sia-branco disabled:text-sia-desativado" ref={confirm} type="button" disabled={disabled || saving || (!!assessment && !confirmed)} onClick={() => void submit()}>Confirmar</button>}
      <button className="min-h-11 rounded-lg border border-sia-linha bg-sia-branco px-4 py-2 font-semibold text-sia-tinta disabled:text-sia-desativado" type="button" disabled={saving} onClick={close}>Cancelar</button>
    </div>}
    {!action && message && <p role="status">{message}</p>}
  </div>;
}
