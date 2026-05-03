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
