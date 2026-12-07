/**
 * Carrega, sob demanda, o modelo e a lógica de cada tela do remake (e das telas que ela
 * importa por <dc-import>, como Sidebar, Topbar, MapaBase e Match).
 */
import { carregador, lerModelo, type DCLogic, type Registro } from "./dc/runtime";

const modelos = import.meta.glob("./telas/*.tpl.html", { query: "?raw", import: "default" }) as Record<string, () => Promise<string>>;
const logicas = import.meta.glob("./telas/*.ts") as Record<string, () => Promise<{ default: typeof DCLogic; definicaoDasProps?: Record<string, { default?: unknown }> }>>;

export const registro: Registro = {};
const carregando = new Map<string, Promise<void>>();

async function carregarUma(nome: string): Promise<void> {
  if (registro[nome]) return;
  const m = modelos["./telas/" + nome + ".tpl.html"];
  const l = logicas["./telas/" + nome + ".ts"];
  if (!m || !l) throw new Error("Tela " + nome + " não existe");
  const [html, mod] = await Promise.all([m(), l()]);
  const modelo = lerModelo(html);
  const importadas = new Set<string>();
  const re = /<dc-import\s+name="([A-Za-z]+)"/g;
  let x: RegExpExecArray | null;
  while ((x = re.exec(html))) importadas.add(x[1]);
  // A tela só entra no registro depois das que ela importa (Sidebar, Topbar, MapaBase...).
  // Antes, ela entrava primeiro e, se fosse desenhada nesse meio tempo, a parte importada
  // aparecia como "Tela ... não encontrada" e não se redesenhava sozinha (bug de 07/12/2026).
  await Promise.all(Array.from(importadas).map((n) => carregarTela(n)));
  registro[nome] = { modelo, Classe: mod.default, props: mod.definicaoDasProps ?? {} };
}

export function carregarTela(nome: string): Promise<void> {
  let p = carregando.get(nome);
  if (!p) {
    p = carregarUma(nome);
    carregando.set(nome, p);
    p.catch(() => carregando.delete(nome));
  }
  return p;
}

// O motor pede por aqui uma tela que ainda não chegou, em vez de mostrar erro.
carregador.carregar = carregarTela;
