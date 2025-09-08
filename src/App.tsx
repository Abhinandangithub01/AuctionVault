import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Navigation from './components/Navigation'
import Landing from './pages/Landing'
import Authentication from './pages/Authentication'
import Profile from './pages/Profile'
import Dashboard from './pages/Dashboard'
import LiveAuctions from './pages/LiveAuctions'
import CreateAuction from './pages/CreateAuction'
import BiddingInterface from './pages/BiddingInterface'
import PrivacyDashboard from './pages/PrivacyDashboard'
import UserSettings from './pages/UserSettings'

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/auth" element={<Authentication />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/auctions" element={<LiveAuctions />} />
          <Route path="/create-auction" element={<CreateAuction />} />
          <Route path="/auction/:id" element={<BiddingInterface />} />
          <Route path="/analytics" element={<PrivacyDashboard />} />
          <Route path="/settings" element={<UserSettings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App
