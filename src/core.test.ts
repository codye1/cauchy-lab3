import { describe, expect, it } from 'vitest';
import { solvers, solve } from './solvers';
import { parse } from './parser';
import { bounds } from './scale';
import { gauss, iterate } from './frames';

const p = { f: (x: number, y: number) => y - 2 * Math.sin(x), x0: 0, y0: 2, X: 2 };
const exact = Math.exp(2) + Math.sin(2) + Math.cos(2);

describe('задача Коші', () => {
  it.each(solvers)('$name має заявлений порядок точності', s => {
    const err = (n: number) => Math.abs(solve(s, p, n)[n] - exact);
    expect(Math.log2(err(160) / err(320))).toBeCloseTo(s.order, 1);
  });

  it('стійкість методу Ейлера для y′ = −20y', () => {
    const q = { f: (_: number, y: number) => -20 * y, x0: 0, y0: 1, X: 1 };
    expect(solve(solvers[0], q, 5)[5]).toBeCloseTo(-243);
    expect(Math.abs(solve(solvers[0], q, 10)[10])).toBeCloseTo(1);
    expect(solve(solvers[0], q, 20)[20]).toBeCloseTo(0);
  });
});

describe('парсер і масштаб', () => {
  it('обчислює формулу з пріоритетами', () => {
    expect(parse('y - 2*sin(x)')(0, 2)).toBe(2);
    expect(parse('-2^2')(0, 0)).toBe(-4);
  });
  it('відхиляє сторонній код', () => {
    expect(() => parse('alert(1)')).toThrow();
  });
  it('знаходить межі великого набору без переповнення стека', () => {
    expect(bounds(Array.from({ length: 400000 }, (_, i) => i))).toEqual([0, 399999]);
  });
});

describe('СЛАР', () => {
  it('Гаусс з вибором головного елемента', () => {
    const x = gauss([[2, 1, -1, 8], [-3, -1, 2, -11], [-2, 1, 2, -3]]).at(-1)!.x!;
    [2, 3, -1].forEach((v, i) => expect(x[i]).toBeCloseTo(v));
  });
  it.each([false, true])('ітерації збігаються (Зейдель: %s)', seidel => {
    const m = [[10, -1, 2, 6], [-1, 11, -1, 25], [2, -1, 10, -11]];
    const x = iterate(m, seidel, 1e-8).at(-1)!.x!;
    m.forEach(r => expect(r[0] * x[0] + r[1] * x[1] + r[2] * x[2]).toBeCloseTo(r[3], 6));
  });
});
