import { describe, expect, it } from 'vitest'
import { avisoIA, contenidoMixto, normalizarApiUrl, resolverApi } from './apiUrl'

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

describe('resolverApi (prioridad: localStorage > config.json > entorno)', () => {
  it('gana lo guardado con el engranaje', () => {
    expect(resolverApi('https://a.com/predecir', 'https://b.com', 'https://c.com')).toEqual({ url: 'https://a.com', origen: 'guardada' })
  })
  it('sin lo guardado, gana config.json', () => {
    expect(resolverApi(null, 'https://b.com/', 'https://c.com')).toEqual({ url: 'https://b.com', origen: 'config' })
    expect(resolverApi('  ', 'https://b.com', 'https://c.com')).toEqual({ url: 'https://b.com', origen: 'config' })
  })
  it('sin las dos anteriores, usa VITE_API_URL', () => {
    expect(resolverApi(null, null, 'https://c.com/predecir')).toEqual({ url: 'https://c.com', origen: 'entorno' })
    expect(resolverApi('', '/', 'https://c.com')).toEqual({ url: 'https://c.com', origen: 'entorno' })
  })
  it('sin ninguna devuelve vacío', () => {
    expect(resolverApi(null, null, undefined)).toEqual({ url: '', origen: null })
  })
})

describe('contenidoMixto', () => {
  it('sólo si la página es HTTPS y la API http://', () => {
    expect(contenidoMixto('http://api.com', 'https:')).toBe(true)
    expect(contenidoMixto('HTTP://api.com', 'https:')).toBe(true)
    expect(contenidoMixto('https://api.com', 'https:')).toBe(false)
    expect(contenidoMixto('http://api.com', 'http:')).toBe(false)
  })
})

describe('avisoIA', () => {
  const base = { url: 'https://api.com', origen: 'config' as const, cargando: false, protocoloPagina: 'https:', estado: 'esperando' as const }
  it('mientras carga config.json no avisa de que falta la URL', () => {
    expect(avisoIA({ ...base, url: '', origen: null, cargando: true })).toBeNull()
  })
  it('sin ninguna fuente avisa que se configure', () => {
    expect(avisoIA({ ...base, url: '', origen: null })).toMatch(/engranaje/)
  })
  it('avisa de contenido mixto', () => {
    expect(avisoIA({ ...base, url: 'http://api.com' })).toMatch(/contenido mixto/)
  })
  it('si la URL guardada falla, sugiere revisar el engranaje', () => {
    expect(avisoIA({ ...base, origen: 'guardada', estado: 'error' })).toMatch(/revisa la URL en el engranaje/)
  })
  it('si falla la de config.json, sugiere config.json', () => {
    expect(avisoIA({ ...base, estado: 'error' })).toMatch(/config.json/)
  })
  it('no avisa con todo bien ni con 422', () => {
    expect(avisoIA({ ...base, estado: 'ok' })).toBeNull()
    expect(avisoIA({ ...base, estado: 'rango' })).toBeNull()
  })
})
