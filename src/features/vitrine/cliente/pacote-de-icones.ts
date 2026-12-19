/**
 * Pacote de ícones da Vitrine (Rafael, 19/12/2026, 13h19): a lista fixa da qual a IA escolhe o ícone
 * de cada serviço. Mesmo estilo dos desenhos do site (traço 24x24, pontas redondas): os 4 desenhos da
 * v4 (tomada, interruptor, luz, chuveiro) e os demais do Lucide (licença ISC). ARQUIVO GERADO, igual
 * no app e no site; a lista de chaves também está no backend (vitrineService ICONES_DA_VITRINE).
 */
export type NoDoIcone = ["path" | "circle" | "rect" | "line" | "polyline" | "polygon" | "ellipse", Record<string, string>];
export type IconeDaVitrine = { chave: string; rotulo: string; nos: NoDoIcone[] };

export const PACOTE_DE_ICONES: IconeDaVitrine[] = [{"chave":"geral","rotulo":"Serviço em geral","nos":[["path",{"d":"M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"}]]},
  {"chave":"eletrica","rotulo":"Elétrica","nos":[["path",{"d":"M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"}]]},
  {"chave":"tomada","rotulo":"Tomada","nos":[["path",{"d":"M3 12h5a3 3 0 0 0 3-3V5"}],["path",{"d":"M21 12h-5a3 3 0 0 0-3 3v4"}],["circle",{"cx":"11","cy":"4","r":"1"}],["circle",{"cx":"13","cy":"20","r":"1"}]]},
  {"chave":"interruptor","rotulo":"Interruptor","nos":[["rect",{"x":"4","y":"4","width":"16","height":"16","rx":"4"}],["rect",{"x":"9","y":"7","width":"6","height":"10","rx":"2"}]]},
  {"chave":"luz","rotulo":"Luminária e pendente","nos":[["path",{"d":"M12 3v6"}],["path",{"d":"M6 15a6 6 0 0 1 12 0z"}],["path",{"d":"M10 18a2 2 0 0 0 4 0"}]]},
  {"chave":"lustre","rotulo":"Lustre e plafon","nos":[["path",{"d":"M12 2v5"}],["path",{"d":"M6 7h12l4 9H2l4-9Z"}],["path",{"d":"M9.17 16a3 3 0 1 0 5.66 0"}]]},
  {"chave":"fiacao","rotulo":"Fiação e cabos","nos":[["path",{"d":"M17 21v-2a1 1 0 0 1-1-1v-1a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1"}],["path",{"d":"M19 15V6.5a1 1 0 0 0-7 0v11a1 1 0 0 1-7 0V9"}],["path",{"d":"M21 21v-2h-4"}],["path",{"d":"M3 5h4V3"}],["path",{"d":"M7 5a1 1 0 0 1 1 1v1a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a1 1 0 0 1 1-1V3"}]]},
  {"chave":"quadro","rotulo":"Quadro e disjuntor","nos":[["path",{"d":"m12 14 4-4"}],["path",{"d":"M3.34 19a10 10 0 1 1 17.32 0"}]]},
  {"chave":"energia_solar","rotulo":"Energia solar","nos":[["circle",{"cx":"12","cy":"12","r":"4"}],["path",{"d":"M12 2v2"}],["path",{"d":"M12 20v2"}],["path",{"d":"m4.93 4.93 1.41 1.41"}],["path",{"d":"m17.66 17.66 1.41 1.41"}],["path",{"d":"M2 12h2"}],["path",{"d":"M20 12h2"}],["path",{"d":"m6.34 17.66-1.41 1.41"}],["path",{"d":"m19.07 4.93-1.41 1.41"}]]},
  {"chave":"cftv","rotulo":"Câmeras e CFTV","nos":[["path",{"d":"M16.75 12h3.632a1 1 0 0 1 .894 1.447l-2.034 4.069a1 1 0 0 1-1.708.134l-2.124-2.97"}],["path",{"d":"M17.106 9.053a1 1 0 0 1 .447 1.341l-3.106 6.211a1 1 0 0 1-1.342.447L3.61 12.3a2.92 2.92 0 0 1-1.3-3.91L3.69 5.6a2.92 2.92 0 0 1 3.92-1.3z"}],["path",{"d":"M2 19h3.76a2 2 0 0 0 1.8-1.1L9 15"}],["path",{"d":"M2 21v-4"}],["path",{"d":"M7 9h.01"}]]},
  {"chave":"rede","rotulo":"Internet e rede","nos":[["path",{"d":"M12 20h.01"}],["path",{"d":"M2 8.82a15 15 0 0 1 20 0"}],["path",{"d":"M5 12.859a10 10 0 0 1 14 0"}],["path",{"d":"M8.5 16.429a5 5 0 0 1 7 0"}]]},
  {"chave":"tv","rotulo":"TV e suporte","nos":[["rect",{"width":"20","height":"15","x":"2","y":"7","rx":"2","ry":"2"}],["polyline",{"points":"17 2 12 7 7 2"}]]},
  {"chave":"chuveiro","rotulo":"Chuveiro","nos":[["path",{"d":"M5 20V8a4 4 0 0 1 4-4h2a4 4 0 0 1 4 4"}],["path",{"d":"M12 9h6"}],["path",{"d":"M13 13v1M15 13v1M17 13v1M14 16v1M16 16v1"}]]},
  {"chave":"hidraulica","rotulo":"Hidráulica e vazamento","nos":[["path",{"d":"M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05z"}],["path",{"d":"M12.56 6.6A10.97 10.97 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97"}]]},
  {"chave":"banheiro","rotulo":"Banheiro e louças","nos":[["path",{"d":"M9 6 6.5 3.5a1.5 1.5 0 0 0-1-.5C4.683 3 4 3.683 4 4.5V17a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"}],["line",{"x1":"10","x2":"8","y1":"5","y2":"7"}],["line",{"x1":"2","x2":"22","y1":"12","y2":"12"}],["line",{"x1":"7","x2":"7","y1":"19","y2":"21"}],["line",{"x1":"17","x2":"17","y1":"19","y2":"21"}]]},
  {"chave":"gas","rotulo":"Gás","nos":[["path",{"d":"M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"}]]},
  {"chave":"aquecedor","rotulo":"Aquecedor","nos":[["path",{"d":"M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"}]]},
  {"chave":"ar_condicionado","rotulo":"Ar-condicionado","nos":[["path",{"d":"M6 12H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"}],["path",{"d":"M6 8h12"}],["path",{"d":"M18.3 17.7a2.5 2.5 0 0 1-3.16 3.83 2.53 2.53 0 0 1-1.14-2V12"}],["path",{"d":"M6.6 15.6A2 2 0 1 0 10 17v-5"}]]},
  {"chave":"ventilador","rotulo":"Ventilador de teto","nos":[["path",{"d":"M10.827 16.379a6.082 6.082 0 0 1-8.618-7.002l5.412 1.45a6.082 6.082 0 0 1 7.002-8.618l-1.45 5.412a6.082 6.082 0 0 1 8.618 7.002l-5.412-1.45a6.082 6.082 0 0 1-7.002 8.618l1.45-5.412Z"}],["path",{"d":"M12 12v.01"}]]},
  {"chave":"eletrodomestico","rotulo":"Eletrodomésticos","nos":[["path",{"d":"M3 6h3"}],["path",{"d":"M17 6h.01"}],["rect",{"width":"18","height":"20","x":"3","y":"2","rx":"2"}],["circle",{"cx":"12","cy":"13","r":"5"}],["path",{"d":"M12 18a2.5 2.5 0 0 0 0-5 2.5 2.5 0 0 1 0-5"}]]},
  {"chave":"pintura","rotulo":"Pintura","nos":[["rect",{"width":"16","height":"6","x":"2","y":"2","rx":"2"}],["path",{"d":"M10 16v-2a2 2 0 0 1 2-2h8a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"}],["rect",{"width":"4","height":"6","x":"8","y":"16","rx":"1"}]]},
  {"chave":"acabamento","rotulo":"Retoque e acabamento","nos":[["path",{"d":"m14.622 17.897-10.68-2.913"}],["path",{"d":"M18.376 2.622a1 1 0 1 1 3.002 3.002L17.36 9.643a.5.5 0 0 0 0 .707l.944.944a2.41 2.41 0 0 1 0 3.408l-.944.944a.5.5 0 0 1-.707 0L8.354 7.348a.5.5 0 0 1 0-.707l.944-.944a2.41 2.41 0 0 1 3.408 0l.944.944a.5.5 0 0 0 .707 0z"}],["path",{"d":"M9 8c-1.804 2.71-3.97 3.46-6.583 3.948a.507.507 0 0 0-.302.819l7.32 8.883a1 1 0 0 0 1.185.204C12.735 20.405 16 16.792 16 15"}]]},
  {"chave":"alvenaria","rotulo":"Alvenaria","nos":[["rect",{"width":"18","height":"18","x":"3","y":"3","rx":"2"}],["path",{"d":"M12 9v6"}],["path",{"d":"M16 15v6"}],["path",{"d":"M16 3v6"}],["path",{"d":"M3 15h18"}],["path",{"d":"M3 9h18"}],["path",{"d":"M8 15v6"}],["path",{"d":"M8 3v6"}]]},
  {"chave":"piso","rotulo":"Piso e azulejo","nos":[["rect",{"width":"18","height":"18","x":"3","y":"3","rx":"2"}],["path",{"d":"M3 9h18"}],["path",{"d":"M3 15h18"}],["path",{"d":"M9 3v18"}],["path",{"d":"M15 3v18"}]]},
  {"chave":"gesso","rotulo":"Gesso e drywall","nos":[["path",{"d":"m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"}],["path",{"d":"m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"}],["path",{"d":"m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"}]]},
  {"chave":"telhado","rotulo":"Telhado e calha","nos":[["path",{"d":"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"}],["path",{"d":"M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"}]]},
  {"chave":"obra","rotulo":"Obra e reforma","nos":[["path",{"d":"M2 18a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v2z"}],["path",{"d":"M10 10V5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5"}],["path",{"d":"M4 15v-3a6 6 0 0 1 6-6"}],["path",{"d":"M14 6a6 6 0 0 1 6 6v3"}]]},
  {"chave":"demolicao","rotulo":"Demolição","nos":[["rect",{"x":"2","y":"6","width":"20","height":"8","rx":"1"}],["path",{"d":"M17 14v7"}],["path",{"d":"M7 14v7"}],["path",{"d":"M17 3v3"}],["path",{"d":"M7 3v3"}],["path",{"d":"M10 14 2.3 6.3"}],["path",{"d":"m14 6 7.7 7.7"}],["path",{"d":"m8 6 8 8"}]]},
  {"chave":"terra","rotulo":"Terraplenagem e entulho","nos":[["path",{"d":"M2 22v-5l5-5 5 5-5 5z"}],["path",{"d":"M9.5 14.5 16 8"}],["path",{"d":"m17 2 5 5-.5.5a3.53 3.53 0 0 1-5 0s0 0 0 0a3.53 3.53 0 0 1 0-5L17 2"}]]},
  {"chave":"marcenaria","rotulo":"Marcenaria","nos":[["path",{"d":"m15 12-8.373 8.373a1 1 0 1 1-3-3L12 9"}],["path",{"d":"m18 15 4-4"}],["path",{"d":"m21.5 11.5-1.914-1.914A2 2 0 0 1 19 8.172V7l-2.26-2.26a6 6 0 0 0-4.202-1.756L9 2.96l.92.82A6.18 6.18 0 0 1 12 8.4V10l2 2h1.172a2 2 0 0 1 1.414.586L18.5 14.5"}]]},
  {"chave":"furos","rotulo":"Furos e fixação","nos":[["path",{"d":"M14 9c0 .6-.4 1-1 1H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9c.6 0 1 .4 1 1Z"}],["path",{"d":"M18 6h4"}],["path",{"d":"M14 4h3a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-3"}],["path",{"d":"m5 10-2 8"}],["path",{"d":"M12 10v3c0 .6-.4 1-1 1H8"}],["path",{"d":"m7 18 2-8"}],["path",{"d":"M5 22c-1.7 0-3-1.3-3-3 0-.6.4-1 1-1h7c.6 0 1 .4 1 1v2c0 .6-.4 1-1 1Z"}]]},
  {"chave":"medicao","rotulo":"Medição e projeto","nos":[["path",{"d":"M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"}],["path",{"d":"m14.5 12.5 2-2"}],["path",{"d":"m11.5 9.5 2-2"}],["path",{"d":"m8.5 6.5 2-2"}],["path",{"d":"m17.5 15.5 2-2"}]]},
  {"chave":"moveis","rotulo":"Móveis","nos":[["path",{"d":"M19 9V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v3"}],["path",{"d":"M3 16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z"}],["path",{"d":"M5 18v2"}],["path",{"d":"M19 18v2"}]]},
  {"chave":"montagem","rotulo":"Montagem de móveis","nos":[["path",{"d":"M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"}],["path",{"d":"M12 22V12"}],["path",{"d":"m3.3 7 7.703 4.734a2 2 0 0 0 1.994 0L20.7 7"}],["path",{"d":"m7.5 4.27 9 5.15"}]]},
  {"chave":"portas","rotulo":"Portas e janelas","nos":[["path",{"d":"M13 4h3a2 2 0 0 1 2 2v14"}],["path",{"d":"M2 20h3"}],["path",{"d":"M13 20h9"}],["path",{"d":"M10 12v.01"}],["path",{"d":"M13 4.562v16.157a1 1 0 0 1-1.242.97L5 20V5.562a2 2 0 0 1 1.515-1.94l4-1A2 2 0 0 1 13 4.561Z"}]]},
  {"chave":"fechadura","rotulo":"Fechadura e chave","nos":[["path",{"d":"m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4"}],["path",{"d":"m21 2-9.6 9.6"}],["circle",{"cx":"7.5","cy":"15.5","r":"5.5"}]]},
  {"chave":"cortinas","rotulo":"Cortinas e persianas","nos":[["path",{"d":"M3 3h18"}],["path",{"d":"M20 7H8"}],["path",{"d":"M20 11H8"}],["path",{"d":"M10 19h10"}],["path",{"d":"M8 15h12"}],["path",{"d":"M4 3v14"}],["circle",{"cx":"4","cy":"19","r":"2"}]]},
  {"chave":"limpeza","rotulo":"Limpeza","nos":[["path",{"d":"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"}],["path",{"d":"M20 3v4"}],["path",{"d":"M22 5h-4"}],["path",{"d":"M4 17v2"}],["path",{"d":"M5 18H3"}]]},
  {"chave":"jardinagem","rotulo":"Jardinagem","nos":[["path",{"d":"M7 20h10"}],["path",{"d":"M10 20c5.5-2.5.8-6.4 3-10"}],["path",{"d":"M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"}],["path",{"d":"M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"}]]},
  {"chave":"poda","rotulo":"Poda e árvores","nos":[["path",{"d":"M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0Z"}],["path",{"d":"M7 16v6"}],["path",{"d":"M13 19v3"}],["path",{"d":"M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5"}]]},
  {"chave":"cerca","rotulo":"Cerca e portão","nos":[["path",{"d":"M4 3 2 5v15c0 .6.4 1 1 1h2c.6 0 1-.4 1-1V5Z"}],["path",{"d":"M6 8h4"}],["path",{"d":"M6 18h4"}],["path",{"d":"m12 3-2 2v15c0 .6.4 1 1 1h2c.6 0 1-.4 1-1V5Z"}],["path",{"d":"M14 8h4"}],["path",{"d":"M14 18h4"}],["path",{"d":"m20 3-2 2v15c0 .6.4 1 1 1h2c.6 0 1-.4 1-1V5Z"}]]},
  {"chave":"dedetizacao","rotulo":"Dedetização","nos":[["path",{"d":"m8 2 1.88 1.88"}],["path",{"d":"M14.12 3.88 16 2"}],["path",{"d":"M9 7.13v-1a3.003 3.003 0 1 1 6 0v1"}],["path",{"d":"M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6"}],["path",{"d":"M12 20v-9"}],["path",{"d":"M6.53 9C4.6 8.8 3 7.1 3 5"}],["path",{"d":"M6 13H2"}],["path",{"d":"M3 21c0-2.1 1.7-3.9 3.8-4"}],["path",{"d":"M20.97 5c0 2.1-1.6 3.8-3.5 4"}],["path",{"d":"M22 13h-4"}],["path",{"d":"M17.2 17c2.1.1 3.8 1.9 3.8 4"}]]},
  {"chave":"mudanca","rotulo":"Frete e mudança","nos":[["path",{"d":"M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"}],["path",{"d":"M15 18H9"}],["path",{"d":"M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"}],["circle",{"cx":"17","cy":"18","r":"2"}],["circle",{"cx":"7","cy":"18","r":"2"}]]}];

export const CHAVES_DOS_ICONES = PACOTE_DE_ICONES.map((i) => i.chave);

/** Sem ícone escolhido (item do cadastro manual ou antigo): pelo nome, como o site fazia. */
export function iconePeloNome(nome: string | null | undefined): string {
  const n = String(nome ?? '').toLowerCase();
  if (n.includes('interruptor')) return 'interruptor';
  if (n.includes('chuveiro')) return 'chuveiro';
  if (/pendente|luz|lumin|l[aâ]mpada|plafon|ilumina|spot/.test(n)) return 'luz';
  if (/lustre/.test(n)) return 'lustre';
  if (n.includes('tomada')) return 'tomada';
  if (/fio|cabo|fia[cç]/.test(n)) return 'fiacao';
  if (/disjuntor|quadro/.test(n)) return 'quadro';
  if (/el[eé]tric/.test(n)) return 'eletrica';
  if (/torneira|vazamento|cano|encan|hidr[aá]ul|caixa d|registro|ralo|esgoto|desentup/.test(n)) return 'hidraulica';
  if (/vaso|pia|banheir|lou[cç]a/.test(n)) return 'banheiro';
  if (/ar[- ]condicionado|split/.test(n)) return 'ar_condicionado';
  if (/ventilador/.test(n)) return 'ventilador';
  if (/pint/.test(n)) return 'pintura';
  if (/piso|azulej|porcelanato|rejunt/.test(n)) return 'piso';
  if (/gesso|drywall|forro/.test(n)) return 'gesso';
  if (/parede|alvenaria|reboco|tijolo/.test(n)) return 'alvenaria';
  if (/telhad|calha|telha/.test(n)) return 'telhado';
  if (/m[oó]ve|arm[aá]rio/.test(n)) return /mont/.test(n) ? 'montagem' : 'moveis';
  if (/porta|janela/.test(n)) return 'portas';
  if (/fechadura|chave/.test(n)) return 'fechadura';
  if (/cortina|persiana/.test(n)) return 'cortinas';
  if (/limpeza|faxina/.test(n)) return 'limpeza';
  if (/jardim|grama|jardinag/.test(n)) return 'jardinagem';
  if (/poda|[aá]rvore/.test(n)) return 'poda';
  if (/c[aâ]mera|cftv/.test(n)) return 'cftv';
  if (/\btv\b|televis/.test(n)) return 'tv';
  if (/internet|wi-?fi|rede/.test(n)) return 'rede';
  if (/g[aá]s\b/.test(n)) return 'gas';
  if (/aquecedor/.test(n)) return 'aquecedor';
  if (/frete|mudan/.test(n)) return 'mudanca';
  return 'geral';
}

export function iconeDoItem(item: { icone?: string | null; nome?: string | null }): IconeDaVitrine {
  const chave = item.icone && CHAVES_DOS_ICONES.includes(item.icone) ? item.icone : iconePeloNome(item.nome);
  return PACOTE_DE_ICONES.find((i) => i.chave === chave) ?? PACOTE_DE_ICONES[0];
}
