import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layers, Sparkles } from 'lucide-react';
import {
  fetchOutfits,
  deleteOutfit,
  extractErrorMessage,
} from '../services/api';
import { OCCASIONS } from '../constants/wardrobeOptions';
import OutfitCard from '../components/OutfitCard';
import OutfitDetailModal from '../components/OutfitDetailModal';
import ConfirmModal from '../components/ConfirmModal';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function OutfitCollection({
  refreshKey,
  onDataChanged,
  showToast,
}) {
  const navigate = useNavigate();
  const [outfits, setOutfits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedOccasion, setSelectedOccasion] = useState('All');

  const [viewingOutfit, setViewingOutfit] = useState(null);
  const [deletingOutfit, setDeletingOutfit] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadOutfits = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchOutfits();
      setOutfits(res.data || []);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load saved outfits.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOutfits();
  }, [loadOutfits, refreshKey]);

  const filteredOutfits = useMemo(() => {
    if (selectedOccasion === 'All') return outfits;
    return outfits.filter((outfit) => outfit.occasion === selectedOccasion);
  }, [outfits, selectedOccasion]);

  const handleConfirmDelete = async () => {
    if (!deletingOutfit) return;
    setIsDeleting(true);
    try {
      await deleteOutfit(deletingOutfit._id);
      showToast(`Deleted outfit "${deletingOutfit.name}"`, 'success');
      setDeletingOutfit(null);
      onDataChanged();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not delete outfit'), 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Outfit Collection</h1>
          <p className="page-subtitle">
            Browse, preview, and manage all your saved outfit combinations.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-accent"
          onClick={() => navigate('/create-outfit')}
        >
          <Sparkles size={16} />
          <span>Create New Outfit</span>
        </button>
      </div>

      {error && (
        <div className="alert-box error">
          <span>{error}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={loadOutfits}>
            Retry
          </button>
        </div>
      )}

      <div className="filter-bar">
        <div className="filter-row">
          <div className="chip-group" role="tablist" aria-label="Filter outfits by occasion">
            {['All', ...OCCASIONS].map((occ) => (
              <button
                key={occ}
                type="button"
                className={`filter-chip ${selectedOccasion === occ ? 'active' : ''}`}
                onClick={() => setSelectedOccasion(occ)}
              >
                {occ}
              </button>
            ))}
          </div>

          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            <strong>{filteredOutfits.length}</strong> saved{' '}
            {filteredOutfits.length === 1 ? 'outfit' : 'outfits'}
          </span>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading your outfit collection..." />
      ) : outfits.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="Your outfit collection is empty"
          description="Combine tops, bottoms, footwear, and accessories in the Outfit Creator to save your favorite looks."
          actionLabel="Create Your First Outfit"
          onAction={() => navigate('/create-outfit')}
        />
      ) : filteredOutfits.length === 0 ? (
        <EmptyState
          icon={Layers}
          title={`No ${selectedOccasion} outfits saved`}
          description="Try another occasion filter or create a new outfit for this occasion."
          actionLabel="Show All Outfits"
          onAction={() => setSelectedOccasion('All')}
        />
      ) : (
        <div className="outfits-grid">
          {filteredOutfits.map((outfit) => (
            <OutfitCard
              key={outfit._id}
              outfit={outfit}
              onView={(selected) => setViewingOutfit(selected)}
              onDelete={(selected) => setDeletingOutfit(selected)}
            />
          ))}
        </div>
      )}

      <OutfitDetailModal
        outfit={viewingOutfit}
        onClose={() => setViewingOutfit(null)}
      />

      <ConfirmModal
        isOpen={Boolean(deletingOutfit)}
        title="Delete Saved Outfit"
        message={
          deletingOutfit
            ? `Are you sure you want to delete "${deletingOutfit.name}"? Your clothes will remain safe in your wardrobe.`
            : ''
        }
        onCancel={() => setDeletingOutfit(null)}
        onConfirm={handleConfirmDelete}
        isBusy={isDeleting}
      />
    </div>
  );
}
