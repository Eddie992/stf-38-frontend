import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import './App.css';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import History from './pages/History';
import Tasks from './pages/Tasks';
import Settings from './pages/Settings';

function App() {
  return (
    <Router>
      <Routes>
        {/* PUBLIC ROUTE: Login is outside the MainLayout */}
        <Route path="/login" element={<Login />} />
        {/* PROTECTED ROUTES: Wrapped in MainLayout (Sidebar) */}
        <Route element={<MainLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/history" element={<History />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/settings" element={<Settings />} />

          {/* Default redirect to dashboard */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Routes>
    </Router>
  );
}
export default App;
