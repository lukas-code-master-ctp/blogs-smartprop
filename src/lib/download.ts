import type { GeneratedContent } from './types'

export function formatForDownload(content: GeneratedContent): string {
  const { blog, instagram, linkedin, whatsapp, story } = content
  const divider = '\n' + '='.repeat(60) + '\n'

  const lines: string[] = [
    '='.repeat(60),
    'SMARTPROP — CONTENIDO GENERADO',
    '='.repeat(60),
    '',
    '## BLOG',
    '',
    `TÍTULO: ${blog.titulo}`,
    `META DESCRIPTION: ${blog.meta_description}`,
    `SLUG: /${blog.slug}`,
    '',
    '--- ARTÍCULO ---',
    blog.cuerpo,
    '',
    '--- BLOQUE SMARTPROP ---',
    blog.bloque_smartprop,
    '',
    '--- CTA ---',
    blog.cta,
    divider,
    '## INSTAGRAM (CARRUSEL)',
    '',
    ...instagram.slides.map((slide, i) => `Slide ${i + 1}: ${slide}`),
    '',
    `Lineamiento gráfico: ${instagram.lineamiento_grafico}`,
    divider,
    '## LINKEDIN',
    '',
    linkedin.copy,
    '',
    `Lineamiento gráfico: ${linkedin.lineamiento_grafico}`,
    divider,
    '## WHATSAPP',
    '',
    whatsapp.copy,
    '',
    `Lineamiento gráfico: ${whatsapp.lineamiento_grafico}`,
    divider,
    '## STORY IG',
    '',
    story.copy,
    '',
    `Lineamiento gráfico: ${story.lineamiento_grafico}`,
  ]

  return lines.join('\n')
}

export function triggerDownload(
  content: GeneratedContent,
  filename = 'smartprop-contenido.txt',
): void {
  const text = formatForDownload(content)
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
