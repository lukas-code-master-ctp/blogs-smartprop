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

  it('pre-fills keyword when a pillar is selected', async () => {
    const select = screen.getByLabelText(/tema del artículo/i)
    await userEvent.selectOptions(select, '1')
    const keywordInput = screen.getByLabelText(/keyword principal/i) as HTMLInputElement
    expect(keywordInput.value).toBe('qué es el ROL de una propiedad Chile')
  })

  it('calls onSubmit with keyword data on form submit', async () => {
    await userEvent.type(screen.getByLabelText(/keyword principal/i), 'certificado dominio')
    fireEvent.submit(screen.getByRole('button', { name: /generar contenido/i }).closest('form')!)
    await waitFor(() => {
      expect(mockSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ keyword: 'certificado dominio' }),
      )
    })
  })

  it('shows loading text when isLoading is true', () => {
    render(<InputForm onSubmit={mockSubmit} isLoading={true} />)
    expect(screen.getByText(/generando contenido/i)).toBeInTheDocument()
  })
})
