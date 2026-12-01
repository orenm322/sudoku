/// <reference lib="webworker" />
import { solveSudoku, type Grid, type SolveResult } from './sudoku'

export interface SolveRequest {
  givens: Grid
}

export interface SolveResponse extends SolveResult {
  elapsedMs: number
}

self.onmessage = (e: MessageEvent<SolveRequest>) => {
  const start = performance.now()
  const result = solveSudoku(e.data.givens)
  const response: SolveResponse = { ...result, elapsedMs: performance.now() - start }
  self.postMessage(response)
}
