import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import Home from '../src/pages/Home'

const renderHome = () =>
  render(
    <MemoryRouter initialEntries={['/']}>
      <Home />
    </MemoryRouter>
  )

describe('Home', () => {
  beforeEach(() => {
    delete window.goatcounter
    document.title = ''
  })

  it('falls back to SS initials when the profile photo fails to load', () => {
    renderHome()
    const photo = screen.getByAltText(/Sajal Suhane, software engineer/i)

    fireEvent.error(photo)

    expect(screen.getByText('SS')).toBeInTheDocument()
    expect(
      screen.queryByAltText(/Sajal Suhane, software engineer/i)
    ).not.toBeInTheDocument()
  })

  it('sets the document title for client-side navigation', () => {
    renderHome()
    expect(document.title).toBe(
      'Sajal Suhane — Vice President at Goldman Sachs'
    )
  })

  it('fires the goatcounter resume-download event from the hero CTA', () => {
    const count = vi.fn()
    window.goatcounter = { count }
    renderHome()

    fireEvent.click(
      screen.getAllByRole('link', { name: /download resume/i })[0]
    )

    expect(count).toHaveBeenCalledWith({ path: 'resume-download', event: true })
  })

  it('surfaces the AI Leadership section with the Guild and its impact metrics', () => {
    renderHome()

    expect(
      screen.getByRole('heading', { name: /scaling ai adoption across the team/i })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: /AI Guild \(Spotify org model\)/i })
    ).toBeInTheDocument()
    expect(screen.getByText(/internal ai forum/i)).toBeInTheDocument()
    expect(screen.getByText('~60%')).toBeInTheDocument()
    expect(screen.getByText('30 → 18 days')).toBeInTheDocument()
  })

  it('shows the Goldman Sachs progression with Vice President as the only current role', () => {
    renderHome()

    const roles = screen
      .getAllByRole('heading', { level: 3 })
      .map((h) => h.textContent)
      .filter((t) => ['Vice President', 'Associate', 'Analyst'].includes(t))
    expect(roles).toEqual(['Vice President', 'Associate', 'Analyst'])
    expect(screen.getAllByText(/– Present$/)).toHaveLength(1)
    expect(screen.getByText('Nov 2026 – Present')).toBeInTheDocument()
  })
})
