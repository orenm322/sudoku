import type { ChangeEvent } from 'react'
import type { CellKey, Grid } from '../solver/sudoku'
import { BOXES } from './board'

interface Props {
  givens: Grid
  conflicts: Set<CellKey>
  disabled: boolean
  onChange: (key: CellKey, value: number | null) => void
}

export function InputGrid({ givens, conflicts, disabled, onChange }: Props) {
  const handle = (key: CellKey) => (e: ChangeEvent<HTMLInputElement>) => {
    const ch = e.target.value.slice(-1)
    if (ch === '') onChange(key, null)
    else if (/^[1-9]$/.test(ch)) onChange(key, Number(ch))
  }

  return (
    <div className="board" role="grid" aria-label="Puzzle input">
      {BOXES.map((keys, i) => (
        <div className="box" key={i}>
          {keys.map((key) => (
            <input
              key={key}
              className={conflicts.has(key) ? 'cell conflict' : 'cell'}
              aria-invalid={conflicts.has(key) || undefined}
              inputMode="numeric"
              autoComplete="off"
              aria-label={`Row ${key[0]}, column ${key[1]}`}
              value={givens[key] ?? ''}
              disabled={disabled}
              onChange={handle(key)}
              onFocus={(e) => e.target.select()}
            />
          ))}
        </div>
      ))}
    </div>
  )
}
