import { buildSystemPrompt, buildUserPrompt } from '@/lib/prompt'

describe('buildSystemPrompt', () => {
  it('returns a non-empty string', () => {
    const prompt = buildSystemPrompt()
    expect(typeof prompt).toBe('string')
    expect(prompt.length).toBeGreaterThan(100)
  })

  it('contains brand voice instructions', () => {
    const prompt = buildSystemPrompt()
    expect(prompt).toContain('SmartProp')
    expect(prompt).toContain('Problema primero')
    expect(prompt).toContain('JSON')
  })

  it('contains restrictions', () => {
    const prompt = buildSystemPrompt()
    expect(prompt).toContain('NO inventar')
  })
})

describe('buildUserPrompt', () => {
  it('interpolates all input fields', () => {
    const prompt = buildUserPrompt({
      keyword: 'certificado de dominio vigente',
      audience: 'Corredores',
      angle: 'Guía práctica',
    })
    expect(prompt).toContain('certificado de dominio vigente')
    expect(prompt).toContain('Corredores')
    expect(prompt).toContain('Guía práctica')
  })
})
