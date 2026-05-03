# SmartProp Blog Generator Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an internal Next.js web app that generates SmartProp blog articles and social media content via OpenRouter (Gemini 2.5 Flash).

**Architecture:** Single-page Next.js 14 App Router app. A server-side API route (`/api/generate`) calls OpenRouter with a branded system prompt, returning structured JSON. The frontend renders results in a tabbed UI with copy/download controls. No storage, no auth.

**Tech Stack:** Next.js 14 (App Router), TypeScript, Tailwind CSS, OpenRouter API (`google/gemini-2.5-flash-preview-05-20`), Jest + React Testing Library

---

## File Map

| File | Responsibility |
|------|----------------|
| `src/app/layout.tsx` | Root layout, `<html lang="es">`, metadata |
| `src/app/page.tsx` | Main page — manages state, wires InputForm + ResultsTabs |
| `src/app/api/generate/route.ts` | POST handler — validates input, calls OpenRouter, returns `GeneratedContent` |
| `src/components/ContentSection.tsx` | Single labelled content block with copy-to-clipboard button |
| `src/components/InputForm.tsx` | Form: pillar selector, keyword, audience, angle, submit |
| `src/components/ResultsTabs.tsx` | Tabbed results (Blog / Instagram / LinkedIn / WhatsApp / Story) + download-all |
| `src/lib/types.ts` | TypeScript interfaces: `GeneratedContent`, `FormInput`, `PillarArticle`, `GenerateRequest`, `GenerateResponse` |
| `src/lib/pillars.ts` | 12 pillar article definitions (id, title, keyword, audience, angle) |
| `src/lib/prompt.ts` | `buildSystemPrompt()` and `buildUserPrompt(input)` |
| `src/lib/download.ts` | `formatForDownload(content)` and `triggerDownload(content)` |
| `__tests__/lib/prompt.test.ts` | Unit tests for prompt builders |
| `__tests__/lib/download.test.ts` | Unit tests for download formatter |
| `__tests__/api/generate.test.ts` | API route tests with mocked fetch |
| `__tests__/components/ContentSection.test.tsx` | Component render + copy tests |
| `__tests__/components/InputForm.test.tsx` | Form interaction tests |
| `.env.local` | `OPENROUTER_API_KEY` and `OPENROUTER_MODEL` |

---

## Task 1: Project Setup

**Files:**
- Create: all root config files (via CLI)
- Create: `jest.config.js`
- Create: `jest.setup.ts`
- Create: `.env.local`

- [ ] **Step 1: Initialize Next.js project**

From `C:\Users\lukas\Desktop\Claude_Code\Blogs SmartProp`, run:

```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --no-git
```

When prompted interactively, accept all defaults. The `--no-git` flag skips git init since this is an existing directory.

- [ ] **Step 2: Install Jest and React Testing Library**

```bash
npm install --save-dev jest jest-environment-jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event @types/jest ts-jest
```

- [ ] **Step 3: Create `jest.config.js`**

```js
// jest.config.js
const nextJest = require('next/jest')

const createJestConfig = nextJest({ dir: './' })

const customJestConfig = {
  testEnvironment: 'jsdom',
  setupFilesAfterFramework: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
}

module.exports = createJestConfig(customJestConfig)
```

- [ ] **Step 4: Create `jest.setup.ts`**

```typescript
// jest.setup.ts
import '@testing-library/jest-dom'
```

- [ ] **Step 5: Create `.env.local`**

```env
OPENROUTER_API_KEY=sk-or-v1-YOUR_KEY_HERE
OPENROUTER_MODEL=google/gemini-2.5-flash-preview-05-20
```

> **Note:** Regenerate this API key at openrouter.ai after completing setup — it was shared in a chat session.

- [ ] **Step 6: Add test script to `package.json`**

In `package.json`, ensure the scripts section includes:
```json
"scripts": {
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "test": "jest",
  "test:watch": "jest --watch"
}
```

- [ ] **Step 7: Verify dev server starts**

```bash
npm run dev
```

Expected: server running at `http://localhost:3000` with Next.js default page.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "chore: initialize Next.js project with Jest and Tailwind"
```

---

## Task 2: Types and Pillar Data

**Files:**
- Create: `src/lib/types.ts`
- Create: `src/lib/pillars.ts`

- [ ] **Step 1: Create `src/lib/types.ts`**

```typescript
// src/lib/types.ts

export interface BlogSection {
  titulo: string
  meta_description: string
  slug: string
  cuerpo: string
  bloque_smartprop: string
  cta: string
}

export interface InstagramSection {
  slides: string[]
  lineamiento_grafico: string
}

export interface SocialSection {
  copy: string
  lineamiento_grafico: string
}

export interface GeneratedContent {
  blog: BlogSection
  instagram: InstagramSection
  linkedin: SocialSection
  whatsapp: SocialSection
  story: SocialSection
}

export interface FormInput {
  pillarId: string
  keyword: string
  audience: string
  angle: string
}

export interface PillarArticle {
  id: string
  title: string
  keyword: string
  audience: string
  angle: string
}

export interface GenerateRequest {
  keyword: string
  audience: string
  angle: string
}

export interface GenerateResponse {
  content?: GeneratedContent
  error?: string
  raw?: string
}
```

- [ ] **Step 2: Create `src/lib/pillars.ts`**

```typescript
// src/lib/pillars.ts
import type { PillarArticle } from './types'

export const PILLARS: PillarArticle[] = [
  {
    id: '1',
    title: '¿Qué es el ROL de una propiedad y para qué sirve?',
    keyword: 'qué es el ROL de una propiedad Chile',
    audience: 'Propietarios',
    angle: 'Educativo',
  },
  {
    id: '2',
    title: 'Cómo revisar los gravámenes de una propiedad antes de comprar',
    keyword: 'revisar gravámenes de una propiedad Chile',
    audience: 'Inversionistas',
    angle: 'Guía práctica',
  },
  {
    id: '3',
    title: 'Certificado de dominio vigente: qué es, cómo obtenerlo y cuánto demora',
    keyword: 'certificado de dominio vigente Chile',
    audience: 'Corredores',
    angle: 'Guía práctica',
  },
  {
    id: '4',
    title: 'Due diligence inmobiliario en Chile: la checklist completa',
    keyword: 'due diligence inmobiliario Chile checklist',
    audience: 'Inversionistas',
    angle: 'Guía práctica',
  },
  {
    id: '5',
    title: 'PropTech en Chile: cómo la tecnología está cambiando el mercado inmobiliario',
    keyword: 'proptech Chile mercado inmobiliario tecnología',
    audience: 'Todos',
    angle: 'Tendencias',
  },
  {
    id: '6',
    title: 'Qué documentos necesitas para vender una propiedad en Chile en 2025',
    keyword: 'documentos necesarios para vender casa Chile',
    audience: 'Propietarios',
    angle: 'Guía práctica',
  },
  {
    id: '7',
    title: 'Cómo gestionar múltiples propiedades sin perder el control de la documentación',
    keyword: 'gestionar documentación múltiples propiedades digitalmente',
    audience: 'Corredores',
    angle: 'Operacional',
  },
  {
    id: '8',
    title: 'Inversión en bienes raíces en Chile: indicadores clave antes de comprar',
    keyword: 'inversión inmobiliaria Chile indicadores UF IPC',
    audience: 'Inversionistas',
    angle: 'Análisis',
  },
  {
    id: '9',
    title: 'Contribuciones de bienes raíces: cómo saber si una propiedad tiene deudas',
    keyword: 'cómo saber si una propiedad tiene deudas Chile',
    audience: 'Compradores',
    angle: 'Educativo',
  },
  {
    id: '10',
    title: 'Errores comunes al comprar una propiedad sin revisar los títulos',
    keyword: 'errores comprar propiedad sin revisar títulos Chile',
    audience: 'Compradores',
    angle: 'Preventivo',
  },
  {
    id: '11',
    title: 'Qué es el Conservador de Bienes Raíces y cómo interactuar con él digitalmente',
    keyword: 'Conservador de Bienes Raíces Chile online',
    audience: 'Todos',
    angle: 'Educativo',
  },
  {
    id: '12',
    title: 'El futuro del corredor de propiedades: productividad, automatización y tecnología',
    keyword: 'futuro corredor de propiedades automatización tecnología',
    audience: 'Corredores',
    angle: 'Tendencias',
  },
]
```

- [ ] **Step 3: Commit**

```bash
git add src/lib/types.ts src/lib/pillars.ts
git commit -m "feat: add types and pillar article data"
```

---

## Task 3: Prompt Builder

**Files:**
- Create: `src/lib/prompt.ts`
- Create: `__tests__/lib/prompt.test.ts`

- [ ] **Step 1: Write the failing test**

```typescript
// __tests__/lib/prompt.test.ts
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
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npm test -- __tests__/lib/prompt.test.ts
```

Expected: FAIL — `Cannot find module '@/lib/prompt'`

- [ ] **Step 3: Create `src/lib/prompt.ts`**

```typescript
// src/lib/prompt.ts
import type { GenerateRequest } from './types'

export function buildSystemPrompt(): string {
  return `Eres el agente generador de contenido de SmartProp, una plataforma chilena de documentación legal de propiedades online.

## IDENTIDAD Y VOZ DE MARCA

Tono general: Profesional y directo. No corporativo. No informal. Cercano al lenguaje de un buen corredor o asesor financiero.

Estilo de redacción: Problema primero, solución después. Sin preámbulos. Nunca escribas frases como "En el dinámico mundo de..." o introducciones corporativas genéricas.

Dato como ancla: Cada artículo abre con un dato concreto o una situación reconocible para el lector.

SmartProp en el texto: Aparece máximo 1 vez en el cuerpo del artículo, en un párrafo contextual, no publicitario. El CTA final es la única venta explícita.

Foco geográfico: Chile. Puedes mencionar tendencias LATAM cuando sea relevante.

## INSTRUCCIONES — ARTÍCULO DE BLOG

Estructura fija:
1. H1: título SEO con la keyword principal en los primeros 60 caracteres.
2. Párrafo de apertura: 2-3 oraciones que nombran el dolor del lector. Sin introducción corporativa.
3. Contexto de mercado: dato o tendencia que legitima el problema. Fuentes aceptadas: SII, CBR, CChC, INE, Banco Central, Portal Inmobiliario. No inventar datos.
4. Desarrollo: 3 a 5 secciones H2, máximo 300 palabras por sección, subtítulos orientados a keywords secundarias.
5. Bloque SmartProp: 1 párrafo contextual que conecta el tema con la plataforma. No vende, contextualiza. Aparece una sola vez.
6. CTA final: una sola acción directa hacia registro o prueba gratuita.

Longitud total: 900 a 1.400 palabras. Máximo 4 oraciones por párrafo. Preferir oraciones bajo 25 palabras.

SEO y GEO:
- Keyword principal en H1, primer párrafo y al menos 2 subtítulos H2.
- Keywords secundarias distribuidas naturalmente en el cuerpo.
- Incluir al menos un párrafo con estructura pregunta-respuesta directa (para snippet generativo).
- No repetir la keyword más de una vez cada 200 palabras.

## INSTRUCCIONES — INSTAGRAM (CARRUSEL)

- Slide 1: gancho con dato o pregunta impactante.
- Slides 2-5: desarrollo del tema (problema → solución).
- Slide final: CTA + referencia a SmartProp.
- Máximo 30 palabras por slide.
- Tono: visual, directo, accionable.

## INSTRUCCIONES — LINKEDIN

- 150-250 palabras.
- Primera línea: afirmación o dato impactante (sin "Hola LinkedIn" ni preámbulos).
- Desarrollo en párrafos cortos (2-3 oraciones cada uno).
- Cierre con pregunta o reflexión que invite a comentar.
- Hashtags al final, máximo 5.
- Tono: profesional, basado en datos, reflexivo.

## INSTRUCCIONES — WHATSAPP

- Máximo 3 oraciones.
- Una sola idea central.
- Termina con: [link al artículo]
- Sin emojis excesivos.
- Tono: conversacional, personal, directo.

## INSTRUCCIONES — STORY IG

- Texto de 1 línea gancho, máximo 8 palabras para el visual.
- Incluye una encuesta o pregunta sugerida para el sticker interactivo.
- Tono: rápido, pregunta directa.

## LINEAMIENTO GRÁFICO (para cada pieza de redes sociales)

Para cada canal incluye un lineamiento gráfico breve (2-3 oraciones) que describa:
- Imagen o fondo sugerido (foto real de Chile, ilustración, gradiente o color sólido).
- Elementos gráficos clave (íconos, datos en tipografía grande, etc.).
- Paleta de color en contexto SmartProp: azul corporativo #2e5fbf, blanco, grises neutros.

## RESTRICCIONES

- NO inventar estadísticas, precios de mercado ni datos legales sin citar fuente verificable.
- NO usar lenguaje de venta directa en el cuerpo del artículo (solo en el CTA).
- NO generar contenido genérico de real estate sin anclar al contexto chileno.
- NO mencionar competidores directos de SmartProp por nombre.
- NO usar listas de bullet points en el cuerpo del artículo como sustituto de prosa bien estructurada.
- NO prometer funcionalidades de SmartProp que no estén verificadas.

## FORMATO DE RESPUESTA

Responde ÚNICAMENTE con un objeto JSON válido con esta estructura exacta. Sin markdown, sin comentarios, sin texto fuera del JSON:

{
  "blog": {
    "titulo": "string — H1 SEO, keyword en los primeros 60 caracteres",
    "meta_description": "string — exactamente entre 140 y 155 caracteres",
    "slug": "string — solo minúsculas, guiones, sin tildes ni caracteres especiales",
    "cuerpo": "string — artículo completo en markdown, H2 con ##, 900-1400 palabras",
    "bloque_smartprop": "string — 1 párrafo contextual, no publicitario",
    "cta": "string — una sola oración de llamada a la acción"
  },
  "instagram": {
    "slides": ["string", "string", "string", "string", "string", "string"],
    "lineamiento_grafico": "string — 2-3 oraciones"
  },
  "linkedin": {
    "copy": "string — post completo con hashtags al final",
    "lineamiento_grafico": "string — 2-3 oraciones"
  },
  "whatsapp": {
    "copy": "string — máximo 3 oraciones + [link al artículo]",
    "lineamiento_grafico": "string — 2-3 oraciones"
  },
  "story": {
    "copy": "string — gancho (máx 8 palabras) + encuesta/pregunta sugerida",
    "lineamiento_grafico": "string — 2-3 oraciones"
  }
}`
}

export function buildUserPrompt(input: Pick<GenerateRequest, 'keyword' | 'audience' | 'angle'>): string {
  return `Genera el contenido completo para SmartProp con estos parámetros:

Keyword principal: ${input.keyword}
Audiencia objetivo: ${input.audience}
Ángulo del artículo: ${input.angle}`
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
npm test -- __tests__/lib/prompt.test.ts
```

Expected: PASS — 4 tests passing.

- [ ] **Step 5: Commit**

```bash
git add src/lib/prompt.ts __tests__/lib/prompt.test.ts
git commit -m "feat: add prompt builder with tests"
```

---

## Task 4: Download Utility

**Files:**
- Create: `src/lib/download.ts`
- Create: `__tests__/lib/download.test.ts`

- [ ] **Step 1: Write the failing test**

```typescript
// __tests__/lib/download.test.ts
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

  it('returns a string', () => {
    expect(typeof formatForDownload(mockContent)).toBe('string')
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npm test -- __tests__/lib/download.test.ts
```

Expected: FAIL — `Cannot find module '@/lib/download'`

- [ ] **Step 3: Create `src/lib/download.ts`**

```typescript
// src/lib/download.ts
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

export function triggerDownload(content: GeneratedContent, filename = 'smartprop-contenido.txt'): void {
  const text = formatForDownload(content)
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
npm test -- __tests__/lib/download.test.ts
```

Expected: PASS — 5 tests passing.

- [ ] **Step 5: Commit**

```bash
git add src/lib/download.ts __tests__/lib/download.test.ts
git commit -m "feat: add download formatter with tests"
```

---

## Task 5: API Route

**Files:**
- Create: `src/app/api/generate/route.ts`
- Create: `__tests__/api/generate.test.ts`

- [ ] **Step 1: Write the failing test**

```typescript
// __tests__/api/generate.test.ts
import { NextRequest } from 'next/server'

// Mock fetch before importing the route
global.fetch = jest.fn()

// Mock env vars
process.env.OPENROUTER_API_KEY = 'test-key'
process.env.OPENROUTER_MODEL = 'google/gemini-2.5-flash-preview-05-20'

import { POST } from '@/app/api/generate/route'

const mockContent = {
  blog: { titulo: 'Test', meta_description: 'Test desc', slug: 'test', cuerpo: 'Body', bloque_smartprop: 'SP', cta: 'CTA' },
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
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npm test -- __tests__/api/generate.test.ts
```

Expected: FAIL — `Cannot find module '@/app/api/generate/route'`

- [ ] **Step 3: Create `src/app/api/generate/route.ts`**

```typescript
// src/app/api/generate/route.ts
import { NextResponse } from 'next/server'
import { buildSystemPrompt, buildUserPrompt } from '@/lib/prompt'
import type { GenerateRequest, GeneratedContent } from '@/lib/types'

export async function POST(request: Request) {
  let body: Partial<GenerateRequest>

  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Body JSON inválido' }, { status: 400 })
  }

  if (!body.keyword?.trim() || !body.audience?.trim() || !body.angle?.trim()) {
    return NextResponse.json(
      { error: 'Faltan campos requeridos: keyword, audience, angle' },
      { status: 400 },
    )
  }

  const input = { keyword: body.keyword, audience: body.audience, angle: body.angle }

  let openRouterResponse: Response
  try {
    openRouterResponse = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://smartprop.io',
        'X-Title': 'SmartProp Blog Generator',
      },
      body: JSON.stringify({
        model: process.env.OPENROUTER_MODEL ?? 'google/gemini-2.5-flash-preview-05-20',
        messages: [
          { role: 'system', content: buildSystemPrompt() },
          { role: 'user', content: buildUserPrompt(input) },
        ],
        response_format: { type: 'json_object' },
      }),
    })
  } catch (err) {
    return NextResponse.json({ error: 'No se pudo conectar con OpenRouter' }, { status: 502 })
  }

  if (!openRouterResponse.ok) {
    const errorText = await openRouterResponse.text()
    return NextResponse.json(
      { error: `OpenRouter error ${openRouterResponse.status}: ${errorText}` },
      { status: 502 },
    )
  }

  const data = await openRouterResponse.json()
  const rawContent: string | undefined = data.choices?.[0]?.message?.content

  if (!rawContent) {
    return NextResponse.json({ error: 'Respuesta vacía de OpenRouter' }, { status: 502 })
  }

  let content: GeneratedContent
  try {
    content = JSON.parse(rawContent)
  } catch {
    return NextResponse.json(
      { error: 'El modelo devolvió JSON inválido', raw: rawContent },
      { status: 502 },
    )
  }

  return NextResponse.json({ content })
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
npm test -- __tests__/api/generate.test.ts
```

Expected: PASS — 5 tests passing.

- [ ] **Step 5: Commit**

```bash
git add src/app/api/generate/route.ts __tests__/api/generate.test.ts
git commit -m "feat: add generate API route with tests"
```

---

## Task 6: ContentSection Component

**Files:**
- Create: `src/components/ContentSection.tsx`
- Create: `__tests__/components/ContentSection.test.tsx`

- [ ] **Step 1: Write the failing test**

```typescript
// __tests__/components/ContentSection.test.tsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import ContentSection from '@/components/ContentSection'

Object.assign(navigator, {
  clipboard: { writeText: jest.fn().mockResolvedValue(undefined) },
})

describe('ContentSection', () => {
  it('renders the label', () => {
    render(<ContentSection label="Título SEO" content="Contenido de prueba" />)
    expect(screen.getByText('TÍTULO SEO')).toBeInTheDocument()
  })

  it('renders the content', () => {
    render(<ContentSection label="Slug" content="/mi-articulo" />)
    expect(screen.getByText('/mi-articulo')).toBeInTheDocument()
  })

  it('shows Copiar button', () => {
    render(<ContentSection label="CTA" content="Regístrate" />)
    expect(screen.getByText('Copiar')).toBeInTheDocument()
  })

  it('copies content to clipboard on button click', async () => {
    render(<ContentSection label="Meta" content="Texto para copiar" />)
    fireEvent.click(screen.getByText('Copiar'))
    await waitFor(() => {
      expect(navigator.clipboard.writeText).toHaveBeenCalledWith('Texto para copiar')
    })
  })

  it('shows Copiado feedback after copy', async () => {
    render(<ContentSection label="Meta" content="Texto" />)
    fireEvent.click(screen.getByText('Copiar'))
    await waitFor(() => {
      expect(screen.getByText('✓ Copiado')).toBeInTheDocument()
    })
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npm test -- __tests__/components/ContentSection.test.tsx
```

Expected: FAIL — `Cannot find module '@/components/ContentSection'`

- [ ] **Step 3: Create `src/components/ContentSection.tsx`**

```tsx
// src/components/ContentSection.tsx
'use client'

import { useState } from 'react'

interface Props {
  label: string
  content: string
}

export default function ContentSection({ label, content }: Props) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    await navigator.clipboard.writeText(content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="mb-4">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-widest">
          {label}
        </span>
        <button
          onClick={handleCopy}
          className="text-xs px-3 py-1 rounded border border-blue-300 text-blue-600 hover:bg-blue-50 transition-colors"
        >
          {copied ? '✓ Copiado' : 'Copiar'}
        </button>
      </div>
      <pre className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-sm whitespace-pre-wrap font-sans leading-relaxed text-gray-800 max-h-72 overflow-y-auto">
        {content}
      </pre>
    </div>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
npm test -- __tests__/components/ContentSection.test.tsx
```

Expected: PASS — 5 tests passing.

- [ ] **Step 5: Commit**

```bash
git add src/components/ContentSection.tsx __tests__/components/ContentSection.test.tsx
git commit -m "feat: add ContentSection component with copy button"
```

---

## Task 7: InputForm Component

**Files:**
- Create: `src/components/InputForm.tsx`
- Create: `__tests__/components/InputForm.test.tsx`

- [ ] **Step 1: Write the failing test**

```typescript
// __tests__/components/InputForm.test.tsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import InputForm from '@/components/InputForm'

const mockSubmit = jest.fn()

describe('InputForm', () => {
  beforeEach(() => {
    mockSubmit.mockClear()
    render(<InputForm onSubmit={mockSubmit} isLoading={false} />)
  })

  it('renders all form fields', () => {
    expect(screen.getByLabelText(/tema del artículo/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/keyword principal/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/audiencia objetivo/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/ángulo/i)).toBeInTheDocument()
  })

  it('submit button is disabled when keyword is empty', () => {
    const btn = screen.getByRole('button', { name: /generar contenido/i })
    expect(btn).toBeDisabled()
  })

  it('submit button is enabled when keyword is filled', async () => {
    await userEvent.type(screen.getByLabelText(/keyword principal/i), 'ROL propiedad Chile')
    const btn = screen.getByRole('button', { name: /generar contenido/i })
    expect(btn).not.toBeDisabled()
  })

  it('pre-fills keyword and audience when a pillar is selected', async () => {
    const select = screen.getByLabelText(/tema del artículo/i)
    await userEvent.selectOptions(select, '1')
    const keywordInput = screen.getByLabelText(/keyword principal/i) as HTMLInputElement
    expect(keywordInput.value).toBe('qué es el ROL de una propiedad Chile')
  })

  it('calls onSubmit with correct data on form submit', async () => {
    await userEvent.type(screen.getByLabelText(/keyword principal/i), 'certificado dominio')
    fireEvent.submit(screen.getByRole('button', { name: /generar contenido/i }).closest('form')!)
    await waitFor(() => {
      expect(mockSubmit).toHaveBeenCalledWith(expect.objectContaining({
        keyword: 'certificado dominio',
      }))
    })
  })

  it('shows loading state when isLoading is true', () => {
    render(<InputForm onSubmit={mockSubmit} isLoading={true} />)
    expect(screen.getByText(/generando contenido/i)).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npm test -- __tests__/components/InputForm.test.tsx
```

Expected: FAIL — `Cannot find module '@/components/InputForm'`

- [ ] **Step 3: Create `src/components/InputForm.tsx`**

```tsx
// src/components/InputForm.tsx
'use client'

import { useState, useEffect, useId } from 'react'
import { PILLARS } from '@/lib/pillars'
import type { FormInput } from '@/lib/types'

const AUDIENCES = ['Corredores', 'Inversionistas', 'Propietarios', 'Compradores', 'Inmobiliarias', 'Todos']
const ANGLES = ['Educativo', 'Guía práctica', 'Análisis', 'Tendencias', 'Preventivo', 'Operacional']

interface Props {
  onSubmit: (input: FormInput) => void
  isLoading: boolean
}

export default function InputForm({ onSubmit, isLoading }: Props) {
  const temaId = useId()
  const keywordId = useId()
  const audienceId = useId()
  const angleId = useId()

  const [form, setForm] = useState<FormInput>({
    pillarId: '',
    keyword: '',
    audience: 'Corredores',
    angle: 'Educativo',
  })

  useEffect(() => {
    if (form.pillarId) {
      const pillar = PILLARS.find(p => p.id === form.pillarId)
      if (pillar) {
        setForm(prev => ({
          ...prev,
          keyword: pillar.keyword,
          audience: pillar.audience,
          angle: pillar.angle,
        }))
      }
    }
  }, [form.pillarId])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    onSubmit(form)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor={temaId} className="block text-sm font-medium text-gray-700 mb-1">
          Tema del artículo
        </label>
        <select
          id={temaId}
          value={form.pillarId}
          onChange={e => setForm(prev => ({ ...prev, pillarId: e.target.value }))}
          className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
        >
          <option value="">— Personalizado —</option>
          {PILLARS.map(p => (
            <option key={p.id} value={p.id}>
              {p.id}. {p.title}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor={keywordId} className="block text-sm font-medium text-gray-700 mb-1">
          Keyword principal
        </label>
        <input
          id={keywordId}
          type="text"
          required
          value={form.keyword}
          onChange={e => setForm(prev => ({ ...prev, keyword: e.target.value }))}
          placeholder="ej: certificado de dominio vigente Chile"
          className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor={audienceId} className="block text-sm font-medium text-gray-700 mb-1">
            Audiencia objetivo
          </label>
          <select
            id={audienceId}
            value={form.audience}
            onChange={e => setForm(prev => ({ ...prev, audience: e.target.value }))}
            className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
          >
            {AUDIENCES.map(a => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={angleId} className="block text-sm font-medium text-gray-700 mb-1">
            Ángulo
          </label>
          <select
            id={angleId}
            value={form.angle}
            onChange={e => setForm(prev => ({ ...prev, angle: e.target.value }))}
            className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
          >
            {ANGLES.map(a => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading || !form.keyword.trim()}
        className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
      >
        {isLoading ? 'Generando contenido...' : 'Generar contenido'}
      </button>
    </form>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
npm test -- __tests__/components/InputForm.test.tsx
```

Expected: PASS — 6 tests passing.

- [ ] **Step 5: Commit**

```bash
git add src/components/InputForm.tsx __tests__/components/InputForm.test.tsx
git commit -m "feat: add InputForm component with pillar auto-fill"
```

---

## Task 8: ResultsTabs Component

**Files:**
- Create: `src/components/ResultsTabs.tsx`

- [ ] **Step 1: Create `src/components/ResultsTabs.tsx`**

```tsx
// src/components/ResultsTabs.tsx
'use client'

import { useState } from 'react'
import ContentSection from './ContentSection'
import { triggerDownload } from '@/lib/download'
import type { GeneratedContent } from '@/lib/types'

const TABS = ['Blog', 'Instagram', 'LinkedIn', 'WhatsApp', 'Story'] as const
type Tab = (typeof TABS)[number]

interface Props {
  content: GeneratedContent
}

export default function ResultsTabs({ content }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>('Blog')

  function renderBlog() {
    const { blog } = content
    return (
      <div className="space-y-4">
        <ContentSection label="Título SEO" content={blog.titulo} />
        <ContentSection label="Meta description" content={blog.meta_description} />
        <ContentSection label="Slug" content={`/${blog.slug}`} />
        <ContentSection label="Artículo" content={blog.cuerpo} />
        <ContentSection label="Bloque SmartProp" content={blog.bloque_smartprop} />
        <ContentSection label="CTA" content={blog.cta} />
      </div>
    )
  }

  function renderInstagram() {
    const { instagram } = content
    return (
      <div className="space-y-4">
        {instagram.slides.map((slide, i) => (
          <ContentSection key={i} label={`Slide ${i + 1}`} content={slide} />
        ))}
        <ContentSection label="Lineamiento gráfico" content={instagram.lineamiento_grafico} />
      </div>
    )
  }

  function renderSocial(channel: 'linkedin' | 'whatsapp' | 'story') {
    const section = content[channel]
    return (
      <div className="space-y-4">
        <ContentSection label="Copy" content={section.copy} />
        <ContentSection label="Lineamiento gráfico" content={section.lineamiento_grafico} />
      </div>
    )
  }

  function renderActiveTab() {
    switch (activeTab) {
      case 'Blog':      return renderBlog()
      case 'Instagram': return renderInstagram()
      case 'LinkedIn':  return renderSocial('linkedin')
      case 'WhatsApp':  return renderSocial('whatsapp')
      case 'Story':     return renderSocial('story')
    }
  }

  return (
    <div>
      <div className="flex gap-1 border-b border-gray-200 mb-6 overflow-x-auto">
        {TABS.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-sm font-medium whitespace-nowrap rounded-t-lg transition-colors ${
              activeTab === tab
                ? 'bg-white border border-b-white border-gray-200 text-blue-600 -mb-px'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {renderActiveTab()}

      <div className="mt-6 pt-4 border-t border-gray-200">
        <button
          onClick={() => triggerDownload(content)}
          className="w-full border border-gray-300 text-gray-700 py-2.5 px-4 rounded-lg text-sm hover:bg-gray-50 transition-colors"
        >
          Descargar todo (.txt)
        </button>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/ResultsTabs.tsx
git commit -m "feat: add ResultsTabs component"
```

---

## Task 9: Layout and Main Page

**Files:**
- Modify: `src/app/layout.tsx`
- Modify: `src/app/page.tsx`

- [ ] **Step 1: Replace `src/app/layout.tsx`**

```tsx
// src/app/layout.tsx
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'SmartProp Blog Generator',
  description: 'Generador de contenido interno — SmartProp',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className={`${inter.className} bg-gray-50 antialiased`}>{children}</body>
    </html>
  )
}
```

- [ ] **Step 2: Replace `src/app/page.tsx`**

```tsx
// src/app/page.tsx
'use client'

import { useState } from 'react'
import InputForm from '@/components/InputForm'
import ResultsTabs from '@/components/ResultsTabs'
import type { FormInput, GeneratedContent } from '@/lib/types'

export default function Home() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [content, setContent] = useState<GeneratedContent | null>(null)

  async function handleGenerate(input: FormInput) {
    setIsLoading(true)
    setError(null)
    setContent(null)

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          keyword: input.keyword,
          audience: input.audience,
          angle: input.angle,
        }),
      })
      const data = await res.json()
      if (!res.ok || data.error) {
        setError(data.error ?? 'Error desconocido al generar contenido')
      } else {
        setContent(data.content)
      }
    } catch {
      setError('Error de red. Verifica tu conexión e intenta nuevamente.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="min-h-screen">
      <header className="bg-white border-b border-gray-200 px-6 py-4 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white text-xs font-bold">SP</span>
          </div>
          <div>
            <h1 className="text-base font-semibold text-gray-900 leading-tight">
              SmartProp Blog Generator
            </h1>
            <p className="text-xs text-gray-400">Herramienta interna de contenido</p>
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-6 py-8 space-y-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <h2 className="text-sm font-semibold text-gray-700 mb-4 uppercase tracking-wide">
            Configurar artículo
          </h2>
          <InputForm onSubmit={handleGenerate} isLoading={isLoading} />
        </div>

        {isLoading && (
          <div className="bg-white rounded-xl border border-gray-200 p-10 text-center shadow-sm">
            <div className="animate-spin w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full mx-auto mb-3" />
            <p className="text-sm text-gray-600 font-medium">Generando contenido...</p>
            <p className="text-xs text-gray-400 mt-1">Gemini 2.5 Flash · 15-30 segundos</p>
          </div>
        )}

        {error && !isLoading && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-5 shadow-sm">
            <p className="text-sm font-semibold text-red-700">Error al generar contenido</p>
            <p className="text-sm text-red-600 mt-1">{error}</p>
          </div>
        )}

        {content && !isLoading && (
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
            <h2 className="text-sm font-semibold text-gray-700 mb-4 uppercase tracking-wide">
              Contenido generado
            </h2>
            <ResultsTabs content={content} />
          </div>
        )}
      </div>
    </main>
  )
}
```

- [ ] **Step 3: Run the full test suite**

```bash
npm test
```

Expected: All tests passing.

- [ ] **Step 4: Start the dev server and verify the UI**

```bash
npm run dev
```

Open `http://localhost:3000`. Verify:
- Form renders with dropdown showing 12 pillar articles
- Selecting a pillar auto-fills keyword and audience
- Submit button is disabled when keyword is empty
- After filling keyword, button enables

- [ ] **Step 5: Commit**

```bash
git add src/app/layout.tsx src/app/page.tsx
git commit -m "feat: wire main page with form and results tabs"
```

---

## Task 10: End-to-End Smoke Test

- [ ] **Step 1: Build the project to verify no type errors**

```bash
npm run build
```

Expected: `✓ Compiled successfully` with no TypeScript errors.

- [ ] **Step 2: Start the production build**

```bash
npm start
```

Open `http://localhost:3000`.

- [ ] **Step 3: Generate content for pillar article #1**

1. Select "1. ¿Qué es el ROL de una propiedad y para qué sirve?" from the dropdown
2. Verify keyword pre-fills to `qué es el ROL de una propiedad Chile`
3. Verify audience shows `Propietarios` and angle shows `Educativo`
4. Click "Generar contenido"
5. Verify loading spinner appears

- [ ] **Step 4: Verify generated results**

Once generation completes:
- Blog tab shows: título, meta description, slug, artículo (900+ words), bloque SmartProp, CTA
- Instagram tab shows: 5-7 slides + lineamiento gráfico
- LinkedIn tab shows: copy + lineamiento gráfico
- WhatsApp tab shows: copy + lineamiento gráfico
- Story tab shows: copy + lineamiento gráfico
- Each section has a working "Copiar" button
- "Descargar todo (.txt)" downloads a file with all sections

- [ ] **Step 5: Final commit**

```bash
git add -A
git commit -m "feat: SmartProp Blog Generator — complete"
```
