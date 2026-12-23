"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { siaFetch } from "../../lib/sia-api";
import { readApiError } from "../../lib/form-api-error";
import { Card } from "../ui/Card";
import { Button } from "../ui/Button";
import { COLOR_GROUP_EDITABLE_STATUSES, COLOR_GROUP_TYPES, countColorGroups, parseColorGroupParticipants, parseColorGroups, type ColorGroup, type ColorGroupParticipant } from "../../lib/encounter-color-groups/encounter-color-groups-contract";

const inputClass = "min-h-11 rounded-lg border border-sia-linha bg-sia-branco px-3 py-2 disabled:text-sia-desativado";

export function EncounterColorGroupsSection({ encontroId, gerenciar, context, onCountsChange }: { encontroId: number; gerenciar: boolean; context: { tipo: string; lifecycle: string } | null; onCountsChange?: (counts: { grupos: number; emGrupos: number; semGrupo: number }) => void }) {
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
      const nextCounts = countColorGroups(nextGroups, nextPeople);
      onCountsChange?.({ grupos: nextGroups.length, emGrupos: nextCounts.groups.reduce((total, group) => total + group.count, 0), semGrupo: nextCounts.unassigned });
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Não foi possível carregar os grupos."); }
    finally { setLoading(false); }
  }, [encontroId, onCountsChange]);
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
  const peopleList = (items: ColorGroupParticipant[]) => <ul className="space-y-3">{items.map((person) => <li key={person.pessoa_id} className="min-w-0 space-y-1"><label className="block break-words font-semibold" htmlFor={`color-person-${person.pessoa_id}`}>{person.nome}</label><select className={`${inputClass} w-full min-w-0`} id={`color-person-${person.pessoa_id}`} disabled={!canEdit || busy} value={person.grupo_id ?? ""} onChange={(event) => void action("/grupos-cores/atribuir/", "POST", { encontro_id: encontroId, pessoa_id: person.pessoa_id, grupo_id: event.target.value ? Number(event.target.value) : null })}><option value="">Sem grupo</option>{groups.map((group) => <option key={group.id} value={group.id}>{group.nome}</option>)}</select></li>)}</ul>;
  return <section aria-labelledby="color-groups-title" className="min-w-0 space-y-4">
    <h2 ref={titleRef} tabIndex={-1} id="color-groups-title" className="text-xl font-bold">Grupos por cores</h2>
    {!supported ? <p role="status">Grupos por cores não se aplicam a este tipo de Encontro.</p> : <>
      {!context ? <p role="status">Contexto do Encontro carregando ou indisponível; consulta disponível.</p> : !gerenciar ? <p>Consulta disponível; você não possui permissão para alterar os grupos.</p> : !canEdit ? <p>Alterações indisponíveis no status atual do Encontro.</p> : null}
      {error && <p role="alert" className="text-sia-vermelho-texto">{error}</p>}
      {loading && <p role="status">{loaded ? "Atualizando grupos..." : "Carregando grupos..."}</p>}
      {loaded && <>
        {canEdit && <form className="flex min-w-0 flex-wrap items-end gap-2" onSubmit={(event) => { event.preventDefault(); if (editing === null) void action("/grupos-cores/", "POST", { encontro_id: encontroId, nome: name, cor: color }); else void action(`/grupos-cores/${editing}/`, "PATCH", { nome: name, cor: color }); }}>
          <label className="min-w-0 max-w-full">Nome do grupo<input className={`${inputClass} block max-w-full`} value={name} maxLength={40} required disabled={busy} onChange={(event) => setName(event.target.value)} /></label>
          <label className="min-w-0 max-w-full">Cor do grupo<input className={`${inputClass} block max-w-full`} value={color} pattern="#[0-9A-F]{6}" required disabled={busy} onChange={(event) => setColor(event.target.value)} /></label>
          <Button disabled={busy} type="submit">{editing === null ? "Criar grupo" : "Salvar grupo"}</Button>
          {editing !== null && <Button variante="secundario" disabled={busy} type="button" onClick={() => { setEditing(null); setName(""); setColor("#000000"); }}>Cancelar edição</Button>}
        </form>}
        {groups.length === 0 && <p role="status">Nenhum grupo por cores cadastrado.</p>}
        <div className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {counts.groups.map((group) => <Card key={group.id} className="min-w-0 space-y-3 p-4">
            <div className="flex min-w-0 items-center gap-2"><span aria-hidden="true" className="inline-block h-5 w-5 shrink-0 rounded border-2 border-sia-tinta" style={{ backgroundColor: group.cor }} /><strong className="min-w-0 break-words">{group.nome}</strong></div>
            <p className="text-sm text-sia-texto-sec">{group.count} encontrista(s)</p>
            {canEdit && <div className="flex flex-wrap gap-2"><Button className="min-w-0 max-w-full break-all" variante="secundario" disabled={busy} onClick={() => { setEditing(group.id); setName(group.nome); setColor(group.cor); }}>Editar {group.nome}</Button><Button className="min-w-0 max-w-full break-all" variante="solicitar-destrutivo" disabled={busy} onClick={() => void action(`/grupos-cores/${group.id}/`, "DELETE", {}, true)}>Remover {group.nome}</Button></div>}
            {peopleList(participants.filter((person) => person.grupo_id === group.id))}
          </Card>)}
          <Card className="min-w-0 space-y-3 p-4"><h3 className="font-bold">Sem grupo</h3><p>Sem grupo: {counts.unassigned}</p>{peopleList(participants.filter((person) => person.grupo_id === null))}</Card>
        </div>
        {participants.length === 0 && <p role="status">Nenhum encontrista elegível.</p>}
      </>}
    </>}
  </section>;
}
