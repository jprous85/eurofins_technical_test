import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { mockFetch, renderWithProviders } from '../test/render'
import type { ShowSummary } from '../types/show'
import SearchPage from './SearchPage'

const girls: ShowSummary = {
  id: 139,
  name: 'Girls',
  image: null,
  genres: ['Drama', 'Romance'],
  rating: 6.4,
  status: 'Ended',
  premiered: '2012-04-15',
  network: 'HBO',
}

describe('SearchPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('asks for a title before searching', () => {
    const fetch = mockFetch(200, { data: [] })
    vi.stubGlobal('fetch', fetch)

    renderWithProviders(<SearchPage />)

    expect(screen.getByText('Start with a title')).toBeInTheDocument()
    expect(fetch).not.toHaveBeenCalled()
  })

  it('shows the results as cards linking to the detail page', async () => {
    vi.stubGlobal('fetch', mockFetch(200, { data: [girls] }))

    renderWithProviders(<SearchPage />, { route: '/?q=girls' })

    const card = await screen.findByRole('link', { name: /girls/i })
    expect(card).toHaveAttribute('href', '/shows/139')
    expect(screen.getByLabelText('Rated 6.4 out of 10')).toBeInTheDocument()
    expect(screen.getByText('Drama')).toBeInTheDocument()
    expect(screen.getByText('result', { exact: false }).textContent).toMatch(/1 result for “girls”/)
  })

  it('tells the user when nothing matches', async () => {
    vi.stubGlobal('fetch', mockFetch(200, { data: [] }))

    renderWithProviders(<SearchPage />, { route: '/?q=qwertyuiop' })

    expect(await screen.findByText('No shows found')).toBeInTheDocument()
  })

  it('shows the API error and lets the user retry', async () => {
    const fetch = mockFetch(503, { message: 'The TV shows provider is not available right now.' })
    vi.stubGlobal('fetch', fetch)

    renderWithProviders(<SearchPage />, { route: '/?q=girls' })

    expect(await screen.findByRole('alert')).toHaveTextContent('The TV shows provider is not available right now.')

    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(fetch).toHaveBeenCalledTimes(2)
  })

  it('searches when a suggestion is picked', async () => {
    const fetch = mockFetch(200, { data: [girls] })
    vi.stubGlobal('fetch', fetch)

    renderWithProviders(<SearchPage />)
    await userEvent.click(screen.getByRole('button', { name: 'Friends' }))

    expect(await screen.findByRole('link', { name: /girls/i })).toBeInTheDocument()
    expect(fetch.mock.calls[0][0]).toBe('/api/shows?q=Friends')
    expect(screen.getByRole('searchbox')).toHaveValue('Friends')
  })
})
