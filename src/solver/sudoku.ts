/**
 * Sudoku solver: a direct TypeScript port of the original sudoku.php.
 *
 * The algorithm is intentionally unchanged: same candidate pruning
 * (setInitialPuzzle), same row-major field walk (getNextField), same
 * conflict check (validate) and same recursive backtracking (solve).
 *
 * The only structural difference is that PHP's globals ($sd, $new_grid,
 * $orig_fields) live in a per-solve `State` object, so each call to
 * solveSudoku() starts clean.
 */

/** Cell key: row digit followed by column digit, e.g. "11" .. "99". */
export type CellKey = string

/** Puzzle input / solution output: cell key -> digit 1..9. */
export type Grid = Record<CellKey, number>

export interface SolveResult {
  solved: boolean
  grid: Grid
}

export class Sudoku {
  key: CellKey
  val: number | null
  row = 0
  col = 0
  section = 0
  locked: 'Y' | 'N'
  poss_vals: number[] = []

  constructor(p_key: CellKey, p_locked: 'Y' | 'N', p_val: number | null) {
    this.key = p_key
    this.locked = p_locked
    this.val = p_val
    this.setRow()
    this.setCol()
    this.setSection()
  }

  setRow() {
    this.row = Number(this.key[0]) // using first character in string or key value
  }

  setCol() {
    this.col = Number(this.key[1]) // using second character in string or key value
  }

  setSection() {
    let temp_row = Math.floor(this.row / 3)
    if (this.row % 3 === 0) temp_row--

    this.section = temp_row * 3 + Math.ceil(this.col / 3) // calculate which of the 9 boxes this field belongs to
  }
}

interface State {
  /** Maps keep insertion order like PHP arrays (delete + set re-appends at the end). */
  sd: Map<CellKey, Sudoku>
  new_grid: Map<CellKey, number>
  orig_fields: CellKey[]
}

function checkConflict(sd1: Sudoku, sd2: Sudoku): boolean {
  if (
    sd1.row === sd2.row ||
    sd1.col === sd2.col ||
    sd1.section === sd2.section
  )
    // compares two fields and checks if they are related and could cause conflict with same values assigned
    return true
  else return false // the fields are not related to each other; so no conflict with their values
}

function validate(state: State, row: number, col: number): boolean {
  const { new_grid, sd } = state
  const curr_key = `${row}${col}`
  for (const [temp_key, temp_value] of new_grid) {
    if (curr_key !== temp_key && sd.get(temp_key)!.locked === 'N') {
      const check_yn = checkConflict(sd.get(curr_key)!, sd.get(temp_key)!)
      if (check_yn === true && new_grid.get(curr_key) === temp_value)
        // both fields have same row, column or section & they both have the same value; value for current key is not valid
        return false
    }
  }
  return true // value for current key does not have any conflicts with previous values, so it returns true
}

function getNextField(state: State, row: number, col: number): Sudoku | '' {
  const { sd, new_grid } = state
  if (new_grid.has(`${row}${col}`)) {
    // field was already assigned; need to determine the next field to solve for
    if (col === 9)
      if (row === 9) {
        return '' // assume solved
      } else return getNextField(state, row + 1, 1) // recursive call; go to new row, first column
    else return getNextField(state, row, col + 1) // recursive call; go to same row, next column
  } else {
    return sd.get(`${row}${col}`)! // field was not assigned; this will be the next field to solve for
  }
}

function solve(state: State, row: number, col: number): boolean {
  const { new_grid, sd } = state
  const key = `${row}${col}`

  let solved = false
  const temp_vals = sd.get(key)!.poss_vals
  const cnt = temp_vals.length

  for (let c = 0; c < cnt && solved === false; c++) {
    new_grid.set(key, temp_vals[c])
    sd.get(key)!.val = temp_vals[c]
    const valid_yn = validate(state, row, col)
    if (valid_yn === true) {
      const next_field = getNextField(state, row, col)
      if (next_field === '') {
        solved = true
      } else {
        const new_row = next_field.row
        const new_col = next_field.col
        solved = solve(state, new_row, new_col) // recursive function call
      }
    }
    if (solved === false) {
      new_grid.delete(key)
      sd.get(key)!.val = null
    }
  }

  return solved
}

function setInitialPuzzle(state: State) {
  // in order to speed up solving the solution; we will only check values for each field that does not already conflict with the initial board
  const { sd, orig_fields } = state
  for (const field of sd.values()) {
    const poss_vals: number[] = []
    if (field.locked === 'N') {
      // no value assigned
      const used_vals: number[] = []
      for (const key of orig_fields) {
        if (
          checkConflict(field, sd.get(key)!) &&
          used_vals.includes(sd.get(key)!.val as number) === false
        ) {
          used_vals.push(sd.get(key)!.val as number) // assign the value the field cannot be
        }
      }
      for (let x = 1; x <= 9; x++) {
        if (used_vals.includes(x) === false) poss_vals.push(x) // assign the possible value for that field
      }
    }

    field.poss_vals = poss_vals // save possible values
  }
}

/**
 * Cell keys in the same order the original sudoku.html form submitted them
 * (box by box, left to right, top to bottom), so iteration order matches PHP.
 */
export const FORM_ORDER: CellKey[] = (() => {
  const keys: CellKey[] = []
  for (let b = 0; b < 3; b++)
    for (let a = 0; a < 3; a++)
      for (let y = 1; y <= 3; y++)
        for (let x = 1; x <= 3; x++) keys.push(`${3 * b + y}${3 * a + x}`)
  return keys
})()

/** Entry point: equivalent to the `if(isset($_POST['submitted']))` block in sudoku.php. */
export function solveSudoku(givens: Grid): SolveResult {
  const state: State = { sd: new Map(), new_grid: new Map(), orig_fields: [] }

  for (const key of FORM_ORDER) {
    const value = givens[key]
    let locked: 'Y' | 'N'
    let val: number | null
    if (value !== undefined) {
      state.orig_fields.push(key)
      state.new_grid.set(key, value)
      locked = 'Y' // part of original puzzle
      val = value
    } else {
      locked = 'N'
      val = null
    }
    state.sd.set(key, new Sudoku(key, locked, val))
  }

  setInitialPuzzle(state)
  const next_field = getNextField(state, 1, 1)
  // Guard (not part of the algorithm): a fully filled board has nothing to solve.
  // The PHP version would error here.
  const ret =
    next_field === '' ? true : solve(state, next_field.row, next_field.col)

  return { solved: ret, grid: Object.fromEntries(state.new_grid) }
}
