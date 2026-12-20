"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { Lock, User } from "lucide-react";
import { useState, type FormEvent } from "react";
import { SiaSimbolo } from "../../components/brand/SiaSimbolo";
import { Button } from "../../components/ui/Button";
import { Field } from "../../components/ui/Field";
import { readApiError } from "../../lib/form-api-error";
import { authMutation } from "../../lib/sia-api";

interface SessionData {
  id: number;
  username: string;
  roles: string[];
  superuser: boolean;
}

function isSessionData(value: unknown): value is SessionData {
  if (!value || typeof value !== "object") return false;
  const session = value as Record<string, unknown>;
  return typeof session.id === "number" &&
    typeof session.username === "string" &&
    Array.isArray(session.roles) &&
    session.roles.every((role) => typeof role === "string") &&
    typeof session.superuser === "boolean";
}

type Aviso = { tipo: "erro" | "conexao"; titulo: string; detalhe?: string };

export default function Login() {
  const [usuario, setUsuario] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [erros, setErros] = useState({ usuario: false, senha: false });
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [carregando, setCarregando] = useState(false);
  const router = useRouter();

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (carregando) return;
    const camposVazios = { usuario: !usuario, senha: !senha };
    setErros(camposVazios);
    setAviso(null);
    if (camposVazios.usuario || camposVazios.senha) {
      document.getElementById(camposVazios.usuario ? "usuario" : "senha")?.focus();
      return;
    }

    setCarregando(true);
    try {
      const resposta = await authMutation("/api/auth/login", {
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: usuario, password: senha }),
      });
      if (resposta.status === 401) {
        setSenha("");
        setAviso({ tipo: "erro", titulo: "Usuário ou senha incorretos.", detalhe: "Confira os dois e tente de novo." });
        return;
      }
      if (resposta.status >= 500 && resposta.status <= 599) {
        setAviso({ tipo: "conexao", titulo: "Não foi possível conectar ao SIA agora.", detalhe: "Tente de novo em alguns minutos." });
        return;
      }
      if (!resposta.ok) {
        setAviso({ tipo: "erro", titulo: await readApiError(resposta, "Usuário ou senha incorretos.") });
        return;
      }
      const dados: unknown = await resposta.json().catch(() => null);
      if (!isSessionData(dados)) {
        setAviso({ tipo: "erro", titulo: "O servidor retornou uma sessão inválida." });
        return;
      }
      router.push("/");
    } catch {
      setAviso({ tipo: "conexao", titulo: "Não foi possível conectar ao SIA agora.", detalhe: "Tente de novo em alguns minutos." });
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="min-h-screen bg-sia-nevoa text-sia-tinta md:flex">
      <aside className="hidden min-h-screen w-1/2 max-w-[640px] flex-col justify-between bg-sia-tinta px-10 py-12 text-sia-branco md:flex lg:px-14">
        <div className="flex items-center gap-3">
          <SiaSimbolo variante="negativo" tamanho={52} />
          <span className="font-titulo text-2xl font-extrabold">SIA</span>
        </div>
        <div className="my-16 max-w-md">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-sia-linha">Movimento Escalada de Brasília</p>
          <h2 className="font-titulo text-3xl font-extrabold leading-tight lg:text-4xl">Sistema Integrado do Alpinista</h2>
          <p className="mt-4 leading-relaxed text-sia-suave">Encontros, alpinistas e o trabalho de cada pasta, num só lugar.</p>
        </div>
        <div>
          <Image src="/brand/sia-login-montanha.svg" width={640} height={300} alt="" unoptimized className="h-auto w-full" />
          <p className="mt-4 text-sm text-sia-linha">Uso restrito aos coordenadores, cada um com a sua conta.</p>
        </div>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col md:min-h-screen md:items-center md:justify-center md:px-6 md:py-12">
        <div className="flex flex-col items-center gap-2 bg-sia-tinta px-6 pb-24 pt-12 text-center text-sia-branco md:hidden">
          <SiaSimbolo variante="negativo" tamanho={60} />
          <span className="font-titulo text-2xl font-extrabold">SIA</span>
          <span className="text-xs font-semibold uppercase tracking-widest text-sia-linha">Sistema Integrado do Alpinista</span>
        </div>
        <form onSubmit={handleLogin} noValidate className="relative mx-4 -mt-16 flex w-auto flex-col gap-5 rounded-sia-card-g border border-sia-linha bg-sia-branco px-6 py-7 shadow-[var(--sia-sombra-flutuante)] md:mx-0 md:mt-0 md:w-full md:max-w-[420px] md:p-10 md:shadow-none">
          {aviso && <div role={aviso.tipo === "conexao" ? "status" : "alert"} className={`rounded-xl p-3 text-sm ${aviso.tipo === "conexao" ? "bg-sia-atencao-fundo text-sia-atencao-texto" : "bg-sia-recusado-fundo text-sia-vermelho-texto"}`}>
            <strong>{aviso.titulo}</strong>{aviso.detalhe && <> {aviso.detalhe}</>}
          </div>}
          <div>
            <h1 className="font-titulo text-2xl font-extrabold md:text-3xl">Entrar no SIA</h1>
            <p className="mt-1 text-sm text-sia-texto-sec">Entre com a sua conta pessoal.</p>
          </div>
          <Field id="usuario" name="username" rotulo="Usuário" placeholder="Seu usuário" autoComplete="username" autoCapitalize="none"
            value={usuario} onChange={(event) => setUsuario(event.target.value)} disabled={carregando}
            erro={erros.usuario ? "Informe o usuário." : undefined}
            className="h-[50px] text-base md:h-12 md:pl-11 md:text-sm"
            icone={<User aria-hidden="true" className="hidden h-5 w-5 text-sia-texto-sec md:block" />} />
          <Field id="senha" name="password" rotulo="Senha" type={mostrarSenha ? "text" : "password"} placeholder="Sua senha" autoComplete="current-password"
            value={senha} onChange={(event) => setSenha(event.target.value)} disabled={carregando}
            erro={erros.senha ? "Informe a senha." : undefined}
            className="h-[50px] pr-24 text-base md:h-12 md:pl-11 md:text-sm"
            icone={<Lock aria-hidden="true" className="hidden h-5 w-5 text-sia-texto-sec md:block" />}
            acao={<button type="button" disabled={carregando} aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"} aria-pressed={mostrarSenha}
              onClick={() => setMostrarSenha(!mostrarSenha)}
              className="min-h-11 rounded-lg px-3 text-sm font-semibold text-sia-acao focus-visible:outline focus-visible:outline-2 focus-visible:outline-sia-acao disabled:text-sia-desativado">{mostrarSenha ? "Ocultar" : "Mostrar"}</button>} />
          <Button type="submit" carregando={carregando} className="h-[50px] w-full font-bold md:h-12">
            {carregando ? "Entrando…" : aviso?.tipo === "conexao" ? "Tentar de novo" : "Entrar"}
          </Button>
          <hr className="border-sia-linha" />
          <div className="text-sm">
            <p className="font-semibold">Esqueceu a senha?</p>
            <p className="mt-1 text-sia-texto-sec">Peça ao Suporte para redefinir a sua senha.</p>
          </div>
        </form>
        <p className="mx-4 mb-7 mt-8 text-center text-sm text-sia-texto-sec md:hidden">Uso restrito aos coordenadores, cada um com a sua conta.</p>
        <p className="mt-6 hidden text-center text-sm text-sia-texto-sec md:block">SIA 2.0 · Movimento Escalada de Brasília</p>
      </main>
    </div>
  );
}
