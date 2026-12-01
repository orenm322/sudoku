import { useEffect, useMemo, useRef, useState } from 'react'
import { InputGrid } from './components/InputGrid'
import { SolutionGrid } from './components/SolutionGrid'
import { Spinner } from './components/Spinner'
import { findConflicts } from './solver/findConflicts'
import type { CellKey, Grid } from './solver/sudoku'
import type { SolveRequest, SolveResponse } from './solver/solver.worker'

type Status = 'idle' | 'solving' | 'solved' | 'nosolution' | 'error'

function formatElapsed(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)} ms`
  const total = Math.floor(ms / 1000)
  const minutes = Math.floor(total / 60)
  const seconds = String(total % 60).padStart(2, '0')
  return `${minutes}:${seconds}`
}

export default function App() {
  const [givens, setGivens] = useState<Grid>({})
  const [solvedGivens, setSolvedGivens] = useState<Grid>({})
  const [status, setStatus] = useState<Status>('idle')
  const [result, setResult] = useState<Grid | null>(null)
  const [elapsedMs, setElapsedMs] = useState(0)
  const [liveMs, setLiveMs] = useState(0)
  const workerRef = useRef<Worker | null>(null)
  const conflicts = useMemo(() => findConflicts(givens), [givens])
  const [invalidInput, setInvalidInput] = useState(false)

  const stopWorker = () => {
    workerRef.current?.terminate()
    workerRef.current = null
  }

  // Terminate any running solve when the app unmounts.
  useEffect(() => stopWorker, [])

  // Live elapsed counter while the worker is busy.
  useEffect(() => {
    if (status !== 'solving') return
    const start = performance.now()
    const id = setInterval(() => setLiveMs(performance.now() - start), 250)
    return () => clearInterval(id)
  }, [status])

  const handleChange = (key: CellKey, value: number | null) => {
    setGivens((prev) => {
      const next = { ...prev }
      if (value === null) delete next[key]
      else next[key] = value
      return next
    })
    if (status === 'nosolution' || status === 'error') setStatus('idle')
  }

  const handleSolve = () => {
    stopWorker()
    setResult(null)
    // Clashing givens can never be solved, and the solver would backtrack for a very long time first.
    if (conflicts.size > 0) {
      setInvalidInput(true)
      setStatus('nosolution')
      return
    }
    setInvalidInput(false)
    const worker = new Worker(new URL('./solver/solver.worker.ts', import.meta.url), {
      type: 'module',
    })
    workerRef.current = worker
    worker.onmessage = (e: MessageEvent<SolveResponse>) => {
      setResult(e.data.grid)
      setElapsedMs(e.data.elapsedMs)
      setStatus(e.data.solved ? 'solved' : 'nosolution')
      stopWorker()
    }
    worker.onerror = () => {
      setStatus('error')
      stopWorker()
    }
    setSolvedGivens(givens)
    setLiveMs(0)
    setStatus('solving')
    worker.postMessage({ givens } satisfies SolveRequest)
  }

  const handleCancel = () => {
    stopWorker()
    setStatus('idle')
  }

  const handleReset = () => {
    stopWorker()
    setGivens({})
    setResult(null)
    setStatus('idle')
  }

  const solving = status === 'solving'

  return (
    <main className="app">
      <section className="panel">
        <h1>Sudoku Solver</h1>
        <p>
          <b>Instructions:</b> Input the Sudoku puzzle as it's given to you, then click Solve to see
          the solution.
        </p>
        <InputGrid givens={givens} conflicts={conflicts} disabled={solving} onChange={handleChange} />
        <div className="actions">
          {solving ? (
            <button type="button" onClick={handleCancel}>
              Cancel
            </button>
          ) : (
            <button type="button" className="primary" onClick={handleSolve}>
              Solve
            </button>
          )}
          <button type="button" onClick={handleReset}>
            Reset
          </button>
        </div>
      </section>

      <section className="panel">
        <h3>The Solution:</h3>
        {status === 'idle' && <p className="muted">Enter a puzzle and click Solve.</p>}
        {solving && <Spinner label={`Solving… ${formatElapsed(liveMs)}`} />}
        {status === 'solved' && result && (
          <>
            <SolutionGrid grid={result} givens={solvedGivens} />
            <p>Time elapsed {formatElapsed(elapsedMs)}</p>
          </>
        )}
        {status === 'nosolution' && (
          <>
            <p>No Solution!</p>
            {invalidInput && (
              <p className="muted">
                Some numbers in the puzzle repeat in the same row, column or box (highlighted).
              </p>
            )}
          </>
        )}
        {status === 'error' && <p>Something went wrong while solving.</p>}
      </section>

      <footer>
        <b>By Oren Mordechai</b>
      </footer>
    </main>
  )
}
