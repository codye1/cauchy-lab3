import { solve, type Problem, type Solver } from './solvers.ts';
export function run(s: Solver, p: Problem, n: number, exact?: (x: number) => number) {
  const xs = Array.from({ length: n + 1 }, (_, i) => p.x0 + (i * (p.X - p.x0)) / n);
  const reps = n > 1000 ? 1 : 500;
  const t = performance.now();
  let ys: number[] = [];
  for (let i = 0; i < reps; i++) ys = solve(s, p, n);
  const time = (performance.now() - t) / reps;
  const err = exact ? ys.map((y, i) => Math.abs(y - exact(xs[i]))) : undefined;
  return { s, n, xs, ys, err, time,
    max: err?.reduce((a, b) => Math.max(a, b), 0), end: err?.[n] };
}
