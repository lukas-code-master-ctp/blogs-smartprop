import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import ContentSection from '@/components/ContentSection'

Object.assign(navigator, {
  clipboard: { writeText: jest.fn().mockResolvedValue(undefined) },
})

describe('ContentSection', () => {
  it('renders the label in uppercase', () => {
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
