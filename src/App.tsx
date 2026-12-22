import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import Download from './pages/Download'
import Faq from './pages/Faq'
import Developer from './pages/Developer'
import NotFound from './pages/NotFound'
import { LearnHub, LearnArticle } from './pages/Learn'
import DownloadAccess from './pages/DownloadAccess'
import DownloadAccessDenied from './pages/DownloadAccessDenied'

function LegacyLearnArticle() {
  const { kind, id } = useParams()
  return <Navigate to={`/InstallationGuide/${kind}/${id}`} replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/download" element={<Download />} />
          <Route path="/downloads" element={<Navigate to="/download" replace />} />
          <Route path="/versions" element={<Navigate to="/download" replace />} />
          <Route path="/changelog" element={<Navigate to="/download" replace />} />
          <Route path="/releases" element={<Navigate to="/download" replace />} />
          <Route path="/gallery" element={<Navigate to="/" replace />} />
          <Route path="/faq" element={<Faq />} />
          <Route path="/developer" element={<Developer />} />
          <Route path="/InstallationGuide" element={<LearnHub />} />
          <Route path="/InstallationGuide/:kind/:id" element={<LearnArticle />} />
          <Route path="/learn" element={<Navigate to="/InstallationGuide" replace />} />
          <Route path="/learn/:kind/:id" element={<LegacyLearnArticle />} />
          <Route path="/download-access" element={<DownloadAccess />} />
          <Route path="/download-access-denied" element={<DownloadAccessDenied />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
