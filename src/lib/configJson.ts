/** Lee {"apiUrl": "..."} de config.json. Cualquier fallo (404, HTML, JSON roto, red) da null, sin ruido. */
export async function cargarConfigUrl(url: string, signal?: AbortSignal): Promise<string | null> {
  try {
    const res = await fetch(url, { cache: 'no-store', signal })
    if (!res.ok) return null
    const datos: unknown = await res.json()
    if (typeof datos !== 'object' || datos === null) return null
    const apiUrl = (datos as Record<string, unknown>).apiUrl
    return typeof apiUrl === 'string' ? apiUrl : null
  } catch {
    return null
  }
}
