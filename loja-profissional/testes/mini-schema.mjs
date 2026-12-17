// Conferidor mínimo de JSON Schema, só para os testes (sem dependência). Cobre o que os
// schemas desta pasta usam: type, enum, const, properties, required, additionalProperties,
// items, anyOf, $ref local, limites de texto, número e lista, pattern.
const tipoDe = (v) => (v === null ? 'null' : Array.isArray(v) ? 'array' : Number.isInteger(v) ? 'integer' : typeof v);
const casa = (t, v) => t === tipoDe(v) || (t === 'number' && typeof v === 'number');

export function conferir(schema, valor, raiz = schema, caminho = '$') {
  const erros = [];
  if (schema.$ref) return conferir(schema.$ref.replace('#/', '').split('/').reduce((o, k) => o[k], raiz), valor, raiz, caminho);
  if (schema.anyOf) {
    if (!schema.anyOf.some((s) => conferir(s, valor, raiz, caminho).length === 0)) erros.push(`${caminho}: nenhuma opção do anyOf`);
    return erros;
  }
  if (schema.type && ![].concat(schema.type).some((t) => casa(t, valor))) return [`${caminho}: tipo ${tipoDe(valor)}`];
  if (schema.enum && !schema.enum.includes(valor)) erros.push(`${caminho}: fora do enum`);
  if ('const' in schema && schema.const !== valor) erros.push(`${caminho}: diferente de ${schema.const}`);
  if (typeof valor === 'string') {
    if (schema.minLength && valor.length < schema.minLength) erros.push(`${caminho}: curto`);
    if (schema.maxLength && valor.length > schema.maxLength) erros.push(`${caminho}: longo`);
    if (schema.pattern && !new RegExp(schema.pattern).test(valor)) erros.push(`${caminho}: padrão`);
  }
  if (typeof valor === 'number') {
    if ('minimum' in schema && valor < schema.minimum) erros.push(`${caminho}: menor`);
    if ('exclusiveMinimum' in schema && valor <= schema.exclusiveMinimum) erros.push(`${caminho}: menor`);
    if ('maximum' in schema && valor > schema.maximum) erros.push(`${caminho}: maior`);
  }
  if (Array.isArray(valor)) {
    if (schema.minItems && valor.length < schema.minItems) erros.push(`${caminho}: poucos`);
    if (schema.maxItems && valor.length > schema.maxItems) erros.push(`${caminho}: muitos`);
    if (schema.items) valor.forEach((v, i) => erros.push(...conferir(schema.items, v, raiz, `${caminho}[${i}]`)));
  }
  if (tipoDe(valor) === 'object') {
    for (const r of schema.required || []) if (!(r in valor)) erros.push(`${caminho}.${r}: falta`);
    for (const [k, v] of Object.entries(valor)) {
      if (schema.properties?.[k]) erros.push(...conferir(schema.properties[k], v, raiz, `${caminho}.${k}`));
      else if (schema.additionalProperties === false) erros.push(`${caminho}.${k}: campo a mais`);
    }
  }
  return erros;
}

/** O schema serve para o modo estrito? Todo objeto com properties fecha e exige todos os campos. */
export function problemasDoEstrito(s, caminho = '$') {
  if (Array.isArray(s)) return s.flatMap((x, i) => problemasDoEstrito(x, `${caminho}[${i}]`));
  if (!s || typeof s !== 'object') return [];
  const p = [];
  if (s.properties) {
    if (s.additionalProperties !== false) p.push(`${caminho}: sem additionalProperties false`);
    const faltam = Object.keys(s.properties).filter((k) => !(s.required || []).includes(k));
    if (faltam.length) p.push(`${caminho}: required sem ${faltam.join(', ')}`);
  }
  for (const [k, v] of Object.entries(s)) if (typeof v === 'object') p.push(...problemasDoEstrito(v, `${caminho}.${k}`));
  return p;
}
