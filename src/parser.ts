type E = (x: number, y: number) => number;
const fns: Record<string, (v: number) => number> = { sin: Math.sin, cos: Math.cos, tan: Math.tan,
  asin: Math.asin, acos: Math.acos, atan: Math.atan, sinh: Math.sinh, cosh: Math.cosh,
  tanh: Math.tanh, exp: Math.exp, log: Math.log, sqrt: Math.sqrt, abs: Math.abs };
export function parse(src: string): E {
  if (src.length > 200) throw new Error('Формула довша за 200 символів');
  const t = src.replace(/\*\*/g, '^').replace(/−/g, '-').match(/\d+(\.\d+)?|[a-z]+|\S/g) ?? [];
  let i = 0;
  const eat = (s: string) => t[i] === s && ++i > 0;
  const need = (s: string) => { if (!eat(s)) throw new Error(`Очікується «${s}»`); };
  const sum = (): E => {
    let a = term();
    for (;;) {
      const l = a;
      if (eat('+')) { const r = term(); a = (x, y) => l(x, y) + r(x, y); }
      else if (eat('-')) { const r = term(); a = (x, y) => l(x, y) - r(x, y); }
      else return a;
    }
  };
  const term = (): E => {
    let a = unary();
    for (;;) {
      const l = a;
      if (eat('*')) { const r = unary(); a = (x, y) => l(x, y) * r(x, y); }
      else if (eat('/')) { const r = unary(); a = (x, y) => l(x, y) / r(x, y); }
      else return a;
    }
  };
  const unary = (): E => {
    if (eat('-')) { const a = unary(); return (x, y) => -a(x, y); }
    const b = atom();
    if (!eat('^')) return b;
    const e = unary();
    return (x, y) => b(x, y) ** e(x, y);
  };
  const atom = (): E => {
    const s = t[i++] ?? '';
    if (/^\d/.test(s)) return () => Number(s);
    if (s === 'x') return (x) => x;
    if (s === 'y') return (_, y) => y;
    if (s === 'pi') return () => Math.PI;
    if (s === 'e') return () => Math.E;
    if (s === '(') { const a = sum(); need(')'); return a; }
    if (Object.hasOwn(fns, s)) {
      need('('); const a = sum(); need(')');
      return (x, y) => fns[s](a(x, y));
    }
    throw new Error(`Невідомий символ: «${s || 'кінець рядка'}»`);
  };
  const result = sum();
  if (i < t.length) throw new Error(`Зайвий символ «${t[i]}»`);
  return result;
}
