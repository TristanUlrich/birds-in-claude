// The bird over the whole window: when it leaves the message box for a turn, it is seen crossing far behind
// the conversation, from one side of the window to the other. An experiment, off unless asked for (/bird sky).
// The place it lives in is cut fourteen rows above the message box by the app; the backdrop is not.
import { draw, keyOf, steps, REST, type Bird } from './boule'

/** How long a crossing lasts, in seconds. */
export const CROSSING = 7
const WINGS = [1.15, 0.45, -0.55, 0.2]
const made = new Map<string, string>()
function frames(b: Bird, u: number): string {
  const key = `${b.id}|${u}`, had = made.get(key)
  if (had) return had
  const seen = new Set<string>()
  const out = WINGS.map((flap, i) => {
    const pose = steps({ ...REST, tail: b.q + 0.1, fly: 1, flap, lean: 0.14, ft: 0.06, rentre: 1, fan: 0.15 }, u); seen.add(keyOf(pose))
    const { x, y, rects, pal } = draw(b, pose, u, 1, 3), by = new Map<number, string>()
    for (let k = 0; k < rects.length; k += 5) by.set(rects[k + 4]!, (by.get(rects[k + 4]!) ?? '') + `M${x + rects[k]!} ${y + rects[k + 1]!}h${rects[k + 2]}v${rects[k + 3]}h-${rects[k + 2]}z`)
    return `<g class="w w${i}">${[...by].map(([c, d]) => `<path fill="${pal[c]}" d="${d}"/>`).join('')}</g>`
  }).join('')
  if (made.size > 6) made.clear()
  made.set(key, out)
  return out
}
/** The scene: empty between two crossings, so nothing moves at rest. `n` counts the crossings, `right`: towards the right. */
export function scene(b: Bird | undefined, n: number, right: boolean, u = 0.62): string {
  if (!b || !n) return '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%"></svg>'
  const from = right ? '-8vw' : '108vw', to = right ? '108vw' : '-8vw'
  const heights = [[74, 24, 40, 9, 22], [60, 12, 30, 16, 6], [82, 40, 14, 26, 10]][n % 3]!
  const y = heights.map((h, i) => `${i * 25}%{transform:translateY(${h}vh)}`).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%"><style>`
    + `@keyframes sx{from{transform:translateX(${from})}to{transform:translateX(${to})}}@keyframes sy{${y}}`
    + `@keyframes sw{0%{opacity:1}25%{opacity:0}100%{opacity:0}}`
    + `.x{transform:translateX(${to});animation:sx ${CROSSING}s linear both}.y{animation:sy ${CROSSING}s ease-in-out both}`
    + `.w{opacity:0;animation:sw .4s step-end infinite}.w1{animation-delay:-.3s}.w2{animation-delay:-.2s}.w3{animation-delay:-.1s}`
    + `</style><g class="x"><g class="y"><g transform="scale(${right ? -0.5 : 0.5} 0.5)" shape-rendering="crispEdges">${frames(b, u)}</g></g></g></svg>`
}
