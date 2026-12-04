import { afterEach, describe, expect, it, vi } from 'vitest'
import { cargarConfigUrl } from './configJson'

const respuesta = (cuerpo: string, ok = true) => ({ ok, json: () => Promise.resolve(JSON.parse(cuerpo)) }) as Response

afterEach(() => vi.unstubAllGlobals())

describe('cargarConfigUrl', () => {
  it('lee apiUrl y pide sin caché', async () => {
    const f = vi.fn().mockResolvedValue(respuesta('{"apiUrl":"https://x.com"}'))
    vi.stubGlobal('fetch', f)
    expect(await cargarConfigUrl('/config.json')).toBe('https://x.com')
    expect(f).toHaveBeenCalledWith('/config.json', expect.objectContaining({ cache: 'no-store' }))
  })
  it('404, HTML, JSON sin apiUrl o error de red dan null sin lanzar', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respuesta('{}', false)))
    expect(await cargarConfigUrl('/config.json')).toBeNull()
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: () => Promise.reject(new SyntaxError('html')) }))
    expect(await cargarConfigUrl('/config.json')).toBeNull()
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respuesta('{"otro":1}')))
    expect(await cargarConfigUrl('/config.json')).toBeNull()
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respuesta('{"apiUrl":5}')))
    expect(await cargarConfigUrl('/config.json')).toBeNull()
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('red')))
    expect(await cargarConfigUrl('/config.json')).toBeNull()
  })
})
