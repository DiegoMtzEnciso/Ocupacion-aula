import { describe, expect, it } from 'vitest'
import { estadoSensor, formatoNumero, limitesEje, tendencia } from './sensores'

describe('estadoSensor', () => {
  it('es óptimo dentro del rango, extremos incluidos', () => {
    expect(estadoSensor(20, 20, 25)).toBe('optimo')
    expect(estadoSensor(22.5, 20, 25)).toBe('optimo')
    expect(estadoSensor(25, 20, 25)).toBe('optimo')
  })
  it('es alerta fuera del rango', () => {
    expect(estadoSensor(19.9, 20, 25)).toBe('alerta')
    expect(estadoSensor(25.1, 20, 25)).toBe('alerta')
    expect(estadoSensor(801, 400, 800)).toBe('alerta')
  })
})

describe('tendencia', () => {
  it('compara con el promedio de las lecturas previas', () => {
    expect(tendencia(24, [23, 23, 23], 0.2)).toBe('sube')
    expect(tendencia(22, [23, 23, 23], 0.2)).toBe('baja')
    expect(tendencia(23.1, [23, 23, 23], 0.2)).toBe('estable')
  })
  it('el umbral es exclusivo y sin previas es estable', () => {
    expect(tendencia(23.2, [23], 0.2)).toBe('estable')
    expect(tendencia(23, [], 0.2)).toBe('estable')
  })
  it('usa el umbral de cada sensor', () => {
    expect(tendencia(650, [600, 640, 620], 20)).toBe('sube')
    expect(tendencia(630, [620, 625, 635], 20)).toBe('estable')
  })
})

describe('formatoNumero', () => {
  it('fija decimales como el filtro number de AngularJS', () => {
    expect(formatoNumero(23.456, 1)).toBe('23.5')
    expect(formatoNumero(23, 1)).toBe('23.0')
    expect(formatoNumero(1234.4, 0)).toBe('1,234')
  })
})

describe('limitesEje', () => {
  it('mantiene el eje fijo si los valores caben', () => {
    expect(limitesEje([20, 25], 15, 35)).toEqual({ min: 15, max: 35 })
  })
  it('amplía el eje si un valor se sale', () => {
    expect(limitesEje([12.3, 40.2], 15, 35)).toEqual({ min: 12, max: 41 })
  })
  it('sin valores devuelve el eje fijo', () => {
    expect(limitesEje([], 0, 100)).toEqual({ min: 0, max: 100 })
  })
})
