import { useEffect, useState } from 'react';
type Line = { name: string; color: string; ys: number[]; dash?: boolean };
export function Chart({ title, xs, lines }: { title: string; xs: number[]; lines: Line[] }) {
  const [k, setK] = useState<number | null>(null);
  const last = xs.length - 1, end = Math.min(k ?? last, last);
  useEffect(() => {
    if (k === null || k >= last) return;
    const t = setTimeout(() => setK(Math.min(last, k + Math.ceil(last / 100))), Math.max(40, Math.min(700, 4000 / xs.length)));
    return () => clearTimeout(t);
  }, [k, last, xs.length]);
  const all = lines.flatMap(l => l.ys);
  let lo = Math.min(...all), hi = Math.max(...all);
  if (lo === hi) hi = lo + 1;
  const X = (x: number) => 60 + ((x - xs[0]) / (xs[xs.length - 1] - xs[0])) * 330;
  const Y = (y: number) => 210 - ((y - lo) / (hi - lo)) * 195;
  return (
    <figure className="rounded border border-sky-900/20 bg-white p-3">
      <figcaption className="font-semibold">{title}</figcaption>
      <svg viewBox="0 0 400 235" className="w-full text-[10px]" role="img" aria-label={title}>
        {[0, 0.25, 0.5, 0.75, 1].map(k => { const v = lo + k * (hi - lo); return (
          <g key={k}><line x1="60" x2="390" y1={Y(v)} y2={Y(v)} stroke="#dbe4f0" />
            <text x="55" y={Y(v) + 3} textAnchor="end">{v.toPrecision(3)}</text></g>); })}
        <text x="60" y="228">{xs[0]}</text><text x="390" y="228" textAnchor="end">{xs[xs.length - 1]}</text>
        {lines.map(l => <polyline key={l.name} fill="none" stroke={l.color} strokeWidth="1.6"
          strokeDasharray={l.dash ? '5 3' : undefined}
          points={l.ys.slice(0, end + 1).map((y, i) => `${X(xs[i])},${Y(y)}`).join(' ')} />)}
        {k !== null && lines.map(l => <circle key={l.name} cx={X(xs[end])} cy={Y(l.ys[end])} r="3.5" fill={l.color} />)}
      </svg>
      <div className="my-1 flex flex-wrap items-center gap-2 text-sm">
        <button className="rounded border border-blue-900 px-2" onClick={() => setK(0)}>{k === null ? 'Анімувати' : 'Спочатку'}</button>
        {k !== null && <><button className="rounded border px-2" onClick={() => setK(null)}>Показати все</button>
          <span>крок {end} з {last}: x = {+xs[end].toFixed(4)}; {lines.map(l => `${l.name} ${l.ys[end].toPrecision(4)}`).join('; ')}</span></>}
      </div>
      <div className="flex flex-wrap gap-3 text-sm">
        {lines.map(l => <span key={l.name} style={{ color: l.color }}>{l.dash ? '┄' : '━'} {l.name}</span>)}
      </div>
    </figure>
  );
}
