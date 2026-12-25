// @ts-nocheck: number work on small records, written by a script from the workbench where the bird's life is made.
import { mix } from "./family";
export const TRAITS = {
 hardi: ['hardi', 'timide'],
 liant: ['sociable', 'solitaire'],
 joueur: ['joueur', 'sérieux'],
 soigneux: ['coquet', 'ébouriffé'],
 gourmand: ['gourmand', 'frugal'],
 bavard: ['chanteur', 'discret'],
 calme: ['placide', 'nerveux'],
 adroit: ['habile', 'maladroit']
};
const FEM = { frugal: 'frugale', hardi: 'hardie', joueur: 'joueuse', sérieux: 'sérieuse', coquet: 'coquette', ébouriffé: 'ébouriffée', gourmand: 'gourmande', chanteur: 'chanteuse', discret: 'discrète', nerveux: 'nerveuse', maladroit: 'maladroite' };
export function soul(r, mum, dad) {
 const c = {};
 for (const n in TRAITS) c[n] = Math.max(0.04, Math.min(0.96, mum && dad ? (r() < 0.5 ? mum : dad)[n] + (r() - 0.5) * 0.4 : 0.5 + (r() - 0.5) * (r() < 0.5 ? 1 : 0.5)));
 return c;
}
export const words = (c, she) => Object.keys(TRAITS).sort((a, b) => Math.abs(c[b] - 0.5) - Math.abs(c[a] - 0.5)).slice(0, 2).map(n => {
 const w = TRAITS[n][c[n] > 0.5 ? 0 : 1];
 return she ? FEM[w] ?? w : w;
});
export function body(r, mum, dad) {
 const from = n => mum && dad ? (r() < 0.5 ? mum : dad)[n] : 0,
  g = (n, s) => from(n) * 0.6 + (r() + r() - 1) * s;
 return {
  taille: g('taille', 0.055),
  rond: g('rond', 0.07),
  ton: g('ton', 0.1),
  queue: g('queue', 0.16),
  houppe: g('houppe', 0.4),
  bec: g('bec', 0.5),
  blanc: r() < (mum?.blanc || dad?.blanc ? 0.3 : 0.06) ? 1 + (r() * 3 | 0) : 0
 };
}
export const sizeOf = g => 1 + Math.max(-0.07, Math.min(0.07, g.taille));
export function shape(b, g, id) {
 const tone = (c, p) => 'ek'.includes(p) ? c : mix(c, g.ton > 0 ? '#c9b9a2' : '#0d0b12', Math.abs(g.ton) * 0.55);
 const layers = b.layers.map(([q, c, kind, a, w]) => {
  const p = q.toLowerCase();
  let n = a,
   col = tone(c, p);
  if (p === 't') n = a.map((v, i) => i % 2 ? v : 70 + (v - 70) * (1 + g.queue));
  if (p === 'b' && kind === 'ell') n = [a[0], a[1] + 0.4, a[2] * (1 + g.rond), a[3] * (1 + g.rond * 0.5)];
  if (p === 'm' && kind === 'line') n = a.map((v, i) => i % 2 ? 22 + (v - 22) * (1 + g.houppe) : v);
  if (p === 'k') col = mix(c, g.bec > 0 ? '#ff7a1a' : '#ffd64a', Math.min(0.45, Math.abs(g.bec) * 0.8));
  return w === undefined ? [q, col, kind, n] : [q, col, kind, n, w];
 });
 if (g.blanc) {
  const at = layers.findLastIndex(l => l[0] === 'W'),
   W = [['W', '#e9e4da', 'line', [66, 62, 80, 73], 3.2], ['W', '#e9e4da', 'line', [74, 61, 88, 72], 2.6]];
  layers.splice(at + 1, 0, ...W.slice(0, g.blanc));
  if (g.blanc > 1) {
   const f = layers.findIndex(l => l[0] === 'k');
   layers.splice(f, 0, ['F', '#e4ded2', 'ell', [46, 47, 5.5, 4]]);
  }
 }
 const vol = { ...b.vol };
 for (const k of ['c', 'r', 'k']) vol[k] = tone(vol[k], 'w');
 return {
  ...b,
  id: id ?? b.id,
  layers,
  vol,
  outline: tone(b.outline, 'b'),
  lid: b.lid && tone(b.lid, 'f')
 };
}
export const NEEDS = { faim: 1 / 170, sale: 1 / 300, fatigue: 1 / 420, seul: 1 / 200, ennui: 1 / 90 };
export const needs = r => Object.fromEntries(Object.keys(NEEDS).map(n => [n, 0.15 + r() * 0.45]));
