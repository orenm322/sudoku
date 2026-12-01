import type { Grid } from '../solver/sudoku'
import { BOXES } from './board'

interface Props {
  grid: Grid
  givens: Grid
}

export function SolutionGrid({ grid, givens }: Props) {
  return (
    <div className="board" role="grid" aria-label="Solution">
      {BOXES.map((keys, i) => (
        <div className="box" key={i}>
          {keys.map((key) => (
            // Bold marks a field that was part of the original puzzle
            <div key={key} className={givens[key] !== undefined ? 'cell given' : 'cell'}>
              {grid[key]}
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}
