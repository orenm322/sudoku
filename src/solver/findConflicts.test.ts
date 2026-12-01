import { describe, expect, it } from 'vitest'
import { findConflicts } from './findConflicts'

describe('findConflicts', () => {
  it('flags every given in a box filled with the same number', () => {
    const givens = { 11: 1, 12: 1, 13: 1, 21: 1, 22: 1, 23: 1, 31: 1, 32: 1, 33: 1 }
    expect([...findConflicts(givens)].sort()).toEqual(Object.keys(givens).sort())
  })

  it('flags duplicates in a row, a column and a box', () => {
    expect([...findConflicts({ 11: 5, 19: 5 })].sort()).toEqual(['11', '19'])
    expect([...findConflicts({ 11: 5, 91: 5 })].sort()).toEqual(['11', '91'])
    expect([...findConflicts({ 11: 5, 33: 5 })].sort()).toEqual(['11', '33'])
  })

  it('returns nothing for a consistent puzzle', () => {
    expect(findConflicts({ 11: 5, 12: 3, 15: 7, 44: 5 }).size).toBe(0)
  })
})
