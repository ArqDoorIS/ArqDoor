// UTF-8
/** Textos montados pelo código a partir dos dados da loja. Puro, sem DOM: roda no node. */

/** Unidades aceitas e o texto que aparece ao lado do preço. */
export const UNIDADES = Object.freeze({
  unidade: 'por unidade',
  ponto: 'por ponto',
  metro: 'por metro',
  metro_quadrado: 'por m²',
  servico: 'por serviço',
  hora: 'por hora',
  diaria: 'por diária',
});

/** "R$ 30" para inteiro, "R$ 30,50" com centavos. */
export function brl(v) {
  const n = Math.round(Number(v) * 100) / 100;
  const temCentavos = Math.round(n * 100) % 100 !== 0;
  return 'R$ ' + n.toLocaleString('pt-BR', { minimumFractionDigits: temCentavos ? 2 : 0, maximumFractionDigits: 2 });
}

/** ["Centro", "Jardim América", "Vila Nova"] -> "Centro, Jardim América e Vila Nova". */
export function listaEmTexto(lista) {
  const l = (Array.isArray(lista) ? lista : []).map((s) => String(s).trim()).filter(Boolean);
  if (l.length <= 1) return l.join('');
  return l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1];
}

const comRaio = (texto, raioKm) => (Number(raioKm) > 0 ? `${texto} · até ${String(raioKm).replace('.', ',')} km` : texto);

/** "Centro, Jardim América e Vila Nova · até 8 km" (bairros · raio). */
export function textoServicoEmCasa(z) {
  if (!z) return '';
  const lugar = Array.isArray(z.bairros) && z.bairros.length ? listaEmTexto(z.bairros) : String(z.area || '').trim();
  return comRaio(lugar, z.raioKm);
}

/** "Toda a cidade · até 20 km" (área · raio). */
export function textoEntrega(z) {
  if (!z) return '';
  return comRaio(String(z.area || '').trim(), z.raioKm);
}

export const textoUnidade = (u) => UNIDADES[u] || '';

/** "Adilson" de "Adilson S." quando o primeiro nome não vier. */
export const primeiroNome = (perfil) => String(perfil?.primeiroNome || String(perfil?.nome || '').split(/\s+/)[0] || '').trim();

/**
 * A conta de exemplo escrita que o profissional vê ao aprovar o item (parecer do CPO):
 * "2 unidades = R$ 60; com Tomada de 20A, R$ 80". Usa o primeiro opcional, se houver.
 */
export function contaDeExemplo(item, qtd = 2) {
  if (!(typeof item?.preco === 'number' && item.preco > 0)) return '';
  const q = item.unidade === 'servico' || item.unidade === 'diaria' ? 1 : qtd;
  const nomeQ = { unidade: ['unidade', 'unidades'], ponto: ['ponto', 'pontos'], metro: ['metro', 'metros'], metro_quadrado: ['m²', 'm²'], servico: ['serviço', 'serviços'], hora: ['hora', 'horas'], diaria: ['diária', 'diárias'] }[item.unidade] || ['unidade', 'unidades'];
  const base = Math.round(item.preco * 100) * q;
  let txt = `${q} ${nomeQ[q === 1 ? 0 : 1]} = ${brl(base / 100)}`;
  const o = (item.opcionais || []).find((x) => typeof x.preco === 'number' && x.preco > 0);
  if (o) txt += `; com ${o.nome}, ${brl((base + Math.round(o.preco * 100) * (o.cobranca === 'por_unidade' ? q : 1)) / 100)}`;
  return txt;
}
