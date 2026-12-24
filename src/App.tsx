import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/layout/Layout'
import { HomePage } from './pages/HomePage'
import { LessonsPage } from './pages/LessonsPage'
import { PlayPage } from './pages/PlayPage'
import { RecordsPage } from './pages/RecordsPage'
import { ToolsPage } from './pages/ToolsPage'

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/play" element={<PlayPage />} />
          <Route path="/lessons" element={<LessonsPage />} />
          <Route path="/lessons/practice" element={<LessonsPage />} />
          <Route path="/lessons/:lessonId" element={<LessonsPage />} />
          <Route path="/records" element={<RecordsPage />} />
          <Route path="/tools" element={<ToolsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
