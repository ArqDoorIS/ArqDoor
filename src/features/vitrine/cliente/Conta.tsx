/**
 * Conta em folha que sobe de baixo, começando pelo celular, portada de
 * arqdoor-mobile/src/features/cardapio-checkout/Conta.tsx (171a6fb). O servidor diz se o
 * celular já tem conta (login com a senha) ou não (cadastro: nome, CPF e e-mail; depois a senha).
 *
 * Fica de fora até existir no servidor (decisão do Rafael): o código por SMS (não há serviço de
 * SMS) e a senha de aprovação de 6 números (não há onde guardar nem onde pedir). Sem eles, o
 * passo 2 do cadastro tem só a senha para entrar.
 */
import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { apiRequest } from "@/lib/queryClient";
import { validateCpf } from "@/lib/utils";
import { identificarCelular } from "@/features/vitrine/api";
import { Folha } from "./Folha";
import { Botao, Campo, Erro, K, T, Toque, Troca, useTremida } from "./pecas";

export type TelaDaConta = "celular" | "login" | "dados" | "senhas";

const TITULOS: Record<TelaDaConta, string> = {
  celular: "Entre ou crie sua conta",
  login: "Que bom te ver de novo",
  dados: "Seus dados",
  senhas: "Sua senha",
};
const ORDEM: TelaDaConta[] = ["celular", "login", "dados", "senhas"];

export function mascaraCelular(v: string): string {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}
export function mascaraCpf(v: string): string {
  const d = v.replace(/\D/g, "").slice(0, 11);
  return d.replace(/^(\d{3})(\d)/, "$1.$2").replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3").replace(/\.(\d{3})(\d)/, ".$1-$2");
}
/** força da senha para entrar: 0 a 4 */
export function forcaDaSenha(s: string): number {
  let f = 0;
  if (s.length >= 8) f++;
  if (/[a-z]/.test(s) && /[A-Z]/.test(s)) f++;
  if (/\d/.test(s)) f++;
  if (/[^A-Za-z0-9]/.test(s) || s.length >= 12) f++;
  return s.length === 0 ? 0 : Math.max(1, f);
}

function Mostrar({ visivel, aoTocar }: { visivel: boolean; aoTocar: () => void }) {
  return (
    <Toque onPress={aoTocar} vibra={false} rotulo={visivel ? "Esconder senha" : "Mostrar senha"} style={{ height: 40, padding: "0 12px", alignItems: "center", justifyContent: "center" }}>
      <T peso="medium" style={{ fontSize: 14, color: K.tinta }}>{visivel ? "Esconder" : "Mostrar"}</T>
    </Toque>
  );
}

function PassosDoCadastro({ n }: { n: 1 | 2 }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ display: "flex", gap: 6 }}>
        <div style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: K.acao }} />
        <div style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: n === 2 ? K.acao : K.linha3 }} />
      </div>
      <T style={{ fontSize: 13, color: K.sub }}>Criar conta · {n} de 2</T>
    </div>
  );
}

export function FolhaDaConta({ aberta, inicio = "celular", aoFechar, aoEntrar }: {
  aberta: boolean; inicio?: TelaDaConta; aoFechar: () => void;
  /** login feito ou conta criada (o primeiro nome, para o aviso verde do pagamento) */
  aoEntrar: (como: "login" | "cadastro", primeiroNome: string | null) => void;
}) {
  const { login } = useAuth();
  const [tela, setTela] = useState<TelaDaConta>(inicio);
  const [dir, setDir] = useState<1 | -1>(1);
  const [cel, setCel] = useState("");
  const [nomeDaConta, setNomeDaConta] = useState<string | null>(null);
  const [senha, setSenha] = useState("");
  const [verSenha, setVerSenha] = useState(false);
  const [nome, setNome] = useState("");
  const [cpf, setCpf] = useState("");
  const [email, setEmail] = useState("");
  const [senhaNova, setSenhaNova] = useState("");
  const [senhaDeNovo, setSenhaDeNovo] = useState("");
  const [verNova, setVerNova] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const tCel = useTremida();
  const tSenha = useTremida();

  useEffect(() => { if (aberta) { setTela(inicio); setErro(null); } }, [aberta]); // eslint-disable-line react-hooks/exhaustive-deps

  const ir = (t: TelaDaConta) => { setErro(null); setDir(ORDEM.indexOf(t) >= ORDEM.indexOf(tela) ? 1 : -1); setTela(t); };

  const continuarCelular = async () => {
    if (cel.replace(/\D/g, "").length < 11) { setErro("Digite o celular com DDD."); tCel.tremer(); return; }
    setOcupado(true);
    try {
      const r = await identificarCelular(cel.replace(/\D/g, ""));
      setNomeDaConta(r.nome);
      ir(r.tem_conta ? "login" : "dados");
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não deu certo agora. Tente de novo.");
    } finally { setOcupado(false); }
  };
  const entrar = async () => {
    if (senha.length < 4) { setErro("Digite sua senha."); tSenha.tremer(); return; }
    setOcupado(true);
    try {
      const ok = await login({ celular: cel.replace(/\D/g, ""), password: senha, silencioso: true });
      if (ok) aoEntrar("login", nomeDaConta);
      else { setErro("Senha incorreta. Tente de novo."); tSenha.tremer(); }
    } finally { setOcupado(false); }
  };
  const forca = forcaDaSenha(senhaNova);
  const criar = async () => {
    if (senhaNova.length < 8) { setErro("A senha para entrar precisa de 8 caracteres ou mais."); return; }
    if (senhaDeNovo !== senhaNova) { setErro("As duas senhas não são iguais. Digite de novo."); return; }
    setOcupado(true);
    setErro(null);
    try {
      const res = await apiRequest("POST", "/users", {
        name: nome.trim(), email: email.trim().toLowerCase(), cpf: cpf.replace(/\D/g, ""), phone: cel.replace(/\D/g, ""),
        gender: "Prefiro não dizer", type: "contratante", password: senhaNova, confirmPassword: senhaNova,
      });
      const body = await res.json().catch(() => null);
      if (res.status === 409) {
        // o servidor diz qual campo já tem conta; a mensagem geral dele ("Erro ao validar usuario") não ajuda
        const campo = body?.error?.details?.[0]?.field;
        const msg = campo === "cpf" ? "Este CPF já tem conta na Arqdoor. Entre com o celular dessa conta ou confira o CPF."
          : campo === "email" ? "Este e-mail já tem conta na Arqdoor. Use outro e-mail ou entre com essa conta."
          : campo === "phone" ? "Este celular já tem conta na Arqdoor. Volte e entre com a senha."
          : body?.error?.details?.[0]?.message || "E-mail ou CPF já cadastrado. Entre com a sua conta.";
        ir(campo === "phone" ? "celular" : "dados"); setErro(msg); return;
      }
      if (!res.ok || body?.success === false) { setErro(body?.error?.details?.[0]?.message || body?.message || "Revise os dados e tente de novo."); return; }
      const ok = await login({ email: email.trim().toLowerCase(), password: senhaNova, silencioso: true });
      if (ok) aoEntrar("cadastro", nome.trim().split(/\s+/)[0] || null);
      else setErro("A conta foi criada, mas não deu para entrar. Tente entrar com o celular.");
    } finally { setOcupado(false); }
  };

  const voltar = tela === "celular" ? undefined : tela === "senhas" ? () => ir("dados") : () => ir("celular");

  let conteudo = null;
  if (tela === "celular") {
    conteudo = (
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <T as="p" style={{ fontSize: 15, lineHeight: "22px", color: K.sub }}>Comece pelo celular. Se você já tem conta, a gente encontra.</T>
        <div key={tCel.chave} className={tCel.classe}>
          <Campo testID="conta-celular" rotulo="Celular" placeholder="(11) 90000-0000" value={cel} onChange={(e) => { setErro(null); setCel(mascaraCelular(e.target.value)); }} inputMode="tel" autoComplete="tel" erro={!!erro} aoEnviar={() => void continuarCelular()} />
        </div>
        <Erro texto={erro} />
        <Botao testID="conta-continuar" texto="Continuar" onPress={() => void continuarCelular()} desligado={ocupado} />
      </div>
    );
  } else if (tela === "login") {
    conteudo = (
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: 12, borderRadius: 12, backgroundColor: K.fundo }}>
          <span style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: K.tinta, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}><T peso="medium" style={{ fontSize: 16, color: "#fff" }}>{(nomeDaConta || "?").slice(0, 1).toUpperCase()}</T></span>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <T peso="medium" style={{ fontSize: 15, color: K.tinta }}>{nomeDaConta || "Sua conta"}</T>
            <T style={{ fontSize: 14, color: K.sub }}>{cel}</T>
          </div>
        </div>
        <div key={tSenha.chave} className={tSenha.classe}>
          <Campo testID="conta-senha" rotulo="Senha" value={senha} onChange={(e) => { setErro(null); setSenha(e.target.value); }} type={verSenha ? "text" : "password"} autoComplete="current-password" erro={!!erro} aoEnviar={() => void entrar()} direita={<Mostrar visivel={verSenha} aoTocar={() => setVerSenha((v) => !v)} />} />
        </div>
        <Erro texto={erro} />
        <Botao testID="conta-entrar" texto="Entrar" onPress={() => void entrar()} desligado={ocupado} />
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <a href="/auth" target="_blank" rel="noreferrer" style={{ fontSize: 14, color: K.sub, textDecoration: "underline" }}>Esqueci a senha</a>
        </div>
      </div>
    );
  } else if (tela === "dados") {
    const continuar = () => {
      if (nome.trim().split(/\s+/).length < 2) { setErro("Digite o nome completo."); return; }
      if (!validateCpf(cpf.replace(/\D/g, ""))) { setErro("Confira o CPF."); return; }
      if (!/^\S+@\S+\.\S+$/.test(email.trim())) { setErro("Confira o e-mail."); return; }
      ir("senhas");
    };
    conteudo = (
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <PassosDoCadastro n={1} />
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: K.verde, display: "flex", alignItems: "center", justifyContent: "center" }}><Check size={11} color="#fff" strokeWidth={3} /></span>
          <T style={{ fontSize: 14, color: K.verdeTexto }}>Celular {cel}</T>
        </div>
        <Campo rotulo="Nome completo" testID="conta-nome" value={nome} onChange={(e) => { setErro(null); setNome(e.target.value); }} autoComplete="name" />
        <Campo rotulo="CPF" testID="conta-cpf" value={cpf} onChange={(e) => { setErro(null); setCpf(mascaraCpf(e.target.value)); }} inputMode="numeric" />
        <Campo rotulo="E-mail" testID="conta-email" value={email} onChange={(e) => { setErro(null); setEmail(e.target.value); }} type="email" autoCapitalize="none" autoComplete="email" />
        <Erro texto={erro} />
        <Botao testID="conta-dados-continuar" texto="Continuar" onPress={continuar} />
      </div>
    );
  } else {
    const corForca = forca >= 3 ? K.verde : forca === 2 ? K.ambarBorda : "#b3261e";
    conteudo = (
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        <PassosDoCadastro n={2} />
        <Campo testID="conta-senha-nova" rotulo="Senha para entrar" value={senhaNova} onChange={(e) => { setErro(null); setSenhaNova(e.target.value); }} type={verNova ? "text" : "password"} autoComplete="new-password" aoEnviar={() => void criar()} direita={<Mostrar visivel={verNova} aoTocar={() => setVerNova((v) => !v)} />} />
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: -4 }}>
          <div style={{ flex: 1, display: "flex", gap: 4 }}>
            {[0, 1, 2, 3].map((i) => <div key={i} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i < forca ? corForca : K.linha3 }} />)}
          </div>
          <T peso="medium" style={{ width: 44, textAlign: "right", fontSize: 13, color: forca ? corForca : K.sub }}>{["", "Fraca", "Média", "Boa", "Forte"][forca]}</T>
        </div>
        {/* rodada 6: confirmar a senha de entrar (o "Digite de novo para confirmar" do v8) */}
        <Campo testID="conta-senha-confirma" rotulo="Digite de novo para confirmar" value={senhaDeNovo} onChange={(e) => { setErro(null); setSenhaDeNovo(e.target.value); }} type={verNova ? "text" : "password"} autoComplete="new-password" erro={senhaDeNovo.length >= senhaNova.length && senhaDeNovo.length > 0 && senhaDeNovo !== senhaNova} aoEnviar={() => void criar()} />
        {senhaDeNovo.length > 0 && senhaDeNovo.length >= senhaNova.length && senhaDeNovo !== senhaNova && !erro && (
          <T as="p" data-testid="senhas-diferentes" style={{ fontSize: 13, color: "#b3261e", marginTop: -6 }}>As senhas não são iguais.</T>
        )}
        <Erro texto={erro} />
        <Botao testID="conta-criar" texto="Criar conta" onPress={() => void criar()} desligado={ocupado} />
      </div>
    );
  }

  return (
    <Folha aberta={aberta} aoFechar={aoFechar} titulo={TITULOS[tela]} aoVoltar={voltar} testID="folha-conta">
      <div style={{ padding: "0 20px 8px" }}>
        <Troca key={tela} direcao={dir}>{conteudo}</Troca>
      </div>
    </Folha>
  );
}
