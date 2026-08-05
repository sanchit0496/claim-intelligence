import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import ClaimAssessment from './ClaimAssessment';
import AdminDashboard from './AdminDashboard';

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white border-b border-gray-200 px-6 py-4 mb-8 shadow-sm">
          <div className="max-w-5xl mx-auto flex gap-6">
            <Link to="/" className="text-gray-900 font-medium hover:text-indigo-600 transition-colors">
              Submit Claim
            </Link>
            <Link to="/admin" className="text-gray-900 font-medium hover:text-indigo-600 transition-colors">
              Admin Dashboard
            </Link>
          </div>
        </nav>

        <Routes>
          <Route path="/" element={<ClaimAssessment />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>
      </div>
    </Router>
  );
}