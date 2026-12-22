"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { siaFetch } from "../../lib/sia-api";
import { readApiError } from "../../lib/form-api-error";
import { COLOR_GROUP_EDITABLE_STATUSES, COLOR_GROUP_TYPES, countColorGroups, parseColorGroupParticipants, parseColorGroups, type ColorGroup, type ColorGroupParticipant } from "../../lib/encounter-color-groups/encounter-color-groups-contract";

const inputClass = "min-h-11 rounded-lg border border-sia-linha bg-sia-branco px-3 py-2 disabled:text-sia-desativado";
const buttonClass = "min-h-11 rounded-lg border border-sia-linha px-3 py-2 font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-sia-acao disabled:text-sia-desativado";

export function EncounterColorGroupsSection({ encontroId, gerenciar, context }: { encontroId: number; gerenciar: boolean; context: { tipo: string; lifecycle: string } | null }) {
  const [groups, setGroups] = useState<ColorGroup[]>([]);
  const [participants, setParticipants] = useState<ColorGroupParticipant[]>([]);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [color, setColor] = useState("#000000");
  const [editing, setEditing] = useState<number | null>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const busyRef = useRef(false);
  const supported = context === null || COLOR_GROUP_TYPES.some((tipo) => tipo === context.tipo);
  const canEdit = !!context && supported && gerenciar && COLOR_GROUP_EDITABLE_STATUSES.some((status) => status === context.lifecycle);
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const [groupResponse, peopleResponse] = await Promise.all([
        siaFetch(`/grupos-cores/?encontro=${encontroId}`),
        siaFetch(`/grupos-cores/encontristas/?encontro=${encontroId}`),
      ]);
      if (!groupResponse.ok) throw new Error(await readApiError(groupResponse, "Não foi possível carregar os grupos."));
      if (!peopleResponse.ok) throw new Error(await readApiError(peopleResponse, "Não foi possível carregar os encontristas."));
      const nextGroups = parseColorGroups(await groupResponse.json());
      const nextPeople = parseColorGroupParticipants(await peopleResponse.json());
      setGroups(nextGroups); setParticipants(nextPeople); setLoaded(true);
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Não foi possível carregar os grupos."); }
    finally { setLoading(false); }
  }, [encontroId]);
  useEffect(() => {
    if (!supported) return;
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load, supported]);
  async function action(path: string, method: string, body: unknown, removed = false) {
    if (busyRef.current) return;
    busyRef.current = true; setBusy(true); setError("");
    try {
      const response = await siaFetch(path, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (!response.ok) throw new Error(await readApiError(response, "Não foi possível concluir a operação."));
      setEditing(null); setName(""); setColor("#000000");
      await load();
      if (removed) titleRef.current?.focus();
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Não foi possível concluir a operação."); }
    finally { busyRef.current = false; setBusy(false); }
  }
  const counts = countColorGroups(groups, participants);
  return <section aria-labelledby="color-groups-title" className="space-y-4 rounded-2xl border border-sia-linha bg-sia-branco p-5">
    <h2 ref={titleRef} tabIndex={-1} id="color-groups-title" className="text-xl font-bold">Grupos por cores</h2>
    {!supported ? <p role="status">Grupos por cores não se aplicam a este tipo de Encontro.</p> : <>
      {!context ? <p role="status">Contexto do Encontro carregando ou indisponível; consulta disponível.</p> : !gerenciar ? <p>Consulta disponível; você não possui permissão para alterar os grupos.</p> : !canEdit ? <p>Alterações indisponíveis no status atual do Encontro.</p> : null}
      {error && <p role="alert" className="text-sia-vermelho-texto">{error}</p>}
      {loading && <p role="status">{loaded ? "Atualizando grupos..." : "Carregando grupos..."}</p>}
      {loaded && <>
        {canEdit && <form className="flex flex-wrap items-end gap-2" onSubmit={(event) => { event.preventDefault(); if (editing === null) void action("/grupos-cores/", "POST", { encontro_id: encontroId, nome: name, cor: color }); else void action(`/grupos-cores/${editing}/`, "PATCH", { nome: name, cor: color }); }}>
          <label>Nome do grupo<input className={`${inputClass} block`} value={name} maxLength={40} required disabled={busy} onChange={(event) => setName(event.target.value)} /></label>
          <label>Cor do grupo<input className={`${inputClass} block`} value={color} pattern="#[0-9A-F]{6}" required disabled={busy} onChange={(event) => setColor(event.target.value)} /></label>
          <button className={buttonClass} disabled={busy} type="submit">{editing === null ? "Criar grupo" : "Salvar grupo"}</button>
          {editing !== null && <button className={buttonClass} disabled={busy} type="button" onClick={() => { setEditing(null); setName(""); setColor("#000000"); }}>Cancelar edição</button>}
        </form>}
        {groups.length === 0 ? <p role="status">Nenhum grupo por cores cadastrado.</p> : <ul className="space-y-2">{counts.groups.map((group) => <li key={group.id} className="flex flex-wrap items-center gap-2">
          <span aria-hidden="true" className="inline-block h-5 w-5 rounded border-2 border-sia-tinta" style={{ backgroundColor: group.cor }} />
          <strong>{group.nome}</strong><span>{group.count} encontrista(s)</span>
          {canEdit && <><button className={buttonClass} type="button" disabled={busy} onClick={() => { setEditing(group.id); setName(group.nome); setColor(group.cor); }}>Editar {group.nome}</button><button className={buttonClass} type="button" disabled={busy} onClick={() => void action(`/grupos-cores/${group.id}/`, "DELETE", {}, true)}>Remover {group.nome}</button></>}
        </li>)}</ul>}
        <p>Sem grupo: {counts.unassigned}</p>
        {participants.length === 0 ? <p role="status">Nenhum encontrista elegível.</p> : <ul className="space-y-2">{participants.map((person) => <li key={person.pessoa_id} className="flex flex-wrap items-center gap-2"><label htmlFor={`color-person-${person.pessoa_id}`}>{person.nome}</label><select className={inputClass} id={`color-person-${person.pessoa_id}`} disabled={!canEdit || busy} value={person.grupo_id ?? ""} onChange={(event) => void action("/grupos-cores/atribuir/", "POST", { encontro_id: encontroId, pessoa_id: person.pessoa_id, grupo_id: event.target.value ? Number(event.target.value) : null })}><option value="">Sem grupo</option>{groups.map((group) => <option key={group.id} value={group.id}>{group.nome}</option>)}</select></li>)}</ul>}
      </>}
    </>}
  </section>;
}
