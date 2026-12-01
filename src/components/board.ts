import type { CellKey } from '../solver/sudoku'

/** The 9 boxes (left to right, top to bottom), each listing its 9 cell keys row by row. */
export const BOXES: CellKey[][] = Array.from({ length: 9 }, (_, box) => {
  const b = Math.floor(box / 3)
  const a = box % 3
  const keys: CellKey[] = []
  for (let y = 1; y <= 3; y++)
    for (let x = 1; x <= 3; x++) keys.push(`${3 * b + y}${3 * a + x}`)
  return keys
})
