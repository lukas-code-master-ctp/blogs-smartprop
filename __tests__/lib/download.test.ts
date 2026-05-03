import { formatForDownload } from '@/lib/download'
import type { GeneratedContent } from '@/lib/types'

const mockContent: GeneratedContent = {
  blog: {
    titulo: 'Título de prueba',
    meta_description: 'Meta description de prueba',
    slug: 'titulo-de-prueba',
    cuerpo: 'Cuerpo del artículo de prueba',
    bloque_smartprop: 'Bloque SmartProp de prueba',
    cta: 'Regístrate gratis',
  },
  instagram: {
    slides: ['Slide 1', 'Slide 2', 'Slide 3'],
    lineamiento_grafico: 'Lineamiento Instagram',
  },
  linkedin: {
    copy: 'Copy de LinkedIn',
    lineamiento_grafico: 'Lineamiento LinkedIn',
  },
  whatsapp: {
    copy: 'Copy de WhatsApp',
    lineamiento_grafico: 'Lineamiento WhatsApp',
  },
  story: {
    copy: 'Copy de Story',
    lineamiento_grafico: 'Lineamiento Story',
  },
}

describe('formatForDownload', () => {
  it('returns a string', () => {
    expect(typeof formatForDownload(mockContent)).toBe('string')
  })

  it('includes the blog title', () => {
    const result = formatForDownload(mockContent)
    expect(result).toContain('Título de prueba')
  })

  it('includes all social channels', () => {
    const result = formatForDownload(mockContent)
    expect(result).toContain('INSTAGRAM')
    expect(result).toContain('LINKEDIN')
    expect(result).toContain('WHATSAPP')
    expect(result).toContain('STORY')
  })

  it('numbers the Instagram slides', () => {
    const result = formatForDownload(mockContent)
    expect(result).toContain('Slide 1:')
    expect(result).toContain('Slide 2:')
    expect(result).toContain('Slide 3:')
  })

  it('includes graphic guidelines for each channel', () => {
    const result = formatForDownload(mockContent)
    expect(result).toContain('Lineamiento Instagram')
    expect(result).toContain('Lineamiento LinkedIn')
    expect(result).toContain('Lineamiento WhatsApp')
    expect(result).toContain('Lineamiento Story')
  })
})
