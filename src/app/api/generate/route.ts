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

  const input = { keyword: body.keyword, audience: body.audience, angle: body.angle, titulo: (body as any).titulo }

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
