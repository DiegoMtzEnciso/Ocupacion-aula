import { describe, expect, it } from 'vitest'
import { aPorcentaje, armarPeticion, parseRespuesta, parseTelemetria } from './telemetria'

describe('parseTelemetria', () => {
  it('mapea ldr_pct a iluminacion_pct', () => {
    const r = parseTelemetria('{"temperatura_c":23.5,"humedad_pct":50,"ldr_pct":61,"co2_ppm":700,"ldr_raw":2000,"pot_raw":1000}')
    expect(r).toEqual({ temperatura_c: 23.5, humedad_pct: 50, iluminacion_pct: 61, co2_ppm: 700, ldr_raw: 2000, pot_raw: 1000 })
  })
  it('ignora JSON inválido y no objetos', () => {
    expect(parseTelemetria('no es json')).toBeNull()
    expect(parseTelemetria('42')).toBeNull()
    expect(parseTelemetria('[1,2]')).toBeNull()
    expect(parseTelemetria('null')).toBeNull()
    expect(parseTelemetria('{"otro":1}')).toBeNull()
  })
  it('descarta campos no numéricos', () => {
    expect(parseTelemetria('{"temperatura_c":"x","co2_ppm":500}')).toEqual({ co2_ppm: 500 })
  })
})

describe('armarPeticion', () => {
  it('devuelve null si falta alguno de los 4 principales', () => {
    expect(armarPeticion({ temperatura_c: 1, humedad_pct: 1, iluminacion_pct: 1 })).toBeNull()
    expect(armarPeticion({})).toBeNull()
  })
  it('completa con datos presentes', () => {
    expect(armarPeticion({ temperatura_c: 1, humedad_pct: 2, iluminacion_pct: 3, co2_ppm: 4, ldr_raw: 5, pot_raw: 6 })).toEqual({
      temperatura_c: 1, humedad_pct: 2, iluminacion_pct: 3, co2_ppm: 4, ldr_raw: 5, pot_raw: 6,
    })
  })
})

describe('parseRespuesta / aPorcentaje', () => {
  it('valida la forma de la respuesta', () => {
    expect(parseRespuesta({ occupancy: 1, ocupado: true, estado: 'Ocupada', probabilidad: 0.874 })).toEqual({
      ocupado: true, estado: 'Ocupada', probabilidad: 0.874,
    })
    expect(parseRespuesta({ ocupado: true })).toBeNull()
    expect(parseRespuesta(null)).toBeNull()
  })
  it('redondea y acota el porcentaje', () => {
    expect(aPorcentaje(0.874)).toBe(87)
    expect(aPorcentaje(0)).toBe(0)
    expect(aPorcentaje(1.2)).toBe(100)
    expect(aPorcentaje(-0.1)).toBe(0)
  })
})
