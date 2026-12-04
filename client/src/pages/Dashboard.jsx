import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Shirt,
  Layers,
  Sparkles,
  Tag,
  Package,
  ArrowRight,
  Plus,
} from 'lucide-react';
import {
  fetchDashboardStats,
  deleteClothingItem,
  updateClothingItem,
  extractErrorMessage,
} from '../services/api';
import { CATEGORIES } from '../constants/wardrobeOptions';
import { useAuth } from '../context/AuthContext';
import ClothingCard from '../components/ClothingCard';
import ClothingFormModal from '../components/ClothingFormModal';
import ConfirmModal from '../components/ConfirmModal';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function Dashboard({ refreshKey, onDataChanged, showToast, onOpenAddModal }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const firstName = user?.name ? user.name.split(' ')[0] : '';
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editingItem, setEditingItem] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingItem, setDeletingItem] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchDashboardStats();
      setStats(res.data);
    } catch (err) {
      setError(
        extractErrorMessage(err, 'Failed to load dashboard statistics.')
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard, refreshKey]);

  const handleEditSubmit = async (formData) => {
    if (!editingItem) return;
    setIsSaving(true);
    try {
      await updateClothingItem(editingItem._id, formData);
      showToast('Clothing item updated successfully', 'success');
      setEditingItem(null);
      onDataChanged();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not update item'), 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    setIsDeleting(true);
    try {
      await deleteClothingItem(deletingItem._id);
      showToast(`Deleted "${deletingItem.name}"`, 'success');
      setDeletingItem(null);
      onDataChanged();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not delete item'), 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading your ClosetCue dashboard..." />;
  }

  return (
    <div>
      <section className="welcome-banner">
        <div>
          <div className="welcome-eyebrow">
            <Sparkles size={14} />
            <span>Personal Digital Wardrobe</span>
          </div>
          <h1>{firstName ? `Welcome back, ${firstName}` : 'Welcome back to ClosetCue'}</h1>
          <p>
            Keep your wardrobe effortlessly organized, pair your favorite tops
            and bottoms, and plan outfits for every occasion.
          </p>
        </div>

        <div className="welcome-cta">
          <button type="button" className="btn btn-primary" onClick={onOpenAddModal}>
            <Plus size={16} />
            <span>Add Clothing</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate('/wardrobe')}
          >
            <span>My Wardrobe</span>
            <ArrowRight size={15} />
          </button>
          <button
            type="button"
            className="btn btn-accent"
            onClick={() => navigate('/create-outfit')}
          >
            <Sparkles size={15} />
            <span>Create Outfit</span>
          </button>
        </div>
      </section>

      {error && (
        <div className="alert-box error">
          <span>{error}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={loadDashboard}>
            Retry
          </button>
        </div>
      )}

      <section className="stats-grid" aria-label="Wardrobe statistics">
        <div className="stat-card">
          <div className="stat-icon pink">
            <Shirt size={22} />
          </div>
          <div>
            <div className="stat-value">{stats?.totalClothes ?? 0}</div>
            <div className="stat-label">Total Clothing Items</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon lavender">
            <Layers size={22} />
          </div>
          <div>
            <div className="stat-value">{stats?.totalOutfits ?? 0}</div>
            <div className="stat-label">Saved Outfits</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon cream">
            <Tag size={22} />
          </div>
          <div>
            <div className="stat-value">{stats?.topsCount ?? 0}</div>
            <div className="stat-label">Tops</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon pink">
            <Package size={22} />
          </div>
          <div>
            <div className="stat-value">{stats?.bottomsCount ?? 0}</div>
            <div className="stat-label">Bottoms</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon lavender">
            <Sparkles size={22} />
          </div>
          <div>
            <div className="stat-value">{stats?.otherCount ?? 0}</div>
            <div className="stat-label">Other Categories</div>
          </div>
        </div>
      </section>

      <section className="section-card">
        <div className="section-header">
          <h2 className="section-title">Category Breakdown</h2>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => navigate('/outfits')}
          >
            View Saved Outfits
          </button>
        </div>

        <div className="category-pills-grid">
          {CATEGORIES.map((category) => (
            <div key={category} className="category-stat-pill">
              <span>{category}</span>
              <strong>{stats?.categoryCounts?.[category] ?? 0}</strong>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="section-header">
          <h2 className="section-title">Recently Added Clothes</h2>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => navigate('/wardrobe')}
          >
            <span>View All</span>
            <ArrowRight size={14} />
          </button>
        </div>

        {!stats?.recentClothes?.length ? (
          <EmptyState
            title="Your wardrobe is empty"
            description="Start building your digital closet by adding your favorite tops, bottoms, footwear, or accessories."
            actionLabel="Add First Clothing Item"
            onAction={onOpenAddModal}
          />
        ) : (
          <div className="cards-grid">
            {stats.recentClothes.map((item) => (
              <ClothingCard
                key={item._id}
                item={item}
                onEdit={(selected) => setEditingItem(selected)}
                onDelete={(selected) => setDeletingItem(selected)}
              />
            ))}
          </div>
        )}
      </section>

      <ClothingFormModal
        isOpen={Boolean(editingItem)}
        initialItem={editingItem}
        onClose={() => setEditingItem(null)}
        onSubmit={handleEditSubmit}
        isSaving={isSaving}
      />

      <ConfirmModal
        isOpen={Boolean(deletingItem)}
        title="Delete Clothing Item"
        message={
          deletingItem
            ? `Are you sure you want to delete "${deletingItem.name}"? Any saved outfits using it will be updated cleanly.`
            : ''
        }
        onCancel={() => setDeletingItem(null)}
        onConfirm={handleConfirmDelete}
        isBusy={isDeleting}
      />
    </div>
  );
}
