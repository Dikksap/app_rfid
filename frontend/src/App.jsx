import { AnimatePresence, motion, MotionConfig } from 'motion/react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import './App.css'
import AppShell from './components/AppShell.jsx'
import { ToastProvider } from './components/ui/ToastProvider.jsx'
import { pageTransition } from './lib/motion.js'
import DevicePage from './pages/DevicePage.jsx'
import HelmDataPage from './pages/HelmDataPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import MasterDataPage from './pages/MasterDataPage.jsx'
import OverviewPage from './pages/OverviewPage.jsx'
import RegisterPage from './pages/RegisterPage.jsx'
import ScanPage from './pages/ScanPage.jsx'

const AUTH_ROUTES = ['/', '/helper']

function App() {
  const location = useLocation()

  // Halaman auth dianimasikan terpisah; seluruh halaman di dalam shell
  // memakai transisi konten di AppShell agar sidebar tidak ikut berkedip.
  const routeKey = AUTH_ROUTES.includes(location.pathname) ? location.pathname : 'app'

  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={routeKey} {...pageTransition}>
            <Routes location={location}>
              <Route path="/" element={<LoginPage />} />
              <Route path="/helper" element={<RegisterPage />} />

              <Route element={<AppShell />}>
                <Route path="/dashboard" element={<OverviewPage />} />
                <Route path="/pindai/registrasi" element={<ScanPage mode="registrasi" />} />
                <Route path="/pindai/finish-good" element={<ScanPage mode="finish_good" />} />
                <Route path="/pindai/muat" element={<ScanPage mode="muat" />} />
                <Route path="/data-helm" element={<HelmDataPage />} />
                <Route path="/master" element={<MasterDataPage />} />
                <Route path="/device" element={<DevicePage />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </ToastProvider>
    </MotionConfig>
  )
}

export default App
