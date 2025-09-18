import './App.css'
import { Route, Routes, Navigate } from 'react-router-dom'
import HotelsPage from './pages/Hotels'
import AuthLoginPage from './pages/AuthLogin'
// import AuthRegisterPage from './pages/AuthRegister' // Commented out to resolve missing file error
import RoomsPage from './pages/Rooms'
// import ProfilePage from './pages/Profile' // Commented out to resolve missing file error
import BookingsPage from './pages/Bookings'
import Header from './components/Header'
import { AuthProvider } from './auth/AuthContext'
import Protected from './components/Protected'

function App() {
  return (
    <AuthProvider>
      <div>
        <Header />
        <main>
          <Routes>
            <Route path="/" element={<Protected><HotelsPage /></Protected>} />
            <Route path="/login" element={<AuthLoginPage />} />
            {/* <Route path="/register" element={<AuthRegisterPage />} /> */} // Commented out to resolve missing file error
            <Route path="/hotels/:hotelId/rooms" element={<Protected><RoomsPage /></Protected>} />
            {/* <Route path="/profile" element={<Protected><ProfilePage /></Protected>} /> */} // Commented out to resolve missing file error
            <Route path="/bookings" element={<Protected><BookingsPage /></Protected>} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </main>
      </div>
    </AuthProvider>
  )
}

export default App
