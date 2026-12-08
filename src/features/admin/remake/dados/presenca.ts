// @ts-nocheck
/**
 * Presença ao vivo no painel (Rafael, 07/12/2026): quem está no app ou no site agora e quem saiu há pouco.
 *
 * Duas fontes, juntas, ambas do backend (arqdoor-backend, PR "Presenca ao vivo no painel"):
 *   1. o namespace `/painel` do Socket.IO, só para o dono (cookie de sessão do admin): ao conectar
 *      chega `presenca:lista` (retrato) e depois `presenca:mudou` a cada entrada e saída. Sem polling;
 *   2. `GET /admin/presenca`, o mesmo retrato, só quando o socket não conecta (rede, backend antigo).
 * O "saiu há X min" vem de `visto_em` (users.last_seen_at).
 *
 * Telas que usam: Visão geral (Perfis online), Online e o sinal de Pessoas. O revisor não vê
 * presença (o backend recusa); no `npm run dev` com ?demo, nada conecta.
 */
import { io } from "socket.io-client";
import { API_BASE_URL } from "@/lib/queryClient";
import { api, comExemplo, fmt, painel } from "../ponte";

/** Redesenho do "há X min" enquanto alguma tela está olhando. */
const RELOGIO_MS = 60_000;

const estado = {
  online: new Map(), // user_id -> pessoa (com desde)
  recentes: new Map(), // user_id -> pessoa (com visto_em)
  carregou: false,
  conectado: false,
  erro: null as string | null,
};
const ouvintes = new Set<any>();
let socket = null;
let relogio = null;
let pedindoPeloRest = false;

const idDe = (p) => Number(p?.user_id ?? p?.id);

function avisar() {
  ouvintes.forEach((o) => { if (o.__vivo) o.__redesenhar(); else ouvintes.delete(o); });
  if (!ouvintes.size && relogio) { clearInterval(relogio); relogio = null; }
}

/** Troca tudo pelo retrato do servidor (ao conectar, ao reconectar ou pela rota). */
export function aplicarRetrato(r) {
  estado.online = new Map();
  estado.recentes = new Map();
  for (const p of r?.online ?? []) { const id = idDe(p); if (id > 0) estado.online.set(id, { ...p, user_id: id, online: true }); }
  for (const p of r?.recentes ?? []) { const id = idDe(p); if (id > 0 && !estado.online.has(id)) estado.recentes.set(id, { ...p, user_id: id, online: false }); }
  estado.carregou = true;
  estado.erro = null;
}

/** Uma entrada ou saída. */
export function aplicarMudanca(d) {
  const id = idDe(d);
  if (!(id > 0)) return;
  if (d.online) {
    estado.recentes.delete(id);
    estado.online.set(id, { ...d, user_id: id, online: true });
  } else {
    estado.online.delete(id);
    estado.recentes.set(id, { ...d, user_id: id, online: false });
  }
}

function pelaRota() {
  if (pedindoPeloRest) return;
  pedindoPeloRest = true;
  api("GET", "/admin/presenca")
    .then((r) => aplicarRetrato(r))
    .catch((e) => { if (!estado.carregou) estado.erro = e instanceof Error ? e.message : String(e); })
    .finally(() => { pedindoPeloRest = false; avisar(); });
}

function ligar() {
  if (socket || comExemplo() || painel.papel !== "owner") return;
  const base = String(API_BASE_URL || "").replace(/\/+$/, "");
  // forceNew: conexão própria, separada do tempo real do site (que usa o cookie do usuário).
  socket = io(base + "/painel", { path: "/socket.io", withCredentials: true, forceNew: true, timeout: 20_000, reconnectionDelayMax: 30_000 });
  socket.on("connect", () => { estado.conectado = true; avisar(); });
  socket.on("disconnect", () => { estado.conectado = false; avisar(); });
  socket.on("connect_error", () => { estado.conectado = false; pelaRota(); });
  socket.on("presenca:lista", (r) => { aplicarRetrato(r); avisar(); });
  socket.on("presenca:mudou", (d) => { aplicarMudanca(d); avisar(); });
}

/** Fecha a conexão e esquece tudo (saída do painel). */
export function desligarPresenca() {
  if (socket) { socket.removeAllListeners(); socket.disconnect(); socket = null; }
  if (relogio) { clearInterval(relogio); relogio = null; }
  ouvintes.clear();
  estado.online = new Map();
  estado.recentes = new Map();
  estado.carregou = false;
  estado.conectado = false;
  estado.erro = null;
}

const porDesde = (a, b) => String(b.desde || "").localeCompare(String(a.desde || ""));
const porVisto = (a, b) => String(b.visto_em || "").localeCompare(String(a.visto_em || ""));

/**
 * Lê a presença e redesenha `quem` a cada mudança. `disponivel` é falso para o revisor e no ?demo.
 * `online` vem do mais recente para o mais antigo; `recentes` (saíram nas últimas 24 h) também.
 */
export function presencaAoVivo(quem) {
  const disponivel = !comExemplo() && painel.papel === "owner";
  if (!disponivel) return { disponivel, carregou: false, conectado: false, erro: null, online: [], recentes: [], estaOnline: () => false };
  if (quem) ouvintes.add(quem);
  ligar();
  if (quem && !relogio) relogio = setInterval(avisar, RELOGIO_MS);
  return {
    disponivel,
    carregou: estado.carregou,
    conectado: estado.conectado,
    erro: estado.erro,
    online: [...estado.online.values()].sort(porDesde),
    recentes: [...estado.recentes.values()].sort(porVisto),
    estaOnline: (id) => estado.online.has(Number(id)),
  };
}

/* ---------------------------------------------------------------- formatos das telas */

export const hora = (v) => {
  if (!v) return "";
  const d = new Date(String(v));
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
};

/** "agora", "14 min", "2 h 5 min". */
export const duracao = (desde, agora = Date.now()) => {
  const t = new Date(String(desde || "")).getTime();
  if (!Number.isFinite(t)) return "";
  const min = Math.max(0, Math.floor((agora - t) / 60000));
  if (min < 1) return "agora";
  if (min < 60) return min + " min";
  const h = Math.floor(min / 60);
  return h + " h" + (min % 60 ? " " + (min % 60) + " min" : "");
};

export const papelDe = (p) => {
  const papel = p.papel === "profissional" ? "Profissional" : "Cliente";
  const cidade = p.cidade ? p.cidade + (p.uf ? ", " + p.uf : "") : "";
  return cidade ? papel + " · " + cidade : papel;
};

export const perfilDe = (p) => (p.papel === "profissional" ? "Perfil.dc.html?id=" : "Cliente.dc.html?id=") + idDe(p);

/** Conta criada nas últimas 24 horas (criado_em vem do backend desde 08/12/2026). */
export const contaNova = (p, agora = Date.now()) => {
  const t = new Date(String(p?.criado_em || "")).getTime();
  return Number.isFinite(t) && agora - t >= 0 && agora - t < 24 * 3600e3;
};

/** Linha comum das telas: nome, sigla, PH, papel, situação e link do perfil. */
export function linhaDaPresenca(p) {
  const nome = p.nome || "Sem nome";
  return {
    id: idDe(p), nome, sigla: fmt.sigla(nome), ph: fmt.ph(idDe(p)), papel: papelDe(p), href: perfilDe(p),
    vivo: !!p.online,
    // conta nova sem acesso gravado ainda: mostra quando criou, não "saiu nunca"
    tela: p.online ? "Conectado" : !p.visto_em && p.criado_em ? "Criou a conta " + fmt.relativo(p.criado_em) : "Saiu " + fmt.relativo(p.visto_em),
    inicio: p.online ? hora(p.desde) : "",
    dur: p.online ? duracao(p.desde) : "",
  };
}
