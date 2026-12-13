import { screen } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { mockFetch, renderWithProviders } from '../test/render'
import type { ShowDetail } from '../types/show'
import ShowDetailPage from './ShowDetailPage'

const show: ShowDetail = {
  id: 1,
  name: 'Under the Dome',
  type: 'Scripted',
  language: 'English',
  genres: ['Drama', 'Science-Fiction'],
  status: 'Ended',
  runtime: 60,
  premiered: '2013-06-24',
  ended: '2015-09-10',
  rating: 6.5,
  network: 'CBS',
  country: 'United States',
  schedule: { time: '22:00', days: ['Thursday'] },
  official_site: 'http://www.cbs.com/shows/under-the-dome/',
  imdb_url: 'https://www.imdb.com/title/tt1553656/',
  image: { medium: null, original: null },
  summary: 'Under the Dome is the story of a small town.',
  cast: [{ id: 1, name: 'Mike Vogel', character: 'Dale "Barbie" Barbara', image: null }],
  seasons: [{ id: 1, number: 1, name: null, episodes: 13, premiere_date: '2013-06-24', end_date: '2013-09-16' }],
}

function renderPage(id = '1') {
  return renderWithProviders(
    <Routes>
      <Route path="/shows/:id" element={<ShowDetailPage />} />
    </Routes>,
    { route: `/shows/${id}` },
  )
}

describe('ShowDetailPage', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('renders the full information of the show', async () => {
    vi.stubGlobal('fetch', mockFetch(200, { data: show }))

    renderPage()

    expect(await screen.findByRole('heading', { level: 1, name: 'Under the Dome' })).toBeInTheDocument()
    expect(screen.getByText('Under the Dome is the story of a small town.')).toBeInTheDocument()
    expect(screen.getByText('Mike Vogel')).toBeInTheDocument()
    expect(screen.getByText('Season 1')).toBeInTheDocument()
    expect(screen.getByText('Thursday at 22:00')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /imdb/i })).toHaveAttribute('href', show.imdb_url)
  })

  it('shows a not found message for unknown shows', async () => {
    vi.stubGlobal('fetch', mockFetch(404, { message: 'Show not found.' }))

    renderPage('999999')

    expect(await screen.findByText('Show not found')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /back to search/i })).toHaveAttribute('href', '/')
  })
})
