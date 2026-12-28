// Shared ranking rule: equal scores share a rank and the next one is skipped (1, 1, 3).
// `rows` must already be sorted best first; `same` says when two rows are level.
export function withRanks<T>(rows: T[], same: (a: T, b: T) => boolean): (T & { rank: number })[] {
  const out: (T & { rank: number })[] = []
  rows.forEach((r, i) => {
    out.push({ ...r, rank: i > 0 && same(rows[i - 1], r) ? out[i - 1].rank : i + 1 })
  })
  return out
}
