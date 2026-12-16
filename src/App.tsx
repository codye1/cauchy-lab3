import { useState } from 'react';
import { solvers, solve } from './solvers';
import { run } from './analysis';
import { parse } from './parser';
import { Chart } from './Chart';

const init = { f: 'y - 2*sin(x)', exact: 'exp(x) + sin(x) + cos(x)', x0: '0', y0: '2', X: '2', ns: '5, 10, 20' };
const labels = { f: "f(x, y)", exact: 'Точний розв’язок (необов’язково)', x0: 'x₀', y0: 'y₀', X: 'X', ns: 'Кількості кроків n' };
const fmt = (v?: number) => v === undefined ? '' : String(Number(v.toPrecision(7)));

function compute(v: typeof init, ids: string[]) {
  const num = (s: string) => {
    const a = Number(s.replace(',', '.'));
    if (!s.trim() || !Number.isFinite(a) || Math.abs(a) > 1e6) throw new Error(`Некоректне число: «${s}»`);
    return a;
  };
  const p = { f: parse(v.f), x0: num(v.x0), y0: num(v.y0), X: num(v.X) };
  if (p.X <= p.x0 || p.X - p.x0 > 1e4) throw new Error('Потрібно 0 < X − x₀ ≤ 10000');
  const ns = v.ns.split(/[,; ]+/).filter(Boolean).map(Number);
  if (!ns.length || ns.length > 6 || ns.some(n => !Number.isInteger(n) || n < 1 || n > 100000))
    throw new Error('n: від 1 до 6 цілих чисел у межах 1…100000');
  const g = v.exact.trim() ? parse(v.exact) : undefined;
  const exact = g && ((x: number) => g(x, NaN));
  const picked = solvers.filter(s => ids.includes(s.id));
  if (!picked.length) throw new Error('Виберіть хоча б один метод');
  const errors: string[] = [];
  const groups = ns.map(n => ({ n, runs: picked.flatMap(s => {
    try { return [run(s, p, n, exact)]; } catch (e) { errors.push(`n = ${n}. ${(e as Error).message}`); return []; }
  }) }));
  return { groups, exact, errors };
}

function download(groups: ReturnType<typeof compute>['groups']) {
  const rows: (string | number | undefined)[][] = [['n_steps', 'method', 'x', 'y', 'error']];
  groups.forEach(g => g.runs.forEach(r => r.xs.forEach((x, i) =>
    rows.push([g.n, r.s.id, x, r.ys[i], r.err?.[i]]))));
  const text = rows.map(r => r.map(c => typeof c === 'number' ? String(+c.toPrecision(12)).replace('.', ',') : c ?? '').join(';')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff' + text], { type: 'text/csv' }));
  a.download = 'cauchy.csv'; a.click(); URL.revokeObjectURL(a.href);
}

function Table({ head, rows }: { head: string[]; rows: (string | number)[][] }) {
  return <div className="overflow-x-auto"><table className="w-full bg-white text-right text-sm tabular-nums">
    <thead><tr>{head.map(h => <th key={h} className="border p-1">{h}</th>)}</tr></thead>
    <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className="border p-1">{c}</td>)}</tr>)}</tbody>
  </table></div>;
}

function Stability() {
  const p = { f: (_: number, y: number) => -20 * y, x0: 0, y0: 1, X: 1 };
  return <section className="space-y-3">
    <h2 className="text-xl font-bold">Стійкість: y′ = −20y, y(0) = 1, метод Ейлера</h2>
    <div className="grid gap-3 lg:grid-cols-3">{[5, 10, 20].map(n => {
      const ys = solve(solvers[0], p, n), xs = ys.map((_, i) => i / n);
      return <Chart key={n} title={`n = ${n}, множник 1 − 20h = ${1 - 20 / n}`} xs={xs} lines={[
        { name: 'Ейлер', color: solvers[0].color, ys },
        { name: 'точний у вузлах', color: '#111', dash: true, ys: xs.map(x => Math.exp(-20 * x)) }]} />;
    })}</div>
    <p className="max-w-prose">Крок Ейлера дає yᵢ₊₁ = (1 − 20h)yᵢ. При n = 5 множник −3: модуль більший за 1, розв’язок росте зі зміною знака до −243. При n = 10 множник −1: незгасні коливання ±1. При n = 20 множник 0: коливань і росту немає, але y₁ = 0 замість e⁻¹ ≈ 0,368, тож точність ще низька.</p>
  </section>;
}

export default function App() {
  const [v, setV] = useState(init);
  const [ids, setIds] = useState(solvers.map(s => s.id));
  const [res, setRes] = useState(() => compute(init, solvers.map(s => s.id)));
  const [msg, setMsg] = useState('');
  const submit = () => { try { setRes(compute(v, ids)); setMsg(''); } catch (e) { setMsg((e as Error).message); } };
  const { groups, exact } = res;
  return <main className="mx-auto max-w-6xl space-y-6 p-4 text-slate-900">
    <h1 className="text-3xl font-bold text-blue-900">Задача Коші: y′ = f(x, y)</h1>
    <div className="grid gap-3 sm:grid-cols-3">{(Object.keys(labels) as (keyof typeof init)[]).map(k =>
      <label key={k} className="text-sm">{labels[k]}
        <input className="mt-1 block w-full rounded border bg-white p-2" value={v[k]} onChange={e => setV({ ...v, [k]: e.target.value })} />
      </label>)}</div>
    <div className="flex flex-wrap items-center gap-4">
      {solvers.map(s => <label key={s.id}><input type="checkbox" checked={ids.includes(s.id)}
        onChange={() => setIds(ids.includes(s.id) ? ids.filter(i => i !== s.id) : [...ids, s.id])} /> {s.name}</label>)}
      <button className="rounded bg-blue-900 px-4 py-2 text-white" onClick={submit}>Розв’язати</button>
      <button className="rounded border border-blue-900 px-4 py-2" onClick={() => download(groups)}>Експорт у CSV</button>
    </div>
    <p role="alert" className="text-red-700">{[msg, ...res.errors].filter(Boolean).join(' · ')}</p>
    <Table head={['n', 'Метод', 'y(X)', 'Макс. похибка', 'Похибка в кінці', 'Час, мс', 'e(h)/e(h/2)', 'Теорія']}
      rows={groups.flatMap(g => g.runs.map(r => {
        const half = groups.find(q => q.n === 2 * g.n)?.runs.find(q => q.s === r.s);
        return [g.n, r.s.name, fmt(r.ys[g.n]), fmt(r.max), fmt(r.end), r.time.toFixed(4),
          r.max && half?.max ? (r.max / half.max).toFixed(2) : '', 2 ** r.s.order];
      }))} />
    {['Розв’язок', 'Похибка'].slice(0, exact ? 2 : 1).map(kind => <div key={kind} className="grid gap-3 lg:grid-cols-3">
      {groups.filter(g => g.runs.length).map((g, j) => {
        const xs = g.runs[0].xs;
        const lines = g.runs.map(r => ({ name: r.s.name, color: r.s.color, ys: kind === 'Похибка' ? r.err! : r.ys }));
        return <Chart key={j} title={`${kind}, n = ${g.n}`} xs={xs} lines={kind === 'Розв’язок' && exact
          ? [...lines, { name: 'точний (у вузлах)', color: '#111', dash: true, ys: xs.map(exact) }] : lines} />;
      })}</div>)}
    {exact && groups.length > 1 && (() => {
      const g = [...groups].sort((a, b) => b.n - a.n).filter(q => q.runs.every(r => r.max! > 0));
      if (g.length < 2 || g.some(q => q.runs.length !== g[0].runs.length)) return null;
      return <div className="max-w-xl"><Chart title="Порядок точності: lg(похибки) від lg(h)"
        xs={g.map(q => Math.log10((q.runs[0].xs[q.n] - q.runs[0].xs[0]) / q.n))}
        lines={g[0].runs.map((r, i) => ({ name: r.s.name, color: r.s.color, ys: g.map(q => Math.log10(q.runs[i].max!)) }))} /></div>;
    })()}
    <Stability />
  </main>;
}
