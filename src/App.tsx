import './App.css'
import { Route, Routes, Navigate } from 'react-router-dom'
import HotelsPage from './pages/Hotels'
import AuthLoginPage from './pages/AuthLogin'
import AuthRegisterPage from './pages/AuthRegister'
import RoomsPage from './pages/Rooms'
import ProfilePage from './pages/Profile'
import BookingsPage from './pages/Bookings'
import ChatPage from './pages/Chat'
import Header from './components/Header'
import Protected from './components/Protected'

function App() {
  return (
    <div>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Protected><HotelsPage /></Protected>} />
          <Route path="/login" element={<AuthLoginPage />} />
          <Route path="/register" element={<AuthRegisterPage />} />
          <Route path="/hotels/:hotelId/rooms" element={<Protected><RoomsPage /></Protected>} />
          <Route path="/profile" element={<Protected><ProfilePage /></Protected>} />
          <Route path="/bookings" element={<Protected><BookingsPage /></Protected>} />
          <Route path="/chat" element={<Protected><ChatPage /></Protected>} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
