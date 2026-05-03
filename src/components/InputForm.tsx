'use client'

import { useState, useId } from 'react'
import type { FormInput } from '@/lib/types'

const AUDIENCES = ['Corredores', 'Inversionistas', 'Propietarios', 'Compradores', 'Inmobiliarias', 'Todos']
const ANGLES = ['Educativo', 'Guía práctica', 'Análisis', 'Tendencias', 'Preventivo', 'Operacional']

interface Props {
  onSubmit: (input: FormInput) => void
  isLoading: boolean
}

export default function InputForm({ onSubmit, isLoading }: Props) {
  const keywordId = useId()
  const tituloId = useId()
  const audienceId = useId()
  const angleId = useId()

  const [keywords, setKeywords] = useState('')
  const [isSuggesting, setIsSuggesting] = useState(false)
  const [suggestError, setSuggestError] = useState<string | null>(null)

  const [form, setForm] = useState<FormInput>({
    pillarId: '',
    keyword: '',
    audience: 'Corredores',
    angle: 'Educativo',
  })

  const [titulo, setTitulo] = useState('')

  async function handleSuggestTopic() {
    if (!keywords.trim()) return
    setIsSuggesting(true)
    setSuggestError(null)

    try {
      const res = await fetch('/api/suggest-topic', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keywords }),
      })
      const data = await res.json()
      if (!res.ok || data.error) {
        setSuggestError(data.error ?? 'Error al generar el tema')
      } else {
        const { titulo: t, audiencia, angulo } = data.suggestion
        setTitulo(t ?? '')
        setForm(prev => ({
          ...prev,
          keyword: keywords,
          audience: audiencia ?? prev.audience,
          angle: angulo ?? prev.angle,
        }))
      }
    } catch {
      setSuggestError('Error de red al generar el tema')
    } finally {
      setIsSuggesting(false)
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    onSubmit({ ...form, keyword: keywords, titulo })
  }

  const canGenerate = keywords.trim().length > 0 && titulo.trim().length > 0

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Keywords */}
      <div>
        <label htmlFor={keywordId} className="block text-sm font-medium text-gray-700 mb-1">
          Keywords
        </label>
        <div className="flex gap-2">
          <input
            id={keywordId}
            type="text"
            value={keywords}
            onChange={e => setKeywords(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleSuggestTopic())}
            placeholder="ej: certificado dominio vigente Chile, CBR online"
            className="flex-1 border border-gray-300 rounded-lg p-2.5 text-sm text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          <button
            type="button"
            onClick={handleSuggestTopic}
            disabled={isSuggesting || !keywords.trim()}
            className="whitespace-nowrap px-4 py-2.5 rounded-lg border border-blue-500 text-blue-600 text-sm font-medium hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSuggesting ? 'Generando...' : 'Generar tema'}
          </button>
        </div>
        {suggestError && (
          <p className="text-xs text-red-600 mt-1">{suggestError}</p>
        )}
      </div>

      {/* Tema sugerido */}
      {titulo && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-3">
          <p className="text-xs font-semibold text-blue-700 uppercase tracking-wide">Tema sugerido</p>
          <div>
            <label htmlFor={tituloId} className="block text-xs font-medium text-gray-600 mb-1">
              Título del artículo
            </label>
            <input
              id={tituloId}
              type="text"
              value={titulo}
              onChange={e => setTitulo(e.target.value)}
              className="w-full border border-gray-300 rounded-lg p-2.5 text-sm text-gray-900 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor={audienceId} className="block text-xs font-medium text-gray-600 mb-1">
                Audiencia objetivo
              </label>
              <select
                id={audienceId}
                value={form.audience}
                onChange={e => setForm(prev => ({ ...prev, audience: e.target.value }))}
                className="w-full border border-gray-300 rounded-lg p-2.5 text-sm text-gray-900 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                {AUDIENCES.map(a => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor={angleId} className="block text-xs font-medium text-gray-600 mb-1">
                Ángulo
              </label>
              <select
                id={angleId}
                value={form.angle}
                onChange={e => setForm(prev => ({ ...prev, angle: e.target.value }))}
                className="w-full border border-gray-300 rounded-lg p-2.5 text-sm text-gray-900 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                {ANGLES.map(a => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Generar contenido */}
      <button
        type="submit"
        disabled={isLoading || !canGenerate}
        className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
      >
        {isLoading ? 'Generando contenido...' : 'Generar contenido'}
      </button>

      {!titulo && keywords.trim() && (
        <p className="text-xs text-center text-gray-400">
          Genera un tema primero para continuar
        </p>
      )}
    </form>
  )
}
