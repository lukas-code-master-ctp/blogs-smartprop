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
