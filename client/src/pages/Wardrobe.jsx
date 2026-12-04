import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, Search, Shirt } from 'lucide-react';
import {
  fetchClothes,
  createClothingItem,
  updateClothingItem,
  deleteClothingItem,
  extractErrorMessage,
} from '../services/api';
import { CATEGORIES, OCCASIONS } from '../constants/wardrobeOptions';
import ClothingCard from '../components/ClothingCard';
import ClothingFormModal from '../components/ClothingFormModal';
import ConfirmModal from '../components/ConfirmModal';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function Wardrobe({
  searchQuery,
  onSearchChange,
  refreshKey,
  onDataChanged,
  showToast,
}) {
  const [clothes, setClothes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedOccasion, setSelectedOccasion] = useState('All');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const [deletingItem, setDeletingItem] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadClothes = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchClothes();
      setClothes(res.data || []);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load wardrobe items.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadClothes();
  }, [loadClothes, refreshKey]);

  const filteredClothes = useMemo(() => {
    return clothes.filter((item) => {
      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;
      const matchesOccasion =
        selectedOccasion === 'All' || item.occasion === selectedOccasion;
      const matchesSearch =
        !searchQuery.trim() ||
        item.name.toLowerCase().includes(searchQuery.trim().toLowerCase());
      return matchesCategory && matchesOccasion && matchesSearch;
    });
  }, [clothes, selectedCategory, selectedOccasion, searchQuery]);

  const handleOpenAdd = () => {
    setEditingItem(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (formData) => {
    setIsSaving(true);
    try {
      if (editingItem) {
        await updateClothingItem(editingItem._id, formData);
        showToast('Clothing item updated', 'success');
      } else {
        await createClothingItem(formData);
        showToast('New clothing item added to wardrobe', 'success');
      }
      setIsFormOpen(false);
      setEditingItem(null);
      onDataChanged();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not save clothing item'), 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    setIsDeleting(true);
    try {
      await deleteClothingItem(deletingItem._id);
      showToast(`"${deletingItem.name}" removed from wardrobe`, 'success');
      setDeletingItem(null);
      onDataChanged();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not delete item'), 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const clearFilters = () => {
    setSelectedCategory('All');
    setSelectedOccasion('All');
    onSearchChange('');
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Wardrobe</h1>
          <p className="page-subtitle">
            Add, search, edit, and organize every piece in your personal closet.
          </p>
        </div>

        <button type="button" className="btn btn-primary" onClick={handleOpenAdd}>
          <Plus size={17} />
          <span>Add Clothing Item</span>
        </button>
      </div>

      {error && (
        <div className="alert-box error">
          <span>{error}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={loadClothes}>
            Retry
          </button>
        </div>
      )}

      <div className="filter-bar">
        <div className="filter-row">
          <div className="chip-group" role="tablist" aria-label="Filter by category">
            {['All', ...CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                className={`filter-chip ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="inline-controls">
            <select
              className="select-control"
              value={selectedOccasion}
              onChange={(e) => setSelectedOccasion(e.target.value)}
              aria-label="Filter by occasion"
            >
              <option value="All">All Occasions</option>
              {OCCASIONS.map((occ) => (
                <option key={occ} value={occ}>
                  {occ}
                </option>
              ))}
            </select>

            {(selectedCategory !== 'All' ||
              selectedOccasion !== 'All' ||
              searchQuery) && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={clearFilters}
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '0.84rem',
            color: 'var(--text-secondary)',
          }}
        >
          <span>
            Showing <strong>{filteredClothes.length}</strong> of{' '}
            <strong>{clothes.length}</strong> wardrobe items
          </span>
          {searchQuery && (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Search size={14} />
              Search: &ldquo;{searchQuery}&rdquo;
            </span>
          )}
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Fetching your clothes..." />
      ) : clothes.length === 0 ? (
        <EmptyState
          icon={Shirt}
          title="No clothes in your wardrobe yet"
          description="Upload photos and details of your tops, bottoms, dresses, outerwear, footwear, and accessories to get started."
          actionLabel="Add Your First Item"
          onAction={handleOpenAdd}
        />
      ) : filteredClothes.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching clothes found"
          description="Try clearing your search term or selecting a different category or occasion filter."
          actionLabel="Reset Filters"
          onAction={clearFilters}
        />
      ) : (
        <div className="cards-grid">
          {filteredClothes.map((item) => (
            <ClothingCard
              key={item._id}
              item={item}
              onEdit={handleOpenEdit}
              onDelete={(selected) => setDeletingItem(selected)}
            />
          ))}
        </div>
      )}

      <ClothingFormModal
        isOpen={isFormOpen}
        initialItem={editingItem}
        onClose={() => {
          setIsFormOpen(false);
          setEditingItem(null);
        }}
        onSubmit={handleFormSubmit}
        isSaving={isSaving}
      />

      <ConfirmModal
        isOpen={Boolean(deletingItem)}
        title="Delete Clothing Item"
        message={
          deletingItem
            ? `Are you sure you want to permanently delete "${deletingItem.name}" from your wardrobe?`
            : ''
        }
        onCancel={() => setDeletingItem(null)}
        onConfirm={handleConfirmDelete}
        isBusy={isDeleting}
      />
    </div>
  );
}
