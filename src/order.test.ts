import { describe, expect, it } from 'vitest';
import { solvers, solve, type Solver } from './solvers';

const p = { f: (x: number, y: number) => y - 2 * Math.sin(x), x0: 0, y0: 2, X: 2 };
const exact = (x: number) => Math.exp(x) + Math.sin(x) + Math.cos(x);
const error = (s: Solver, n: number) =>
  Math.max(...solve(s, p, n).map((y, i) => Math.abs(y - exact((2 * i) / n))));
const ratio = (s: Solver, n: number) => error(s, n) / error(s, 2 * n);

describe('порядок точності: e(h)/e(h/2) → 2^p', () => {
  // дрібна сітка: на n = 5, 10, 20 асимптотика ще не досягнута (РК4 дає 13–14)
  it.each(solvers)('$name', s => {
    for (const n of [80, 160])
      expect(Math.abs(ratio(s, n) / 2 ** s.order - 1)).toBeLessThan(0.05);
  });

  it('виявляє крок h замість h/2 у k₂, k₃', () => {
    const broken: Solver = { ...solvers[2], step: (f, x, y, h) => {
      const k1 = f(x, y), k2 = f(x + h, y + h * k1);
      const k3 = f(x + h, y + h * k2), k4 = f(x + h, y + h * k3);
      return y + (h * (k1 + 2 * k2 + 2 * k3 + k4)) / 6;
    } };
    expect(ratio(broken, 80)).toBeLessThan(8);
  });
});
