import { Navigate, Route, Routes } from 'react-router-dom'
import './App.css'
import { ToastProvider } from './components/ui/ToastProvider.jsx'
import DashboardPage from './pages/DashboardPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'

function App() {
  return (
    <ToastProvider>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/helper" element={<RegisterPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ToastProvider>
  )
}

export default App
