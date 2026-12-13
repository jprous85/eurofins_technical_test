import { Route, Routes } from 'react-router'
import Layout from './components/layout/Layout'
import NotFoundPage from './pages/NotFoundPage'
import SearchPage from './pages/SearchPage'
import ShowDetailPage from './pages/ShowDetailPage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<SearchPage />} />
        <Route path="shows/:id" element={<ShowDetailPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
