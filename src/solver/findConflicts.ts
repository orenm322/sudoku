import type { CellKey, Grid } from './sudoku'

/**
 * Input check that runs before the solver (it is not part of the algorithm).
 * Returns every given cell that shares its value with another given cell in
 * the same row, column or 3x3 box. The solver assumes the givens are
 * consistent, and with clashing givens it can backtrack for a very long time
 * before giving up.
 */
export function findConflicts(givens: Grid): Set<CellKey> {
  const conflicts = new Set<CellKey>()
  const groups = new Map<string, CellKey[]>()

  for (const [key, value] of Object.entries(givens)) {
    const row = Number(key[0])
    const col = Number(key[1])
    const box = Math.floor((row - 1) / 3) * 3 + Math.floor((col - 1) / 3)
    for (const unit of [`r${row}`, `c${col}`, `b${box}`]) {
      const id = `${unit}:${value}`
      const cells = groups.get(id) ?? []
      cells.push(key)
      groups.set(id, cells)
    }
  }

  for (const cells of groups.values()) {
    if (cells.length > 1) cells.forEach((key) => conflicts.add(key))
  }
  return conflicts
}
