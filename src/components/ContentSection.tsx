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
        <span className="text-xs font-semibold text-gray-500 tracking-widest">
          {label.toUpperCase()}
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
