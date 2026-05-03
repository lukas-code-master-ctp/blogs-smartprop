/**
 * @jest-environment node
 */
import { NextRequest } from 'next/server'

global.fetch = jest.fn()

process.env.OPENROUTER_API_KEY = 'test-key'
process.env.OPENROUTER_MODEL = 'google/gemini-2.5-flash-preview-05-20'

import { POST } from '@/app/api/generate/route'

const mockContent = {
  blog: {
    titulo: 'Test',
    meta_description: 'Test desc',
    slug: 'test',
    cuerpo: 'Body',
    bloque_smartprop: 'SP',
    cta: 'CTA',
  },
  instagram: { slides: ['S1', 'S2'], lineamiento_grafico: 'LG' },
  linkedin: { copy: 'LI', lineamiento_grafico: 'LG' },
  whatsapp: { copy: 'WA', lineamiento_grafico: 'LG' },
  story: { copy: 'ST', lineamiento_grafico: 'LG' },
}

function makeRequest(body: object) {
  return new NextRequest('http://localhost/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

describe('POST /api/generate', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('returns 400 when keyword is missing', async () => {
    const req = makeRequest({ audience: 'Corredores', angle: 'Educativo' })
    const res = await POST(req)
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.error).toBeTruthy()
  })

  it('returns 400 when audience is missing', async () => {
    const req = makeRequest({ keyword: 'test', angle: 'Educativo' })
    const res = await POST(req)
    expect(res.status).toBe(400)
  })

  it('returns 400 when angle is missing', async () => {
    const req = makeRequest({ keyword: 'test', audience: 'Corredores' })
    const res = await POST(req)
    expect(res.status).toBe(400)
  })

  it('returns 200 with content on successful OpenRouter response', async () => {
    ;(global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        choices: [{ message: { content: JSON.stringify(mockContent) } }],
      }),
    })

    const req = makeRequest({ keyword: 'test keyword', audience: 'Corredores', angle: 'Educativo' })
    const res = await POST(req)
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.content).toEqual(mockContent)
  })

  it('returns 502 when OpenRouter returns non-ok status', async () => {
    ;(global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 503,
      text: async () => 'Service Unavailable',
    })

    const req = makeRequest({ keyword: 'test', audience: 'Corredores', angle: 'Educativo' })
    const res = await POST(req)
    expect(res.status).toBe(502)
  })

  it('returns 502 when response JSON is invalid', async () => {
    ;(global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        choices: [{ message: { content: 'not valid json {{{' } }],
      }),
    })

    const req = makeRequest({ keyword: 'test', audience: 'Corredores', angle: 'Educativo' })
    const res = await POST(req)
    expect(res.status).toBe(502)
  })
})
