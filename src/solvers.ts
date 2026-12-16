export type F = (x: number, y: number) => number;
export interface Solver {
  id: string; name: string; order: number; color: string;
  step(f: F, x: number, y: number, h: number): number;
}
// Strategy: новий метод = новий об'єкт у масиві, інтерфейс не змінюється
export const solvers: Solver[] = [
  { id: 'euler', name: 'Ейлер', order: 1, color: '#d1495b',
    step: (f, x, y, h) => y + h * f(x, y) },
  { id: 'heun', name: 'Хойн', order: 2, color: '#2e8b57',
    step: (f, x, y, h) => {
      const k1 = f(x, y), k2 = f(x + h, y + h * k1);
      return y + (h * (k1 + k2)) / 2;
    } },
  { id: 'rk4', name: 'РК4', order: 4, color: '#2457c5',
    step: (f, x, y, h) => {
      const k1 = f(x, y), k2 = f(x + h / 2, y + (h * k1) / 2);
      const k3 = f(x + h / 2, y + (h * k2) / 2), k4 = f(x + h, y + h * k3);
      return y + (h * (k1 + 2 * k2 + 2 * k3 + k4)) / 6;
    } },
];
export interface Problem { f: F; x0: number; y0: number; X: number }
export function solve(s: Solver, p: Problem, n: number) {
  const h = (p.X - p.x0) / n, ys = [p.y0];
  for (let i = 0; i < n; i++) {
    const y = s.step(p.f, p.x0 + i * h, ys[i], h);
    if (!Number.isFinite(y) || Math.abs(y) > 1e100)
      throw new Error(`${s.name}: розбіжність або область визначення, x = ${p.x0 + i * h}`);
    ys.push(y);
  }
  return ys;
}
