import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  let body: { keywords?: string }

  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Body JSON inválido' }, { status: 400 })
  }

  if (!body.keywords?.trim()) {
    return NextResponse.json({ error: 'Falta el campo keywords' }, { status: 400 })
  }

  const systemPrompt = `Eres el estratega de contenidos de SmartProp, una plataforma chilena de documentación legal de propiedades.

A partir de keywords, genera UNA propuesta de tema para un artículo de blog.

Responde ÚNICAMENTE con un JSON con esta estructura exacta (sin markdown, sin texto extra):
{
  "titulo": "Título SEO del artículo (keyword principal en los primeros 60 caracteres, directo, sin clickbait)",
  "audiencia": "una de: Corredores | Inversionistas | Propietarios | Compradores | Inmobiliarias | Todos",
  "angulo": "uno de: Educativo | Guía práctica | Análisis | Tendencias | Preventivo | Operacional"
}`

  const userPrompt = `Keywords: ${body.keywords}`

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
        model: process.env.OPENROUTER_MODEL ?? 'google/gemini-2.0-flash-001',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        response_format: { type: 'json_object' },
      }),
    })
  } catch {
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

  try {
    const suggestion = JSON.parse(rawContent)
    return NextResponse.json({ suggestion })
  } catch {
    return NextResponse.json({ error: 'JSON inválido del modelo', raw: rawContent }, { status: 502 })
  }
}
