import { useEffect, useState } from 'react';
import { gauss, iterate, type Frame } from './frames';

const swap = '2 1 -1 8\n-3 -1 2 -11\n-2 1 2 -3';
const dom = '10 -1 2 6\n-1 11 -1 25\n2 -1 10 -11';
const methods = { gauss: 'Гаусс', jacobi: 'Якобі', seidel: 'Зейдель' };
type Method = keyof typeof methods;

function build(method: Method, text: string, eps: string): Frame[] {
  const m = text.trim().split('\n').map(r => r.trim().split(/\s+/).map(v => Number(v.replace(',', '.'))));
  if (m.length < 2 || m.length > 8 || m.some(r => r.length !== m.length + 1 || r.some(v => !Number.isFinite(v))))
    throw new Error('Потрібно 2–8 рядків по n + 1 чисел у кожному');
  const e = Number(eps.replace(',', '.'));
  if (!(e > 0)) throw new Error('ε має бути додатним числом');
  return method === 'gauss' ? gauss(m) : iterate(m, method === 'seidel', e);
}

export default function Slae() {
  const [method, setMethod] = useState<Method>('gauss');
  const [text, setText] = useState(swap);
  const [eps, setEps] = useState('0.001');
  const [frames, setFrames] = useState(() => build('gauss', swap, '0.001'));
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [delay, setDelay] = useState(900);
  const [error, setError] = useState('');
  const last = frames.length - 1, fr = frames[at];

  useEffect(() => {
    if (!playing) return;
    if (at >= last) { setPlaying(false); return; }
    const t = setTimeout(() => setAt(at + 1), delay);
    return () => clearTimeout(t);
  }, [playing, at, last, delay]);

  const load = (mt: Method, src: string) => {
    setMethod(mt); setText(src); setPlaying(false);
    try { setFrames(build(mt, src, eps)); setAt(0); setError(''); }
    catch (e) { setError((e as Error).message); }
  };
  const btn = 'rounded border border-blue-900 px-3 py-1 disabled:opacity-40';
  const cell = (i: number, j: number) =>
    fr.pivot?.[0] === i && fr.pivot[1] === j ? 'bg-amber-400 font-bold scale-110'
      : fr.row === i ? 'bg-sky-200' : method === 'gauss' && i > j && fr.m[i][j] === 0 ? 'bg-slate-200 text-slate-500' : 'bg-white';

  return <main className="mx-auto max-w-3xl space-y-4 p-4 text-slate-900">
    <h1 className="text-2xl font-bold text-blue-900">Покрокове розв’язання СЛАР</h1>
    <div className="flex gap-2">{(Object.keys(methods) as Method[]).map(k =>
      <button key={k} className={`${btn} ${k === method ? 'bg-blue-900 text-white' : ''}`}
        onClick={() => load(k, k === 'gauss' ? swap : dom)}>{methods[k]}</button>)}</div>
    <label className="block text-sm">Розширена матриця (рядок на рівняння, останнє число — вільний член)
      <textarea rows={4} className="block w-full rounded border p-2 font-mono" value={text} onChange={e => setText(e.target.value)} />
    </label>
    <div className="flex flex-wrap items-center gap-3">
      {method !== 'gauss' && <label>ε <input className="w-24 rounded border p-1" value={eps} onChange={e => setEps(e.target.value)} /></label>}
      <button className={btn} onClick={() => load(method, text)}>Застосувати</button>
      <button className={btn} disabled={!at} onClick={() => { setPlaying(false); setAt(at - 1); }}>Назад</button>
      <button className={btn} onClick={() => { if (at === last) setAt(0); setPlaying(!playing); }}>{playing ? 'Пауза' : 'Відтворити'}</button>
      <button className={btn} disabled={at === last} onClick={() => { setPlaying(false); setAt(at + 1); }}>Далі</button>
      <label>Затримка <input type="range" min="200" max="2000" step="100" value={delay} onChange={e => setDelay(+e.target.value)} /> {delay} мс</label>
    </div>
    <p role="alert" className="text-red-700">{error}</p>
    <p aria-live="polite" className="min-h-16 font-medium">Крок {at + 1} з {frames.length}. {fr.text}</p>
    <div className="overflow-x-auto"><table className="border-separate border-spacing-1 text-center tabular-nums">
      <tbody>{fr.m.map((r, i) => <tr key={i}>{r.map((v, j) =>
        <td key={j} className={`min-w-16 rounded p-2 transition-all duration-500 ${cell(i, j)} ${j === r.length - 1 ? 'border-l-4 border-blue-900' : ''}`}>{+v.toFixed(3)}</td>)}</tr>)}
      </tbody></table></div>
    {fr.x && <div className="flex flex-wrap gap-2">{fr.x.map((v, i) =>
      <div key={i} className={`rounded p-2 transition-colors duration-500 ${fr.row === i ? 'bg-amber-300' : 'bg-white'}`}>
        x{i + 1} = {Number.isNaN(v) ? '?' : +v.toFixed(5)}
        {fr.prev && <div className="text-xs text-slate-500">було {+fr.prev[i].toFixed(5)}</div>}
      </div>)}</div>}
  </main>;
}
