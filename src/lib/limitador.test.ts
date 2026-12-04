import { describe, expect, it } from 'vitest'
import { puedeConsultar } from './limitador'

describe('puedeConsultar', () => {
  it('permite la primera consulta', () => {
    expect(puedeConsultar(1000, null, false, 5000)).toBe(true)
  })
  it('bloquea antes de cumplirse el intervalo', () => {
    expect(puedeConsultar(5999, 1000, false, 5000)).toBe(false)
  })
  it('permite al cumplirse el intervalo', () => {
    expect(puedeConsultar(6000, 1000, false, 5000)).toBe(true)
  })
  it('nunca permite dos en paralelo', () => {
    expect(puedeConsultar(60000, 1000, true, 5000)).toBe(false)
    expect(puedeConsultar(1000, null, true, 5000)).toBe(false)
  })
})
