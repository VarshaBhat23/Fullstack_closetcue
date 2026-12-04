import { useCallback, useEffect, useState } from 'react';
import {
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import ClothingFormModal from './components/ClothingFormModal';
import ProtectedRoute from './components/ProtectedRoute';
import Toast from './components/Toast';
import Dashboard from './pages/Dashboard';
import Wardrobe from './pages/Wardrobe';
import OutfitCreator from './pages/OutfitCreator';
import OutfitCollection from './pages/OutfitCollection';
import Login from './pages/Login';
import Register from './pages/Register';
import { useAuth } from './context/AuthContext';
import { createClothingItem, extractErrorMessage } from './services/api';

function ProtectedAppShell({ showToast }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [isQuickSaving, setIsQuickSaving] = useState(false);

  const handleDataChanged = useCallback(() => {
    setRefreshKey((prev) => prev + 1);
  }, []);

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    if (value.trim() && location.pathname !== '/wardrobe') {
      navigate('/wardrobe');
    }
  };

  const handleLogout = () => {
    logout();
    setSidebarOpen(false);
    setSearchQuery('');
    setQuickAddOpen(false);
    showToast('You have been logged out', 'success');
    navigate('/login', { replace: true });
  };

  const handleQuickAddSubmit = async (formData) => {
    setIsQuickSaving(true);
    try {
      await createClothingItem(formData);
      showToast('Clothing item added to your wardrobe', 'success');
      setQuickAddOpen(false);
      handleDataChanged();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not add clothing item'), 'error');
    } finally {
      setIsQuickSaving(false);
    }
  };

  return (
    <div className="app-shell">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        user={user}
        onLogout={handleLogout}
      />

      <div className="main-wrapper">
        <Header
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
          onOpenMenu={() => setSidebarOpen(true)}
          onQuickAdd={() => setQuickAddOpen(true)}
          user={user}
          onLogout={handleLogout}
        />

        <main className="page-content">
          <Routes>
            <Route
              path="/"
              element={
                <Dashboard
                  refreshKey={refreshKey}
                  onDataChanged={handleDataChanged}
                  showToast={showToast}
                  onOpenAddModal={() => setQuickAddOpen(true)}
                />
              }
            />
            <Route
              path="/wardrobe"
              element={
                <Wardrobe
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  refreshKey={refreshKey}
                  onDataChanged={handleDataChanged}
                  showToast={showToast}
                />
              }
            />
            <Route
              path="/create-outfit"
              element={
                <OutfitCreator
                  refreshKey={refreshKey}
                  onDataChanged={handleDataChanged}
                  showToast={showToast}
                  onOpenAddModal={() => setQuickAddOpen(true)}
                />
              }
            />
            <Route
              path="/outfits"
              element={
                <OutfitCollection
                  refreshKey={refreshKey}
                  onDataChanged={handleDataChanged}
                  showToast={showToast}
                />
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>

      <ClothingFormModal
        isOpen={quickAddOpen}
        initialItem={null}
        onClose={() => setQuickAddOpen(false)}
        onSubmit={handleQuickAddSubmit}
        isSaving={isQuickSaving}
      />
    </div>
  );
}

export default function App() {
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <>
      <Routes>
        <Route path="/login" element={<Login showToast={showToast} />} />
        <Route path="/register" element={<Register showToast={showToast} />} />
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <ProtectedAppShell showToast={showToast} />
            </ProtectedRoute>
          }
        />
      </Routes>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </>
  );
}
