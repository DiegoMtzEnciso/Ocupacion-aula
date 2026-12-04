import { describe, expect, it } from 'vitest'
import { normalizarApiUrl, resolverApiUrl } from './apiUrl'

describe('normalizarApiUrl', () => {
  it('quita espacios y "/" finales', () => {
    expect(normalizarApiUrl('  https://api.ejemplo.com/// ')).toBe('https://api.ejemplo.com')
  })
  it('quita un /predecir sobrante', () => {
    expect(normalizarApiUrl('https://api.ejemplo.com/predecir')).toBe('https://api.ejemplo.com')
    expect(normalizarApiUrl('https://api.ejemplo.com/predecir/')).toBe('https://api.ejemplo.com')
    expect(normalizarApiUrl('https://api.ejemplo.com/v1/Predecir')).toBe('https://api.ejemplo.com/v1')
  })
  it('deja intacta una URL limpia y vacía da vacío', () => {
    expect(normalizarApiUrl('https://api.ejemplo.com')).toBe('https://api.ejemplo.com')
    expect(normalizarApiUrl('   ')).toBe('')
  })
})

describe('resolverApiUrl', () => {
  it('prioriza lo guardado sobre la variable de entorno', () => {
    expect(resolverApiUrl('https://a.com/predecir', 'https://b.com')).toBe('https://a.com')
  })
  it('usa el entorno si no hay nada guardado', () => {
    expect(resolverApiUrl(null, 'https://b.com/')).toBe('https://b.com')
    expect(resolverApiUrl('', 'https://b.com')).toBe('https://b.com')
  })
  it('devuelve vacío si no hay ninguna', () => {
    expect(resolverApiUrl(null, undefined)).toBe('')
  })
})
