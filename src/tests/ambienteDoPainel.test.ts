import { describe, expect, it } from "vitest";
import {
  ambienteDoEnvio, ambienteDoServidor, ambienteEscolhido, ehHostLocal, enderecoUnicoDoPainel, escolhaDoEndereco, estaNoPainel,
  explicacaoDoAmbiente, hostDoServidor, modoDeTeste, noAmbiente, servidorDoSite, SERVIDOR_DO_AMBIENTE, tirarEscolhaDoEndereco,
} from "@/lib/ambienteDoPainel";

describe("ambiente do painel", () => {
  it("reconhece o painel pelo host admin. ou pelo caminho /admin", () => {
    expect(estaNoPainel({ hostname: "admin.arqdoor.com", pathname: "/" })).toBe(true);
    expect(estaNoPainel({ hostname: "arqdoor.com", pathname: "/admin" })).toBe(true);
    expect(estaNoPainel({ hostname: "arqdoor.com", pathname: "/administrar" })).toBe(false);
    expect(estaNoPainel({ hostname: "arqdoor.com", pathname: "/" })).toBe(false);
  });

  it("no painel, o servidor é o do ambiente escolhido", () => {
    expect(servidorDoSite("https://api.arqdoor.com", true, "staging")).toBe(SERVIDOR_DO_AMBIENTE.staging);
    expect(servidorDoSite("https://api.staging.arqdoor.com", true, "producao")).toBe(SERVIDOR_DO_AMBIENTE.producao);
  });

  it("sem escolha, ou fora do painel, vale o servidor da compilação", () => {
    expect(servidorDoSite("https://api.arqdoor.com", true, null)).toBe("https://api.arqdoor.com");
    expect(servidorDoSite("https://api.arqdoor.com", false, "staging")).toBe("https://api.arqdoor.com");
  });

  it("sabe de que ambiente é cada servidor", () => {
    expect(ambienteDoServidor("https://api.staging.arqdoor.com")).toBe("staging");
    expect(ambienteDoServidor("https://api.arqdoor.com")).toBe("producao");
  });
});

describe("ambiente de um envio em massa", () => {
  const PROD = "https://arqdoor.com/admin";
  const STAGING = "https://staging.arqdoor.com/admin";
  const LOCAL = "http://localhost:5173/admin";

  it("no caso normal, bate com o domínio do painel", () => {
    expect(ambienteDoEnvio("https://api.arqdoor.com", PROD)).toBe("producao");
    expect(ambienteDoEnvio("https://api.arqdoor.com", "https://admin.arqdoor.com/")).toBe("producao");
    expect(ambienteDoEnvio("https://api.staging.arqdoor.com", STAGING)).toBe("teste");
    expect(ambienteDoEnvio("http://localhost:3000", LOCAL)).toBe("local");
  });

  it("vale o servidor, não a página: é ele que tem as contas", () => {
    // seletor "Staging" no painel de produção
    expect(ambienteDoEnvio(SERVIDOR_DO_AMBIENTE.staging, "https://admin.arqdoor.com/")).toBe("teste");
    // seletor "Produção" no painel do staging
    expect(ambienteDoEnvio(SERVIDOR_DO_AMBIENTE.producao, STAGING)).toBe("producao");
    // localhost sem VITE_API_URL cai em api.arqdoor.com: manda para gente de verdade
    expect(ambienteDoEnvio("https://api.arqdoor.com", LOCAL)).toBe("producao");
  });

  it("servidor relativo é o próprio site; endereço ilegível ou desconhecido conta como produção", () => {
    expect(ambienteDoEnvio("", LOCAL)).toBe("local");
    expect(ambienteDoEnvio("/api", STAGING)).toBe("teste");
    expect(ambienteDoEnvio("/api", PROD)).toBe("producao");
    expect(ambienteDoEnvio("https://api.test", PROD)).toBe("producao");
    expect(ambienteDoEnvio("http://[", "nao e endereco")).toBe("producao");
  });

  it("reconhece os hosts locais", () => {
    for (const h of ["localhost", "127.0.0.1", "0.0.0.0", "[::1]", "192.168.0.12", "10.0.2.2", "172.20.1.5", "app.localhost", "mac.local"]) expect(ehHostLocal(h)).toBe(true);
    for (const h of ["arqdoor.com", "api.staging.arqdoor.com", "172.32.0.1", "localhost.arqdoor.com"]) expect(ehHostLocal(h)).toBe(false);
  });

  it("o texto da confirmação diz o ambiente e o servidor", () => {
    expect(explicacaoDoAmbiente("https://api.arqdoor.com", PROD)).toBe("Chega em pessoas reais. Servidor api.arqdoor.com.");
    expect(explicacaoDoAmbiente("https://api.staging.arqdoor.com", STAGING)).toBe("Ambiente de teste (staging): só as contas do staging recebem. Servidor api.staging.arqdoor.com.");
    expect(explicacaoDoAmbiente("http://localhost:3000", LOCAL)).toBe("Servidor no seu computador: só as contas do banco local recebem. Servidor localhost:3000.");
    expect(explicacaoDoAmbiente("https://api.arqdoor.com", LOCAL)).toBe("O painel está no seu computador, mas fala com o servidor de produção. Chega em pessoas reais. Servidor api.arqdoor.com.");
    expect(hostDoServidor("/api", STAGING)).toBe("staging.arqdoor.com");
  });

  it("o botão final termina com o ambiente", () => {
    expect(noAmbiente("https://api.arqdoor.com", PROD)).toBe("em PRODUÇÃO");
    expect(noAmbiente("https://api.staging.arqdoor.com", STAGING)).toBe("em TESTE");
    expect(noAmbiente("http://127.0.0.1:3000", LOCAL)).toBe("em LOCAL");
  });
});

/* ---------- um endereço só para o painel (spec 2026-12-painel-um-endereco, 15/12/2026) ---------- */
describe("um endereço só para o painel", () => {
  const em = (hostname: string, pathname = "/admin", search = "", hash = "") => ({ hostname, pathname, search, hash });

  it("staging.arqdoor.com/admin vai para admin.arqdoor.com já no Staging", () => {
    expect(enderecoUnicoDoPainel(em("staging.arqdoor.com"))).toBe("https://admin.arqdoor.com/?ambiente=staging");
  });

  it("arqdoor.com/admin e www.arqdoor.com/admin vão para admin.arqdoor.com na Produção", () => {
    expect(enderecoUnicoDoPainel(em("arqdoor.com"))).toBe("https://admin.arqdoor.com/?ambiente=producao");
    expect(enderecoUnicoDoPainel(em("www.arqdoor.com"))).toBe("https://admin.arqdoor.com/?ambiente=producao");
  });

  it("leva junto o resto do endereço (tela, painel antigo, aba)", () => {
    expect(enderecoUnicoDoPainel(em("staging.arqdoor.com", "/admin", "?tela=perfil&id=9", "#aba=repasses")))
      .toBe("https://admin.arqdoor.com/?tela=perfil&id=9&ambiente=staging#aba=repasses");
    expect(enderecoUnicoDoPainel(em("arqdoor.com", "/admin", "?painel=antigo"))).toBe("https://admin.arqdoor.com/?painel=antigo&ambiente=producao");
  });

  it("fica onde está: no próprio admin, fora do /admin, no computador de quem desenvolve e em outro domínio", () => {
    expect(enderecoUnicoDoPainel(em("admin.arqdoor.com", "/"))).toBeNull();
    expect(enderecoUnicoDoPainel(em("staging.arqdoor.com", "/"))).toBeNull();
    expect(enderecoUnicoDoPainel(em("arqdoor.com", "/administrar"))).toBeNull();
    expect(enderecoUnicoDoPainel(em("localhost"))).toBeNull();
    expect(enderecoUnicoDoPainel(em("arqdoor.com.evil.example"))).toBeNull();
    expect(enderecoUnicoDoPainel(em("naoarqdoor.com"))).toBeNull();
  });

  it("lê só staging ou producao no ?ambiente=", () => {
    expect(escolhaDoEndereco("?ambiente=staging")).toBe("staging");
    expect(escolhaDoEndereco("?tela=x&ambiente=producao")).toBe("producao");
    expect(escolhaDoEndereco("?ambiente=outro")).toBeNull();
    expect(escolhaDoEndereco("")).toBeNull();
  });

  it("no painel, o ?ambiente= vira a escolha guardada e tira o token anti-CSRF do outro servidor", () => {
    localStorage.setItem("painel_ambiente", "producao");
    sessionStorage.setItem("csrf_token", "do-outro");
    expect(ambienteEscolhido(true, "staging")).toBe("staging");
    expect(localStorage.getItem("painel_ambiente")).toBe("staging");
    expect(sessionStorage.getItem("csrf_token")).toBeNull();
    // a mesma escolha de novo não apaga o token novo
    sessionStorage.setItem("csrf_token", "do-staging");
    expect(ambienteEscolhido(true, "staging")).toBe("staging");
    expect(sessionStorage.getItem("csrf_token")).toBe("do-staging");
    // sem ?ambiente=, vale a guardada
    expect(ambienteEscolhido(true, null)).toBe("staging");
    localStorage.clear();
    sessionStorage.clear();
  });

  it("depois de guardar, o ?ambiente= sai do endereço e o resto fica", () => {
    window.history.replaceState(null, "", "/admin?tela=perfil&ambiente=staging#aba=repasses");
    tirarEscolhaDoEndereco();
    expect(window.location.pathname + window.location.search + window.location.hash).toBe("/admin?tela=perfil#aba=repasses");
    window.history.replaceState(null, "", "/admin?ambiente=producao");
    tirarEscolhaDoEndereco();
    expect(window.location.search).toBe("");
    window.history.replaceState(null, "", "/");
  });
});

describe("atalho de teste do staging (staging.arqdoor.com/admin?testar=1)", () => {
  const em = (hostname: string, search = "", pathname = "/admin") => ({ hostname, pathname, search, hash: "" });
  const limpar = () => { sessionStorage.clear(); localStorage.clear(); };

  it("com ?testar=1, o painel do staging fica no staging", () => {
    limpar();
    expect(enderecoUnicoDoPainel(em("staging.arqdoor.com", "?testar=1"))).toBeNull();
    expect(sessionStorage.getItem("painel_testar")).toBe("1");
    limpar();
  });

  it("depois de ligado, vale na aba sem o ?testar=1 (navegar e recarregar)", () => {
    limpar();
    expect(modoDeTeste(em("staging.arqdoor.com", "?testar=1"))).toBe(true);
    expect(modoDeTeste(em("staging.arqdoor.com", "?tela=financeiro"))).toBe(true);
    expect(enderecoUnicoDoPainel(em("staging.arqdoor.com", "?tela=financeiro"))).toBeNull();
    limpar();
  });

  it("sem o atalho, o staging continua indo para admin.arqdoor.com", () => {
    limpar();
    expect(modoDeTeste(em("staging.arqdoor.com"))).toBe(false);
    expect(enderecoUnicoDoPainel(em("staging.arqdoor.com", "?testar=0"))).toBe("https://admin.arqdoor.com/?testar=0&ambiente=staging");
    expect(enderecoUnicoDoPainel(em("staging.arqdoor.com", "?testar=sim"))).toBe("https://admin.arqdoor.com/?testar=sim&ambiente=staging");
    limpar();
  });

  it("só no host do staging: em produção o ?testar=1 não muda nada", () => {
    limpar();
    expect(modoDeTeste(em("arqdoor.com", "?testar=1"))).toBe(false);
    expect(modoDeTeste(em("www.arqdoor.com", "?testar=1"))).toBe(false);
    expect(modoDeTeste(em("admin.arqdoor.com", "?testar=1", "/"))).toBe(false);
    expect(modoDeTeste(em("staging.arqdoor.com.evil.example", "?testar=1"))).toBe(false);
    expect(sessionStorage.getItem("painel_testar")).toBeNull();
    expect(enderecoUnicoDoPainel(em("arqdoor.com", "?testar=1"))).toBe("https://admin.arqdoor.com/?testar=1&ambiente=producao");
    // nem a marca guardada vale fora do staging
    sessionStorage.setItem("painel_testar", "1");
    expect(modoDeTeste(em("arqdoor.com"))).toBe(false);
    limpar();
  });

  it("no atalho, o ambiente fica preso em Staging: nem a escolha guardada nem o ?ambiente= levam à produção", () => {
    limpar();
    localStorage.setItem("painel_ambiente", "producao");
    expect(ambienteEscolhido(true, "producao", true)).toBe("staging");
    expect(ambienteEscolhido(true, null, true)).toBe("staging");
    expect(servidorDoSite("https://api.staging.arqdoor.com", true, ambienteEscolhido(true, null, true))).toBe(SERVIDOR_DO_AMBIENTE.staging);
    // a escolha guardada do admin.arqdoor.com não é tocada
    expect(localStorage.getItem("painel_ambiente")).toBe("producao");
    limpar();
  });
});
