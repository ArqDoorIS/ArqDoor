import { apiRequest } from "@/lib/queryClient";
import type { DCLogic } from "../dc/runtime";
import { comExemplo, painel } from "../ponte";

/**
 * Os arquivos de um documento de verificação, para ver DENTRO do painel (16/12/2026, spec
 * 2026-12-documento-frente-e-verso). O RG/CIN e a CNH vêm em foto (frente e verso) ou num PDF só;
 * o envio antigo tem um arquivo, que pode ser só a frente.
 *
 * Cada lado é baixado com o cookie de admin e vira um endereço local (blob): a rota da API não abre
 * num iframe de outra origem (X-Frame-Options) e o `<img>` direto não diria se a sessão expirou.
 * O que se mostra (foto, PDF ou "só baixar") sai do tipo que o SERVIDOR mandou, que ele confere
 * pelo conteúdo a cada leitura.
 */

export type LadoDoDocumento = "frente" | "verso" | "pdf_unico";
const LADOS: LadoDoDocumento[] = ["frente", "verso", "pdf_unico"];
export const ROTULO_DO_LADO: Record<LadoDoDocumento, string> = { frente: "Frente", verso: "Verso", pdf_unico: "PDF" };

export interface ArquivoDoDocumento {
  lado: LadoDoDocumento;
  /** Rota de admin do arquivo (GET /admin/documents/:id/file?lado=...). */
  rota: string;
}

export interface FormatoDoDocumento {
  arquivos: ArquivoDoDocumento[];
  modo: "foto" | "pdf" | null;
  /** Envio antigo em foto: só a frente. O painel mostra o selo "Só frente". */
  soFrente: boolean;
  envioAntigo: boolean;
  /** "RG / CIN" ou "CNH"; vazio nos outros documentos. */
  qualDocumento: string;
}

/** Lê o que a API manda em GET /admin/documents. API sem os campos novos: o file_url é o arquivo único. */
export function formatoDoDocumento(d: any): FormatoDoDocumento {
  const lista = Array.isArray(d?.arquivos)
    ? d.arquivos.filter((a: any) => a && typeof a.url === "string" && LADOS.includes(a.lado)).map((a: any) => ({ lado: a.lado as LadoDoDocumento, rota: a.url }))
    : [];
  const arquivos = lista.length ? lista : d?.file_url ? [{ lado: "frente" as LadoDoDocumento, rota: String(d.file_url) }] : [];
  const modo = d?.modo === "foto" || d?.modo === "pdf" ? d.modo : null;
  const qual = d?.tipo_de_identidade === "rg_cin" ? "RG / CIN" : d?.tipo_de_identidade === "cnh" ? "CNH" : "";
  return { arquivos, modo, soFrente: !!d?.so_frente, envioAntigo: !!d?.envio_antigo, qualDocumento: qual };
}

export interface ArquivoBaixado {
  carregando: boolean;
  /** Endereço local (blob:) para o `<img>` ou o `<iframe>`. */
  url: string;
  tipo: "imagem" | "pdf" | "outro" | null;
  erro: string;
}

type Entrada = ArquivoBaixado & { ouvintes: Set<DCLogic> };
const baixados = new Map<string, Entrada>();

function avisar(e: Entrada) {
  e.ouvintes.forEach((o) => { if (o.__vivo) o.__redesenhar(); else e.ouvintes.delete(o); });
}

function tipoDoMime(mime: string): ArquivoBaixado["tipo"] {
  if (/^image\//i.test(mime)) return "imagem";
  if (/^application\/pdf/i.test(mime)) return "pdf";
  return "outro";
}

/** Só no `npm run dev` com ?demo: um cartão desenhado, nenhum documento de verdade. */
function exemploDoLado(rota: string): Blob {
  const lado = /lado=verso/.test(rota) ? "VERSO" : /lado=pdf_unico/.test(rota) ? "PDF" : "FRENTE";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="856" height="540" viewBox="0 0 856 540"><rect width="856" height="540" rx="36" fill="#E9E4D4"/><rect x="40" y="40" width="776" height="70" rx="12" fill="#2E6B4F"/><text x="70" y="88" font-family="Arial" font-size="30" font-weight="700" fill="#fff">DOCUMENTO DE EXEMPLO · ${lado}</text><rect x="60" y="150" width="200" height="250" rx="14" fill="#C9C2AE"/><rect x="300" y="170" width="440" height="22" rx="6" fill="#B5AE99"/><rect x="300" y="220" width="360" height="22" rx="6" fill="#B5AE99"/><rect x="300" y="270" width="400" height="22" rx="6" fill="#B5AE99"/><text x="300" y="470" font-family="Arial" font-size="22" fill="#6B6656">Dado fictício, só para ver o desenho</text></svg>`;
  return new Blob([svg], { type: "image/svg+xml" });
}

async function baixar(e: Entrada, rota: string) {
  try {
    let blob: Blob;
    if (comExemplo()) blob = exemploDoLado(rota);
    else {
      const r = await apiRequest("GET", rota);
      if (r.status === 401) { painel.aoExpirar(); throw new Error("Sessão expirada."); }
      if (!r.ok) {
        const j = await r.json().catch(() => null);
        throw new Error((j && j.message) || "Erro " + r.status);
      }
      blob = await r.blob();
    }
    e.url = URL.createObjectURL(blob);
    e.tipo = tipoDoMime(blob.type);
    e.erro = "";
  } catch (err) {
    e.erro = err instanceof Error ? err.message : String(err);
  } finally {
    e.carregando = false;
    avisar(e);
  }
}

/** O arquivo da rota, baixado uma vez enquanto o documento está aberto. Quem chama é redesenhado quando ele chega. */
export function arquivoBaixado(quem: DCLogic | null, rota: string): ArquivoBaixado {
  let e = baixados.get(rota);
  if (!e) {
    e = { carregando: true, url: "", tipo: null, erro: "", ouvintes: new Set() };
    baixados.set(rota, e);
    void baixar(e, rota);
  }
  if (quem) e.ouvintes.add(quem);
  return { carregando: e.carregando, url: e.url, tipo: e.tipo, erro: e.erro };
}

/** Ao fechar o documento: solta os endereços locais (o arquivo some da memória do navegador). */
export function soltarArquivos() {
  baixados.forEach((e) => { if (e.url) URL.revokeObjectURL(e.url); });
  baixados.clear();
}

export interface LadoNaTela {
  lado: LadoDoDocumento;
  rotulo: string;
  url: string;
  carregando: boolean;
  foto: boolean;
  pdf: boolean;
  /** Nem foto nem PDF (arquivo antigo de outro formato): só baixar. */
  soBaixar: boolean;
  erro: string;
  temErro: boolean;
}

/** Os lados do documento prontos para o modelo da tela. */
export function ladosNaTela(quem: DCLogic | null, formato: FormatoDoDocumento): LadoNaTela[] {
  return formato.arquivos.map(({ lado, rota }) => {
    const b = arquivoBaixado(quem, rota);
    const pronto = !b.carregando && !b.erro;
    return {
      lado,
      rotulo: ROTULO_DO_LADO[lado],
      url: b.url,
      carregando: b.carregando,
      foto: pronto && b.tipo === "imagem",
      pdf: pronto && b.tipo === "pdf",
      soBaixar: pronto && b.tipo === "outro",
      erro: b.erro ? "Não abriu: " + b.erro : "",
      temErro: !!b.erro,
    };
  });
}

export interface ZoomDoDocumento {
  /** Lado aberto em tela cheia, ou null. */
  lado: string | null;
  /** Ampliado (2x) ou cabendo na tela. */
  maior: boolean;
  mudar: (z: { lado: string | null; maior: boolean }) => void;
}

/**
 * O modelo do visualizador para o template (Perfil > Habilitação e Pessoas > Verificação usam o
 * mesmo): como foi enviado, o selo "Só frente", os lados (foto, PDF ou baixar) e o zoom da foto.
 */
export function visualizadorDoDocumento(quem: DCLogic | null, d: any, zoom: ZoomDoDocumento) {
  const f = formatoDoDocumento(d);
  const lados = ladosNaTela(quem, f);
  const aberto = lados.find((l) => l.lado === zoom.lado && l.foto);
  const como = f.modo === "foto" ? "Foto, frente e verso" : f.modo === "pdf" ? "Arquivo PDF" : f.envioAntigo ? "Envio antigo, um arquivo" : "";
  return {
    formato: f,
    como: [f.qualDocumento, como].filter(Boolean).join(" · "),
    soFrente: f.soFrente,
    soFrenteTxt: "Enviado antes do verso existir no app. Use Pedir outro para receber a frente e o verso.",
    semArquivo: !lados.length,
    lados: lados.map((l) => ({
      ...l,
      alt: l.rotulo + " do documento",
      ampliar: () => zoom.mudar({ lado: l.lado, maior: false }),
      caixa: "display: flex; flex-direction: column; gap: 8px; min-width: 0; padding: 10px; border-radius: 14px; background: rgba(255,255,255,0.03); box-shadow: inset 0 0 0 1px rgba(255,255,255,0.08)",
    })),
    // frente e verso lado a lado; PDF ou arquivo único ocupa a largura toda
    grade: "display: grid; gap: 12px; grid-template-columns: " + (lados.length > 1 && lados.every((l) => l.lado !== "pdf_unico") ? "repeat(2, minmax(0, 1fr))" : "minmax(0, 1fr)"),
    zoomAberto: !!aberto,
    zoomUrl: aberto ? aberto.url : "",
    zoomRotulo: aberto ? aberto.rotulo : "",
    zoomDica: zoom.maior ? "Clique na foto para caber na tela" : "Clique na foto para aproximar",
    zoomImg: zoom.maior
      ? "display: block; width: 200%; max-width: none; height: auto; cursor: zoom-out; border-radius: 10px"
      : "display: block; max-width: 100%; max-height: calc(100vh - 150px); margin: 0 auto; cursor: zoom-in; border-radius: 10px",
    zoomAlternar: () => zoom.mudar({ lado: zoom.lado, maior: !zoom.maior }),
    zoomFechar: () => zoom.mudar({ lado: null, maior: false }),
  };
}
