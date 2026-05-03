# SmartProp Blog Generator — Design Spec

**Date:** 2026-05-03  
**Status:** Approved

---

## Overview

Internal web app that generates blog articles and social media content for SmartProp, following the brand strategy defined in "Estructura creación de contenidos SmartProp.docx". Uses OpenRouter (Gemini 2.5 Flash) to generate all content from a keyword + audience + angle input.

---

## Architecture

**Stack:** Next.js 14 App Router, TypeScript, Tailwind CSS  
**AI:** OpenRouter API — `google/gemini-2.5-flash-preview-05-20`  
**Storage:** None  
**Auth:** None (internal use)

The API key lives exclusively in `.env.local` and is accessed only by a Next.js API route. The browser never sees it.

```
src/
  app/
    page.tsx                  ← single-page UI
    api/generate/route.ts     ← server-side OpenRouter call
  components/
    InputForm.tsx             ← generation form
    ResultsTabs.tsx           ← tabbed results view
    ContentSection.tsx        ← content block with copy button
  lib/
    prompt.ts                 ← system prompt + output schema
    types.ts                  ← shared TypeScript types
    pillars.ts                ← 12 pillar article definitions
```

---

## User Flow

1. User opens the app — sees the generation form
2. Selects a topic from the 12 pillar articles dropdown, or "Personalizado"
   - Selecting a pillar pre-fills keyword and audience automatically
3. Adjusts (or sets manually): keyword principal, audiencia, ángulo
4. Clicks "Generar contenido"
5. Loading state shown while OpenRouter processes (single API call)
6. Results appear in 5 tabs: Blog | Instagram | LinkedIn | WhatsApp | Story
7. Each tab has a "Copiar" button per content block
8. "Descargar todo" button downloads a `.txt` with all sections

---

## Input Form

| Field | Type | Notes |
|-------|------|-------|
| Tema | Select (dropdown) | 12 pillar articles + "Personalizado" |
| Keyword principal | Text input | Auto-filled from pillar selection |
| Audiencia objetivo | Select | Corredores / Inversionistas / Propietarios / Compradores / Inmobiliarias / Todos |
| Ángulo | Select | Educativo / Guía práctica / Análisis / Tendencias / Preventivo / Operacional |

---

## Output Structure

A single OpenRouter call returns a JSON object:

```typescript
interface GeneratedContent {
  blog: {
    titulo: string           // H1 with keyword in first 60 chars
    meta_description: string // 140-155 chars
    slug: string             // clean URL slug
    cuerpo: string           // 900-1400 words, H2 sections, markdown
    bloque_smartprop: string // 1 contextual paragraph, non-promotional
    cta: string              // single CTA to registration/free trial
  }
  instagram: {
    slides: string[]         // 5-7 slides, max 30 words each
    lineamiento_grafico: string
  }
  linkedin: {
    copy: string             // 150-250 words, max 5 hashtags
    lineamiento_grafico: string
  }
  whatsapp: {
    copy: string             // max 3 sentences + link placeholder
    lineamiento_grafico: string
  }
  story: {
    copy: string             // 1-line hook + poll/question, max 8 words visual
    lineamiento_grafico: string
  }
}
```

---

## Prompt Strategy

**System prompt** embeds all brand parameters from the document:
- Voice profile (professional, direct, problem-first)
- Blog article structure (H1 → opening paragraph → H2×3-5 → SmartProp block → CTA)
- SEO/GEO rules (keyword density, Q&A snippet paragraph, source citations)
- Social media output specs per channel
- Restrictions (no invented stats, no competitor names, no generic real estate content, no bullet points in blog body)

**User prompt** sends:
```
Keyword principal: {keyword}
Audiencia: {audience}
Ángulo: {angle}
```

**Response format:** JSON only, no markdown wrapper. Validated against the TypeScript interface before rendering.

---

## 12 Pillar Articles

Pre-defined data used to auto-fill the form:

| # | Title | Category | Audience | Angle |
|---|-------|----------|----------|-------|
| 1 | ¿Qué es el ROL de una propiedad y para qué sirve? | Educativo | Propietarios | Educativo |
| 2 | Cómo revisar los gravámenes de una propiedad antes de comprar | Guía práctica | Inversionistas | Guía práctica |
| 3 | Certificado de dominio vigente: qué es, cómo obtenerlo y cuánto demora | Guía práctica | Corredores | Guía práctica |
| 4 | Due diligence inmobiliario en Chile: la checklist completa | Guía práctica | Inversionistas | Guía práctica |
| 5 | PropTech en Chile: cómo la tecnología está cambiando el mercado inmobiliario | Tendencias | Todos | Tendencias |
| 6 | Qué documentos necesitas para vender una propiedad en Chile en 2025 | Guía práctica | Propietarios | Guía práctica |
| 7 | Cómo gestionar múltiples propiedades sin perder el control de la documentación | Operacional | Corredores | Operacional |
| 8 | Inversión en bienes raíces en Chile: indicadores clave antes de comprar | Análisis | Inversionistas | Análisis |
| 9 | Contribuciones de bienes raíces: cómo saber si una propiedad tiene deudas | Educativo | Compradores | Educativo |
| 10 | Errores comunes al comprar una propiedad sin revisar los títulos | Preventivo | Compradores | Preventivo |
| 11 | Qué es el Conservador de Bienes Raíces y cómo interactuar con él digitalmente | Educativo | Todos | Educativo |
| 12 | El futuro del corredor de propiedades: productividad, automatización y tecnología | Tendencias | Corredores | Tendencias |

---

## Error Handling

- OpenRouter API error → show error message in UI, allow retry
- JSON parse failure → show raw response with copy button as fallback
- Network timeout → show timeout message, allow retry

---

## Environment Variables

```env
OPENROUTER_API_KEY=sk-or-v1-...
OPENROUTER_MODEL=google/gemini-2.5-flash-preview-05-20
```

---

## Out of Scope

- User authentication
- Content history / saved articles
- Image generation
- Direct publishing to social platforms
- Multi-language support
