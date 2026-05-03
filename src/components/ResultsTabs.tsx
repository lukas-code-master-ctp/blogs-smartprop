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
