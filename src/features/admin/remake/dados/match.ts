// @ts-nocheck
/**
 * Eventos de match com dados reais (remake, parte 2).
 *   GET  /admin/algoritmo/listas                 os pedidos que receberam lista
 *   GET  /admin/algoritmo/listas/:demandId       a lista inteira, com as liberações da equipe
 *   GET  /admin/algoritmo/elegiveis              os profissionais (para liberar o pedido)
 *   POST /admin/algoritmo/liberacoes             { demand_id, provider_user_id, motivo }
 *   POST /admin/algoritmo/liberacoes/:id/remover { motivo }
 *   PUT  /admin/algoritmo/pares/:d/:u/compatibilidade, POST .../tirar-selo, POST .../tirar-bonus
 *
 * Decisão do Rafael (07/12/2026): "Recomendar" é a liberação que o backend já faz. A equipe
 * libera o pedido para o profissional; ele passa a ver o pedido e pode mandar proposta. A lista
 * da cliente não muda e ninguém vai para o topo.
 */
import { api, esquecer, fmt, ler } from "../ponte";

const num = (x) => String(Math.round(Number(x) * 10) / 10).replace(".", ",");
const COR = { contrato: "#7EE0B0", proposta: "#7EE0B0", visto: "#F5B84B", sem: "#F5B84B", ninguem: "#F87171" };

function resultado(l) {
  if (l.fecharam) return ["contrato", l.fecharam === 1 ? "Fechou contrato" : l.fecharam + " fecharam contrato"];
  if (l.responderam) return ["proposta", l.responderam === 1 ? "1 profissional respondeu" : l.responderam + " profissionais responderam"];
  if (l.chamados) return ["visto", "A cliente chamou " + l.chamados + ", sem resposta ainda"];
  if (l.sugeridos) return ["sem", "Lista entregue, a cliente ainda não chamou"];
  return ["ninguem", "Ninguém entregue"];
}

export function listasDeMatch(quem) {
  return ler(quem, "/admin/algoritmo/listas?pagina=1", (j) => ({ total: Number(j?.total ?? 0), listas: (j?.listas ?? []) as any[] }));
}
export function listaDoPedido(quem, id) {
  return ler(quem, "/admin/algoritmo/listas/" + id, (j) => j);
}
export function elegiveis(quem) {
  return ler(quem, "/admin/algoritmo/elegiveis", (j) => (j?.profissionais ?? []) as any[]);
}

/**
 * Devolve o que substitui os dados de exemplo na parte "Eventos de match", ou null enquanto carrega.
 * h: { av, sig, tagEstilo, chip, rgba, seg, revisor }
 */
export function matchReal(quem, st, h) {
  const L = listasDeMatch(quem);
  if (L.carregando) return null;
  const listas = L.ok ? L.valor.listas : [];
  const set = (p) => quem.setState(p);
  const mtFil = st.mtFil || "todos";
  const ok = (l) => mtFil === "todos" || (mtFil === "ninguem") === (resultado(l)[0] === "ninguem");
  const ROT = ["Olhados", "Passaram nas regras", "Entregues", "Chamados", "Responderam", "Fecharam"];
  const mtCards = listas.filter(ok).map((l) => {
    const [rk, rt] = resultado(l);
    const cor = COR[rk];
    const ns = [l.candidatos, l.elegiveis, l.sugeridos, l.chamados, l.responderam, l.fecharam].map((n) => (n == null ? "?" : String(n)));
    return {
      id: "#" + l.demand_id, quando: fmt.relativo(l.criada_em), pedido: l.titulo, linha: (l.cliente?.nome || "Cliente") + " · " + (l.status || ""),
      res: rt, resEstilo: h.tagEstilo(cor) + "; font-size: 11.5px; padding: 3px 9px; white-space: normal; line-height: 1.35",
      passos: ns.map((n, i) => ({ n, seta: i ? "→" : "", setaEstilo: i ? "color: #6F6C67; font-size: 11px" : "display: none", estilo: "font-size: 12.5px; font-weight: 700; color: " + (i === 2 ? (Number(n) ? "#E8611A" : "#F87171") : "#D9D5CE"), dica: ROT[i] + ": " + n })),
      ent: (l.primeiros || []).map((p) => ({ sigla: h.sig(p.nome || "?"), avatar: h.av(26) + "; margin-right: -6px; font-size: 10.5px; box-shadow: 0 0 0 2px #17191A", nome: p.nome })),
      entTxt: l.sugeridos ? (l.sugeridos === 1 ? "1 entregue" : l.sugeridos + " entregues") : "ninguém entregue",
      entTxtEstilo: "padding-left: 8px; font-size: 12px; color: " + (l.sugeridos ? "#8F8B85" : "#F87171"),
      borda: "inset 3px 0 0 " + cor,
      abrir: () => set({ mtAberto: "R" + l.demand_id, mtAba: null }),
    };
  });
  const n = listas.length;
  const total = Number(L.valor?.total ?? n);
  const com = listas.filter((l) => l.sugeridos).length;
  const prop = listas.filter((l) => l.responderam || l.fecharam).length;
  // A conta usa só a página que veio (as mais recentes); o rótulo diz quantas (lote 2, E5).
  const pct = (x) => (n ? Math.round((x / n) * 100) : 0) + "%" + (n < total ? " nos " + n + " mais recentes" : " dos pedidos");
  const mtNumeros = [["Matches feitos", String(total), "pedidos com lista", "#B5B1AA"], ["Entregaram alguém", String(com), pct(com), "#7EE0B0"], ["Viraram proposta", String(prop), pct(prop), "#E8611A"], ["Ninguém entregue", String(n - com), pct(n - com), "#F87171"]]
    .map(([l, v, sub, cor]) => ({ l, v, sub, ponto: "width: 8px; height: 8px; border-radius: 99px; background: " + cor }));
  const mtFiltros = [["todos", "Todos", n], ["ninguem", "Ninguém entregue", listas.filter((l) => !l.sugeridos).length]].map(([id, label, c]) => ({ label, conta: String(c), pick: () => set({ mtFil: id }), estilo: h.seg(mtFil === id), contaEstilo: "font-size: 11px; font-weight: 600; color: " + (mtFil === id ? "#D9D5CE" : "#6F6C67") }));

  const aberto = typeof st.mtAberto === "string" && st.mtAberto.startsWith("R") ? Number(st.mtAberto.slice(1)) : null;
  let mt = null;
  if (aberto) mt = detalhe(quem, st, h, aberto, listas.find((l) => l.demand_id === aberto));
  return { mtCards, mtNumeros, mtFiltros, mt, mtModal: !!aberto, erro: L.erro ? String(L.erro?.message || L.erro || "") : "" };
}

/**
 * A estimativa que o pedido guarda (Demand.estimativa): um valor só, em reais, com a referência do
 * SINAPI, o orçamento do cliente e a confiança ao lado quando existem. Sem faixa (lote 2, E8).
 */
const CONFIANCA = { alta: "alta", media: "média", baixa: "baixa" };
export function textoDaEstimativa(est) {
  if (!est || typeof est !== "object") return "";
  const valor = Number(est.valor);
  if (!Number.isFinite(valor) || valor <= 0) return "";
  const lado = [];
  if (Number(est.valor_sinapi) > 0) lado.push("SINAPI " + fmt.reais(est.valor_sinapi));
  if (Number(est.orcamento_cliente) > 0) lado.push("orçamento do cliente " + fmt.reais(est.orcamento_cliente));
  if (CONFIANCA[est.confianca]) lado.push("confiança " + CONFIANCA[est.confianca]);
  return fmt.reais(valor) + (lado.length ? " · " + lado.join(" · ") : "");
}

function detalhe(quem, st, h, id, resumo) {
  const set = (p) => quem.setState(p);
  const D = listaDoPedido(quem, id);
  const E = elegiveis(quem);
  const d = D.ok ? D.valor : null;
  const aba = st.mtAba || "principal";
  const vai = (a2) => () => set({ mtAba: a2 });
  const [rk, rt] = resultado(resumo || { sugeridos: d?.sugeridos?.length || 0 });
  const cor = COR[rk];
  const ped = d?.pedido || { titulo: resumo?.titulo || "Carregando…", cliente: resumo?.cliente || null, profissoes: [] };
  const cli = ped.cliente?.nome || "Cliente";
  const profs = Array.isArray(ped.profissoes) ? ped.profissoes.map((p) => (typeof p === "string" ? p : p?.rotulo || p?.nome || p?.id)).filter(Boolean) : [];
  const irPerfil = (uid, cliente) => () => quem.ir((cliente ? "Cliente" : "Perfil") + ".dc.html?id=" + uid);
  const nomeEstilo = "flex: 1; display: flex; align-items: center; gap: 10px; min-width: 0; padding: 0; border: 0; background: transparent; color: inherit; font-family: inherit; text-align: left; cursor: pointer";
  const seloEst = (s) => (s ? "padding: 2px 8px; border-radius: 999px; font-size: 10.5px; font-weight: 700; color: #7EE0B0; background: rgba(126,224,176,0.12)" : "display: none");
  const btn = (on) => "height: 28px; padding: 0 10px; border: 0; border-radius: 8px; font-family: inherit; font-size: 11.5px; font-weight: 700; cursor: pointer; " + (on ? "background: #F3EFD9; color: #141413" : "background: rgba(255,255,255,0.06); color: #D9D5CE");
  // Resultado das ações do par e das liberações vai para o aviso da tela (maAviso), que aparece
  // mesmo com o formulário fechado; erro começa com "Não deu" e fica vermelho (lote 2, E2).
  const msgDe = (e) => String((e && e.message) || e || "erro");

  const sugeridos = (d?.sugeridos || []).filter((s) => !s.substituida);
  const pro = (s, i) => {
    const uid = s.profissional?.id;
    const nm = s.profissional?.nome || "Profissional";
    const ia = s.ia;
    const k = id + "|" + uid;
    const F = st.mtParF && st.mtParF.k === k ? st.mtParF : null;
    const pN = F ? Number(String(F.pct).replace(",", ".")) : NaN;
    const pode = F && (F.tipo !== "pct" || (pN >= 55 && pN <= 98.5)) && F.mot.trim().length >= 5;
    const notas = [s.exibida ? "cliente vê " + num(s.exibida.compatibilidade) + "%" : "", ia?.selo_removido_em ? "selo tirado" : "", ia?.bonus_removido_em ? "bônus da IA tirado" : ""].filter(Boolean);
    const motPar = s.exibida?.motivo || ia?.bonus_removido_motivo || ia?.selo_removido_motivo || "";
    const salvarPar = async () => {
      const corpo = { motivo: F.mot.trim() };
      const base = "/admin/algoritmo/pares/" + id + "/" + uid;
      const oQue = F.tipo === "pct" ? "ajustar a % mostrada" : F.tipo === "selo" ? "tirar o selo" : "tirar o bônus da IA";
      try {
        if (F.tipo === "pct") await api("PUT", base + "/compatibilidade", { ...corpo, compatibilidade: pN });
        else await api("POST", base + (F.tipo === "selo" ? "/tirar-selo" : "/tirar-bonus"), corpo);
        set({ mtParF: null, maAviso: F.tipo === "pct" ? "Pronto: " + nm + " aparece com " + num(pN) + "% neste pedido." : F.tipo === "selo" ? "Pronto: selo tirado de " + nm + " neste pedido." : "Pronto: bônus da IA tirado de " + nm + " neste pedido." });
      } catch (e) {
        // no erro o formulário fica aberto, com o que foi digitado, para tentar de novo
        set({ mtParF: { ...F, c: false }, maAviso: "Não deu para " + oQue + ": " + msgDe(e) });
      }
      esquecer("/admin/algoritmo/listas");
    };
    const fatores = (s.porque?.fatores || []).map((f) => {
      const x = Math.max(0.04, Math.min(1, Number(f.peso) / 2));
      return { l: f.rotulo, v: "× " + num(f.peso), barra: "display: block; height: 100%; width: " + Math.round(x * 100) + "%; border-radius: 999px; background: rgba(232,97,26," + (0.35 + x * 0.55).toFixed(2) + ")" };
    });
    return {
      pos: String(s.posicao ?? i + 1), nome: nm, ph: fmt.ph(uid), sigla: h.sig(nm), fotoPerfil: s.profissional?.foto || null, avatar: h.av(36),
      linha: [s.profissional?.profissao || "Profissional", s.chamado_em ? "chamado " + fmt.relativo(s.chamado_em) : "não chamado", s.respondeu ? "respondeu" : "", s.fechou ? "fechou" : ""].filter(Boolean).join(" · "),
      abrir: irPerfil(uid, false), nomeEstilo,
      selo: ia?.selo ? "Combina com seu perfil" : "", seloEstilo: seloEst(ia?.selo),
      base: ia?.base != null ? num(ia.base) + "%" : s.calculado != null ? num(s.calculado) + "%" : "", bonus: "+" + num(ia?.bonus || 0), final: s.mostrado != null ? num(s.mostrado) + "%" : "",
      fatores,
      notasIA: ia ? [["Aderência", (ia.aderencia ?? "?") + " de 4"], ["Encaixe da obra", (ia.encaixe_obra ?? "?") + " de 4"], ['"Não faço"', ia.conflito_nao_faz ? "conflito" : "sem conflito"], ["Bônus", "+" + num(ia.bonus || 0)], ["Cliente vê", s.mostrado != null ? num(s.mostrado) + "%" : "?"], ["Selo", ia.selo ? "sim" : "não"]].map(([l, v]) => ({ l, v })) : [],
      ia: ia?.motivo || "sem leitura da IA para este par.", doCodigo: true, daEquipe: false, recTag: "", recEstilo: "display: none",
      parNota: notas.length ? "Ajustado pela equipe: " + notas.join(" · ") + (motPar ? " · " + motPar : "") : "Ajustes deste par (só neste pedido)",
      parCor: notas.length ? "#7AA7FF" : "#8F8B85",
      parAcoes: h.revisor ? [] : [["pct", "% mostrada", true], ["selo", "Tirar selo", !!ia?.selo], ["bonus", "Tirar bônus", !!ia && Number(ia.bonus) > 0 && !ia.bonus_removido_em]].filter((x) => x[2]).map(([t, label]) => ({ label, estilo: btn(F && F.tipo === t), pick: () => set({ mtParF: F && F.tipo === t ? null : { k, tipo: t, pct: "", mot: "", c: false } }) })),
      parForm: !!F, parPedePct: !!F && F.tipo === "pct", parPct: F ? F.pct : "", parMot: F ? F.mot : "",
      parDigPct: (ev) => set({ mtParF: { ...F, pct: ev?.target?.value ?? "", c: false } }), parDigMot: (ev) => set({ mtParF: { ...F, mot: ev?.target?.value ?? "", c: false } }),
      parSalvarTxt: F && F.c ? "Tem certeza? Sim" : "Aplicar",
      parSalvarEstilo: "height: 34px; padding: 0 14px; border: 0; border-radius: 10px; font-family: inherit; font-size: 12.5px; font-weight: 700; " + (pode ? "cursor: pointer; background: #E8611A; color: #141413" : "cursor: default; background: rgba(255,255,255,0.06); color: #6F6C67"),
      parSalvar: !pode ? () => {} : !F.c ? () => set({ mtParF: { ...F, c: true } }) : () => void salvarPar(),
      posEstilo: "width: 26px; height: 26px; flex: none; border-radius: 9px; display: flex; align-items: center; justify-content: center; font-size: 12.5px; font-weight: 800; color: #141413; background: #F3EFD9",
    };
  };
  const lista = sugeridos.map(pro);

  // Liberações da equipe: o profissional vê o pedido e pode mandar proposta; a lista da cliente não muda.
  const libs = (d?.liberacoes || []).filter((l) => !l.removida_em);
  const rf = st.mtRecF && st.mtRecF.id === id ? st.mtRecF : null;
  const listaRec = libs.map((l) => {
    const conf = st.mtRecTira === l.id;
    const nm = l.profissional?.nome || "Profissional";
    const tirar = async () => {
      try {
        await api("POST", "/admin/algoritmo/liberacoes/" + l.id + "/remover", { motivo: "Liberação desfeita pela equipe no painel" });
        set({ mtRecTira: null, maAviso: "Pronto: liberação de " + nm + " desfeita." });
      } catch (e) {
        set({ mtRecTira: null, maAviso: "Não deu para desfazer a liberação: " + msgDe(e) });
      }
      esquecer("/admin/algoritmo/listas/" + id);
    };
    return {
      pos: "E", nome: nm, ph: fmt.ph(l.profissional?.id), sigla: h.sig(nm), fotoPerfil: l.profissional?.foto || null, avatar: h.av(36),
      linha: "Liberado pela equipe" + (l.liberada_por ? " · por " + l.liberada_por : "") + (l.liberada_em ? " em " + fmt.dataHora(l.liberada_em) : ""),
      abrir: irPerfil(l.profissional?.id, false), nomeEstilo,
      selo: "", seloEstilo: "display: none", recTag: "Liberado pela equipe", recEstilo: h.tagEstilo("#7AA7FF"),
      posEstilo: "width: 26px; height: 26px; flex: none; border-radius: 9px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 800; color: #7AA7FF; background: rgba(122,167,255,0.14)",
      doCodigo: false, daEquipe: true, recMotivo: l.motivo || "", fatores: [], notasIA: [], base: "", bonus: "", final: "", ia: "",
      tirarTxt: h.revisor ? "" : conf ? "Tem certeza? Sim, desfazer" : "Desfazer liberação",
      tirarEstilo: h.revisor ? "display: none" : "flex: none; height: 32px; padding: 0 12px; border-radius: 9px; border: 0; font-family: inherit; font-size: 12px; font-weight: 700; cursor: pointer; " + (conf ? "background: rgba(248,113,113,0.16); color: #F87171" : "background: rgba(255,255,255,0.06); color: #D9D5CE"),
      tirar: h.revisor ? () => {} : conf ? () => void tirar() : () => set({ mtRecTira: l.id }),
    };
  });
  const naLista = new Set(sugeridos.map((s) => s.profissional?.id).concat(libs.map((l) => l.profissional?.id)));
  const recOk = !!(rf && rf.nm && (rf.mot || "").trim().length >= 5);
  const pros = E.ok ? E.valor : [];
  const liberar = async () => {
    try {
      await api("POST", "/admin/algoritmo/liberacoes", { demand_id: id, provider_user_id: Number(rf.nm), motivo: rf.mot.trim() });
      set({ mtRecF: null, maAviso: "Pedido liberado. O profissional já vê o pedido e pode mandar proposta." });
    } catch (e) {
      set({ mtRecF: { ...rf, conf: false }, maAviso: "Não deu para liberar o pedido: " + msgDe(e) });
    }
    esquecer("/admin/algoritmo/listas/" + id);
  };
  // Só pedido "pendente" pode ser liberado: em andamento, concluído ou cancelado, o botão some (lote 2, E2).
  const podeLiberar = !h.revisor && ped.status === "pendente";
  const recCampos = {
    recAbrir: !podeLiberar ? () => {} : () => set({ mtRecF: rf ? null : { id, nm: "", mot: "", conf: false } }), recForm: !!rf && podeLiberar,
    recNm: rf ? rf.nm : "", recMot: rf ? rf.mot : "",
    recOpcoes: pros.filter((p) => p.elegivel && !p.suspenso && !naLista.has(p.user_id)).map((p) => ({ v: String(p.user_id), t: p.nome + " · " + (p.profissao || "sem profissão") + (p.cidade ? " · " + p.cidade : "") })),
    recEscolhe: (e) => set({ mtRecF: { ...rf, nm: e?.target?.value ?? "", conf: false } }),
    recMotivo: (e) => set({ mtRecF: { ...rf, mot: e?.target?.value ?? "", conf: false } }),
    recFalta: !rf ? "" : !rf.nm ? "Escolha o profissional." : !recOk ? "Escreva o motivo (5 letras ou mais)." : rf.conf ? "Ele passa a ver este pedido e pode mandar proposta. A lista da cliente não muda." : "",
    recCancelar: () => set({ mtRecF: null }),
    recSalvarTxt: rf && rf.conf ? "Tem certeza? Sim, liberar" : "Liberar",
    recSalvarEstilo: "height: 36px; padding: 0 16px; border-radius: 10px; border: 0; font-family: inherit; font-size: 13px; font-weight: 700; " + (recOk ? "cursor: pointer; background: #E8611A; color: #141413" : "cursor: default; background: rgba(255,255,255,0.06); color: #6F6C67"),
    recSalvar: !recOk ? () => {} : !rf.conf ? () => set({ mtRecF: { ...rf, conf: true } }) : () => void liberar(),
  };

  // Funil: o que o algoritmo olhou, quem passou e por que os outros ficaram de fora.
  const porMotivo = Object.entries(d?.excluidos_por_motivo || {});
  const contas = [["Olhados pelo algoritmo", d?.candidatos], ["Passaram nas regras", d?.elegiveis], ["Entregues à cliente", sugeridos.length]];
  const max0 = Math.max(1, Number(d?.candidatos) || sugeridos.length || 1);
  const funil = contas.map(([l, v], i) => {
    const nn = Number(v) || 0;
    const caiu = i === 1 ? porMotivo : [];
    const ultimo = i === contas.length - 1;
    return {
      l, n: v == null ? "?" : String(v),
      barra: "display: block; height: 100%; width: " + Math.max(nn ? 3 : 0, (nn / max0) * 100) + "%; border-radius: 6px; background: " + (ultimo ? (nn ? "#E8611A" : "#F87171") : h.rgba("#E8611A", 0.18 + i * 0.1)),
      menos: "", menosEstilo: "width: 34px; flex: none",
      caiu: caiu.map(([m, c]) => ({ t: m + " · " + c, abrir: () => {}, estilo: "padding: 2px 8px; border: 0; border-radius: 999px; font-family: inherit; font-size: 11px; color: #B5B1AA; background: rgba(255,255,255,0.05); cursor: default" })),
      caiuEstilo: caiu.length ? "display: flex; flex-wrap: wrap; gap: 4px; padding: 0 0 4px 0; margin-left: 242px" : "display: none",
      rotEstilo: "width: 230px; flex: none; font-size: 12.5px; font-weight: " + (ultimo ? "700; color: #F4F2EE" : "500; color: #D9D5CE"),
    };
  });

  const evs = [];
  if (ped.criado_em) evs.push([ped.criado_em, "Pedido publicado por " + cli]);
  if (d?.criada_em) evs.push([d.criada_em, "Lista entregue com " + sugeridos.length + (sugeridos.length === 1 ? " profissional" : " profissionais")]);
  sugeridos.forEach((s) => { if (s.chamado_em) evs.push([s.chamado_em, cli + " chamou " + (s.profissional?.nome || "profissional")]); });
  libs.forEach((l) => { if (l.liberada_em) evs.push([l.liberada_em, "Equipe liberou o pedido para " + (l.profissional?.nome || "profissional")]); });
  evs.sort((a, b) => String(a[0]).localeCompare(String(b[0])));
  const tempo = evs.map(([q, t], i, arr) => ({ h: fmt.dataHora(q), t, ponto: "width: 9px; height: 9px; flex: none; margin-top: 4px; border-radius: 99px; background: " + (i === arr.length - 1 ? cor : "rgba(255,255,255,0.25)"), linha: i === arr.length - 1 ? "display: none" : "flex: 1; width: 2px; margin-top: 4px; margin-bottom: -12px; background: rgba(255,255,255,0.12)" }));

  const ICONES = { principal: "M3 10l9-7 9 7v10H3zM9 20v-6h6v6", entregues: "M17 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9.5 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM20 8v6M23 11h-6", funil: "M3 4h18l-7 8v7l-4 2v-9z", tempo: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2" };
  const abas = [["principal", "Principal"], ["entregues", "Entregues"], ["funil", "Funil da IA"], ["tempo", "Linha do tempo"]].map(([a2, label]) => {
    const on = a2 === aba;
    return { label, d: ICONES[a2], on: String(on), pick: vai(a2), tinta: on ? "#E8611A" : "#8F8B85",
      estilo: "display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; min-width: 0; padding: 10px 6px 9px; border: 0; border-radius: 17px; font-family: inherit; cursor: pointer; background: " + (on ? "#F3EFD9; box-shadow: 0 4px 14px rgba(0,0,0,0.25)" : "transparent"),
      textoEstilo: "max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; font-weight: " + (on ? "700; color: #D4551A" : "500; color: #B5B1AA") };
  });
  const quando = fmt.dataHora(d?.criada_em || resumo?.criada_em);
  const iaTxt = d?.ia ? [d.ia.modelo, d.ia.ms ? num(d.ia.ms / 1000) + " s" : "", d.ia.status].filter(Boolean).join(" · ") : "";
  const estTxt = textoDaEstimativa(d?.estimativa);
  return {
    id: "#" + id, titulo: ped.titulo, sub: quando + (profs.length ? " · " + profs.join(" ou ") : ""), quando, profissao: profs.join(" ou "),
    cli, cliSigla: h.sig(cli), cliAvatar: h.av(40) + "; font-size: 13px", abrirCli: ped.cliente?.id ? irPerfil(ped.cliente.id, true) : () => {},
    cliEstilo: "display: flex; align-items: center; gap: 9px; padding: 0; border: 0; background: transparent; color: inherit; font-family: inherit; text-align: left; cursor: pointer",
    res: rt, resEstilo: "font-weight: 700; color: " + cor, chip: h.chip(cor, 42), cor,
    abas, emPrincipal: aba === "principal", emEntregues: aba === "entregues", emFunil: aba === "funil", emTempo: aba === "tempo",
    ficha: [["Profissão", profs.join(" ou ") || "não informada"], ["Situação", ped.status || ""], ["Estimativa", estTxt || "sem estimativa"]].map(([l, v]) => ({ l, v })),
    intNivel: "Sem leitura", intEstilo: "font-size: 14px; font-weight: 700; color: #8F8B85", intTexto: "a intenção da cliente não vem nesta rota",
    intBarras: [0, 1, 2].map((k) => ({ estilo: "width: 7px; height: " + (10 + k * 4) + "px; align-self: flex-end; border-radius: 2px; background: rgba(255,255,255,0.12)" })),
    rua: "", endLinhas: [], mapsHref: "#", coordTxt: "",
    servico: ped.resumo || "", destaque: "", resumo: [],
    // lote 4: o pedido não traz intenção, local nem resumo da IA; os três blocos saem em vez de ficarem vazios
    verIntencao: false, verLocal: false, verResumoIA: false,
    gradeDoPedido: "display: grid; grid-template-columns: minmax(0, 1fr); gap: 18px; padding: 20px", pedidoEstilo: "display: flex; flex-direction: column; gap: 6px",
    top: lista.slice(0, 3).map((x) => ({ ...x, avatar: h.av(34), cartao: "flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 12px; padding: 14px; border: 0; border-radius: 16px; font-family: inherit; text-align: left; cursor: pointer; color: inherit; background: rgba(255,255,255,0.04); box-shadow: inset 0 0 0 1px rgba(255,255,255,0.07)" })),
    maisN: lista.length > 3 ? "+" + (lista.length - 3) : "", maisTxt: lista.length > 3 ? (lista.length - 3 === 1 ? "profissional" : "profissionais") : "",
    maisEstilo: lista.length > 3 ? "width: 120px; flex: none; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; border: 1px dashed rgba(255,255,255,0.16); border-radius: 16px; font-family: inherit; cursor: pointer; background: transparent" : "display: none",
    verEntregues: vai("entregues"), verFunil: vai("funil"),
    escolhidosNota: lista.length ? lista.length + (lista.length === 1 ? " perfil entregue" : " perfis entregues") + " à cliente" : "",
    semEntTxt: "Veja no funil onde cada um ficou de fora.",
    temEnt: lista.length > 0, semEnt: !D.carregando && !D.erro && lista.length === 0,
    // erro ao ler a lista do pedido não vira "ninguém passou" (lote 2, E1)
    erroLeitura: D.erro ? "Não deu para ler: " + D.erro : "",
    diretrizes: [],
    grupos: [
      ["Os que mais combinam", "as 3 primeiras da lista", lista.slice(0, 3), true],
      ["Outras opções", "da 4ª em diante", lista.slice(3), false],
      ["Liberados pela equipe", "veem o pedido e podem mandar proposta; a lista da cliente não muda", listaRec, false],
    ].filter((g, i) => i === 0 || g[2].length).map(([titulo, sub, pros2, primeiro]) => ({ titulo, sub, pros: pros2, primeiro: primeiro && podeLiberar })),
    funil, perto: [], pesos: [], tempo, ia: iaTxt,
    ...recCampos,
  };
}

/**
 * Configurações do match com dados reais: cada profissional numa coluna.
 *   elegível e sem pendência → "match"; tirado pela equipe (match_elegivel = false) → "fora";
 *   conta suspensa → "pausado"; sem verificação ou sem profissão reconhecida → "pendencia".
 * Só "match" e "fora" mudam por aqui (PATCH /admin/algoritmo/elegiveis); as outras vêm da conta.
 */
export function profissionaisDoMatch(quem) {
  const E = elegiveis(quem);
  const lista = (E.valor || []).map((p) => {
    let col = "match", mot = "";
    if (p.suspenso) { col = "pausado"; mot = "Conta suspensa"; }
    else if (p.elegivel === false) { col = "fora"; mot = "A equipe tirou do match"; }
    else if (!p.verificado) { col = "pendencia"; mot = "Falta a verificação do documento"; }
    else if (!(p.profissoes_reconhecidas || []).length) { col = "pendencia"; mot = "Sem profissão reconhecida pelo algoritmo"; }
    return { verificado: !!p.verificado, temProfissao: !!(p.profissoes_reconhecidas || []).length, id: p.user_id, nome: p.nome || "Profissional", ph: "PH #" + p.user_id, prof: p.profissao || "Sem profissão", cidade: p.cidade || "Sem cidade", col, mot, elegivel: p.elegivel !== false, nota: p.nota, avaliacoes: p.avaliacoes || 0 };
  });
  return { lista, carregando: E.carregando, ok: E.ok, erro: E.erro };
}
export async function marcarElegivel(id, elegivel) {
  const r = await api("PATCH", "/admin/algoritmo/elegiveis", { ids: [id], elegivel });
  esquecer("/admin/algoritmo/elegiveis");
  return r;
}
