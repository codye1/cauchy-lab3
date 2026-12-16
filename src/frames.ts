export interface Frame {
  m: number[][]; text: string; x?: number[]; prev?: number[];
  pivot?: [number, number]; row?: number; k?: number;
}
const f = (v: number) => String(+v.toFixed(4));

export function gauss(src: number[][]): Frame[] {
  const m = src.map(r => [...r]), n = m.length, out: Frame[] = [];
  const add = (text: string, o: Partial<Frame> = {}) => out.push({ m: m.map(r => [...r]), text, ...o });
  const tol = 1e-12 * Math.max(...m.flat().map(Math.abs), 1);
  add('Початкова розширена матриця');
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(m[r][c]) > Math.abs(m[p][c])) p = r;
    if (Math.abs(m[p][c]) <= tol) { add('Матриця вироджена: єдиного розв’язку немає', { pivot: [p, c] }); return out; }
    add(`Головний елемент стовпця ${c + 1}: ${f(m[p][c])} (найбільший за модулем)`, { pivot: [p, c] });
    if (p !== c) { [m[p], m[c]] = [m[c], m[p]]; add(`Міняємо рядки ${c + 1} і ${p + 1}`, { pivot: [c, c], row: p }); }
    for (let r = c + 1; r < n; r++) {
      const k = m[r][c] / m[c][c];
      m[r] = m[r].map((v, j) => (j === c ? 0 : v - k * m[c][j]));
      add(`Рядок ${r + 1} − (${f(k)}) × рядок ${c + 1}`, { pivot: [c, c], row: r });
    }
  }
  const x: number[] = Array(n).fill(NaN);
  add('Трикутний вигляд отримано. Починаємо зворотний хід');
  for (let i = n - 1; i >= 0; i--) {
    let s = m[i][n];
    for (let j = i + 1; j < n; j++) s -= m[i][j] * x[j];
    x[i] = s / m[i][i];
    add(`x${i + 1} = ${f(x[i])}`, { pivot: [i, i], row: i, x: [...x] });
  }
  return out;
}

export function iterate(m: number[][], seidel: boolean, eps: number): Frame[] {
  const n = m.length, out: Frame[] = [];
  if (m.some((r, i) => r[i] === 0)) return [{ m, text: 'Нуль на діагоналі: переставте рівняння' }];
  const dom = m.every((r, i) => 2 * Math.abs(r[i]) > r.slice(0, n).reduce((s, v) => s + Math.abs(v), 0));
  let x: number[] = Array(n).fill(0);
  out.push({ m, x, prev: x, k: 0, text: dom ? 'Є діагональна перевага: метод збігається' : 'Немає діагональної переваги: збіжність не гарантована' });
  for (let k = 1; k <= 50; k++) {
    const prev = x, next = [...x];
    for (let i = 0; i < n; i++) {
      const from = seidel ? next : prev;
      let s = m[i][n];
      for (let j = 0; j < n; j++) if (j !== i) s -= m[i][j] * from[j];
      next[i] = s / m[i][i];
      out.push({ m, x: [...next], prev, k, row: i, pivot: [i, i],
        text: `Ітерація ${k}: x${i + 1} = (${f(m[i][n])}${m[i].slice(0, n).map((a, j) => j === i ? '' : ` − (${f(a)})·${f(from[j])}`).join('')}) / ${f(m[i][i])} = ${f(next[i])}` });
    }
    x = next;
    const d = Math.max(...x.map((v, i) => Math.abs(v - prev[i])));
    const done = d < eps, bad = !Number.isFinite(d) || d > 1e10;
    out.push({ m, x, prev, k, text: done ? `Зупинка: max|Δx| = ${d.toExponential(2)} < ε` : bad ? 'Метод розбігається' : `Ітерацію ${k} завершено, max|Δx| = ${d.toExponential(2)}` });
    if (done || bad) return out;
  }
  out.push({ ...out[out.length - 1], text: 'Досягнуто межу 50 ітерацій без заданої точності' });
  return out;
}
