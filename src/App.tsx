import './App.css'
import { Route, Routes, Navigate } from 'react-router-dom'
import HotelsPage from './pages/Hotels'
import AuthLoginPage from './pages/AuthLogin'
import AuthRegisterPage from './pages/AuthRegister'
import RoomsPage from './pages/Rooms'
import ProfilePage from './pages/Profile'
import BookingsPage from './pages/Bookings'
import Header from './components/Header'
import { AuthProvider, useAuth } from './auth/AuthContext'
import Protected from './components/Protected'
import AdminPage from './pages/Admin'
import AIChat from './components/AIChat'

function App() {
  function ChatGate() {
    const { user } = useAuth();
    if (!user) return null;
    return <AIChat />;
  }
  return (
    <AuthProvider>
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
            <Route path="/admin" element={<Protected><AdminPage /></Protected>} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </main>
        <ChatGate />
      </div>
    </AuthProvider>
  )
}

export default App
