import { describe, expect, it } from 'vitest'
import { solveSudoku, type Grid } from './sudoku'

/** Parse an 81-char row-major string (0 = blank) into a givens grid. */
function parse(puzzle: string): Grid {
  const grid: Grid = {}
  for (let i = 0; i < 81; i++) {
    const ch = puzzle[i]
    if (ch !== '0') grid[`${Math.floor(i / 9) + 1}${(i % 9) + 1}`] = Number(ch)
  }
  return grid
}

function serialize(grid: Grid): string {
  let out = ''
  for (let r = 1; r <= 9; r++) for (let c = 1; c <= 9; c++) out += grid[`${r}${c}`]
  return out
}

// Expected outputs captured from the original sudoku.php (PHP 8.3) before it was removed.
const fixtures = [
  {
    name: 'easy',
    puzzle: '530070000600195000098000060800060003400803001700020006060000280000419005000080079',
    solution: '534678912672195348198342567859761423426853791713924856961537284287419635345286179',
  },
  {
    name: 'hard (Arto Inkala)',
    puzzle: '800000000003600000070090200050007000000045700000100030001000068008500010090000400',
    solution: '812753649943682175675491283154237896369845721287169534521974368438526917796318452',
  },
]

describe('solveSudoku matches the original PHP solver', () => {
  for (const { name, puzzle, solution } of fixtures) {
    it(`solves the ${name} puzzle`, () => {
      const result = solveSudoku(parse(puzzle))
      expect(result.solved).toBe(true)
      expect(serialize(result.grid)).toBe(solution)
    })
  }

  it('reports no solution when a cell has no candidates', () => {
    const result = solveSudoku(
      parse('123456780000000009000000000000000000000000000000000000000000000000000000000000000'),
    )
    expect(result.solved).toBe(false)
  })

  it('treats an already-full board as solved without erroring', () => {
    const solution = fixtures[0].solution
    const result = solveSudoku(parse(solution))
    expect(result.solved).toBe(true)
    expect(serialize(result.grid)).toBe(solution)
  })
})
