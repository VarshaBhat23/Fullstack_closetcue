import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Check, Plus, Layers } from 'lucide-react';
import {
  fetchClothes,
  fetchOutfits,
  createOutfit,
  deleteOutfit,
  extractErrorMessage,
} from '../services/api';
import { OCCASIONS } from '../constants/wardrobeOptions';
import ClothingImage from '../components/ClothingImage';
import OutfitCard from '../components/OutfitCard';
import OutfitDetailModal from '../components/OutfitDetailModal';
import ConfirmModal from '../components/ConfirmModal';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function OutfitCreator({
  refreshKey,
  onDataChanged,
  showToast,
  onOpenAddModal,
}) {
  const navigate = useNavigate();
  const [clothes, setClothes] = useState([]);
  const [outfits, setOutfits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [outfitName, setOutfitName] = useState('');
  const [occasion, setOccasion] = useState('College');
  const [selectedTopId, setSelectedTopId] = useState('');
  const [selectedBottomId, setSelectedBottomId] = useState('');
  const [selectedFootwearId, setSelectedFootwearId] = useState('');
  const [selectedAccessoryId, setSelectedAccessoryId] = useState('');
  const [formErrors, setFormErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  const [viewingOutfit, setViewingOutfit] = useState(null);
  const [deletingOutfit, setDeletingOutfit] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [clothesRes, outfitsRes] = await Promise.all([
        fetchClothes(),
        fetchOutfits(),
      ]);
      setClothes(clothesRes.data || []);
      setOutfits(outfitsRes.data || []);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load outfit creator data.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData, refreshKey]);

  const tops = useMemo(
    () => clothes.filter((item) => item.category === 'Tops'),
    [clothes]
  );
  const bottoms = useMemo(
    () => clothes.filter((item) => item.category === 'Bottoms'),
    [clothes]
  );
  const footwearList = useMemo(
    () => clothes.filter((item) => item.category === 'Footwear'),
    [clothes]
  );
  const accessoriesList = useMemo(
    () => clothes.filter((item) => item.category === 'Accessories'),
    [clothes]
  );

  const findById = (id) => clothes.find((c) => c._id === id) || null;
  const selectedTop = findById(selectedTopId);
  const selectedBottom = findById(selectedBottomId);
  const selectedFootwear = findById(selectedFootwearId);
  const selectedAccessory = findById(selectedAccessoryId);

  const validate = () => {
    const nextErrors = {};
    if (!outfitName.trim()) {
      nextErrors.outfitName = 'Please enter a name for this outfit';
    }
    if (!selectedTopId) {
      nextErrors.top = 'Please select a top';
    }
    if (!selectedBottomId) {
      nextErrors.bottom = 'Please select a bottom';
    }
    setFormErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSaveOutfit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSaving(true);
    try {
      await createOutfit({
        name: outfitName.trim(),
        occasion,
        top: selectedTopId,
        bottom: selectedBottomId,
        footwear: selectedFootwearId || null,
        accessories: selectedAccessoryId || null,
      });

      showToast(`Outfit "${outfitName.trim()}" saved!`, 'success');
      setOutfitName('');
      setSelectedTopId('');
      setSelectedBottomId('');
      setSelectedFootwearId('');
      setSelectedAccessoryId('');
      setFormErrors({});
      onDataChanged();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Could not save outfit'), 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteOutfit = async () => {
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

  const renderSlotOptions = (items, selectedId, onSelect, allowToggle = false) => (
    <div className="mini-items-grid">
      {items.map((item) => {
        const isSelected = selectedId === item._id;
        return (
          <button
            key={item._id}
            type="button"
            className={`mini-item-option ${isSelected ? 'selected' : ''}`}
            onClick={() =>
              onSelect(allowToggle && isSelected ? '' : item._id)
            }
          >
            <div className="mini-item-thumb">
              <ClothingImage
                image={item.image}
                name={item.name}
                category={item.category}
              />
            </div>
            <div className="mini-item-title" title={item.name}>
              {item.name}
            </div>
            <div className="mini-item-sub">
              {isSelected ? (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, color: 'var(--accent-pink-deep)', fontWeight: 600 }}>
                  <Check size={12} /> Selected
                </span>
              ) : (
                item.color
              )}
            </div>
          </button>
        );
      })}
    </div>
  );

  if (loading) {
    return <LoadingSpinner label="Preparing Outfit Creator..." />;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Outfit Creator</h1>
          <p className="page-subtitle">
            Manually mix and match items from your wardrobe and save your look.
          </p>
        </div>

        <button type="button" className="btn btn-secondary" onClick={onOpenAddModal}>
          <Plus size={16} />
          <span>Add More Clothes</span>
        </button>
      </div>

      {error && (
        <div className="alert-box error">
          <span>{error}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={loadData}>
            Retry
          </button>
        </div>
      )}

      {tops.length === 0 || bottoms.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="Add Tops and Bottoms to Create an Outfit"
          description="You need at least one Top and one Bottom in your wardrobe before pairing an outfit."
          actionLabel="Go to My Wardrobe"
          onAction={() => navigate('/wardrobe')}
        />
      ) : (
        <div className="creator-layout">
          <div className="section-card" style={{ marginBottom: 0 }}>
            <h2 className="section-title" style={{ marginBottom: 18 }}>
              1. Pick Your Pieces
            </h2>

            <div className="selector-group">
              <div className="selector-label">
                <span>Select a Top *</span>
                {formErrors.top && (
                  <span className="field-error">{formErrors.top}</span>
                )}
              </div>
              {renderSlotOptions(tops, selectedTopId, (id) => {
                setSelectedTopId(id);
                setFormErrors((prev) => ({ ...prev, top: '' }));
              })}
            </div>

            <div className="selector-group">
              <div className="selector-label">
                <span>Select a Bottom *</span>
                {formErrors.bottom && (
                  <span className="field-error">{formErrors.bottom}</span>
                )}
              </div>
              {renderSlotOptions(bottoms, selectedBottomId, (id) => {
                setSelectedBottomId(id);
                setFormErrors((prev) => ({ ...prev, bottom: '' }));
              })}
            </div>

            <div className="selector-group">
              <div className="selector-label">
                <span>Select Footwear</span>
                <span className="optional-tag">Optional (click again to clear)</span>
              </div>
              {footwearList.length > 0 ? (
                renderSlotOptions(
                  footwearList,
                  selectedFootwearId,
                  setSelectedFootwearId,
                  true
                )
              ) : (
                <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  No footwear added yet.
                </p>
              )}
            </div>

            <div className="selector-group" style={{ marginBottom: 0 }}>
              <div className="selector-label">
                <span>Select Accessories</span>
                <span className="optional-tag">Optional (click again to clear)</span>
              </div>
              {accessoriesList.length > 0 ? (
                renderSlotOptions(
                  accessoriesList,
                  selectedAccessoryId,
                  setSelectedAccessoryId,
                  true
                )
              ) : (
                <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  No accessories added yet.
                </p>
              )}
            </div>
          </div>

          <aside className="outfit-preview-card">
            <h2 className="section-title">2. Outfit Preview</h2>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              Review your combination and give it a name before saving.
            </p>

            <div className="preview-slots-grid">
              {[
                { label: 'Top *', item: selectedTop },
                { label: 'Bottom *', item: selectedBottom },
                { label: 'Footwear', item: selectedFootwear },
                { label: 'Accessories', item: selectedAccessory },
              ].map(({ label, item }) => (
                <div
                  key={label}
                  className={`preview-slot ${item ? 'filled' : ''}`}
                >
                  <span className="preview-slot-tag">{label}</span>
                  {item ? (
                    <>
                      <div className="preview-slot-img">
                        <ClothingImage
                          image={item.image}
                          name={item.name}
                          category={item.category}
                        />
                      </div>
                      <div className="preview-slot-name">{item.name}</div>
                    </>
                  ) : (
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      Not selected
                    </span>
                  )}
                </div>
              ))}
            </div>

            <form className="form-stack" onSubmit={handleSaveOutfit} noValidate>
              <div className="form-field">
                <label htmlFor="outfit-name">Outfit Name *</label>
                <input
                  id="outfit-name"
                  type="text"
                  className="input-control"
                  placeholder="e.g., Monday Campus Classic"
                  value={outfitName}
                  onChange={(e) => {
                    setOutfitName(e.target.value);
                    setFormErrors((prev) => ({ ...prev, outfitName: '' }));
                  }}
                />
                {formErrors.outfitName && (
                  <span className="field-error">{formErrors.outfitName}</span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="outfit-occasion">Occasion *</label>
                <select
                  id="outfit-occasion"
                  className="select-control"
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                >
                  {OCCASIONS.map((occ) => (
                    <option key={occ} value={occ}>
                      {occ}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="btn btn-accent"
                disabled={isSaving}
                style={{ width: '100%' }}
              >
                <Sparkles size={16} />
                <span>{isSaving ? 'Saving Outfit...' : 'Save Outfit'}</span>
              </button>
            </form>
          </aside>
        </div>
      )}

      <section style={{ marginTop: 32 }}>
        <div className="section-header">
          <h2 className="section-title">Recently Saved Outfits ({outfits.length})</h2>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => navigate('/outfits')}
          >
            Open Outfit Collection
          </button>
        </div>

        {outfits.length === 0 ? (
          <EmptyState
            icon={Layers}
            title="No saved outfits yet"
            description="Select a top and bottom above, name your look, and click Save Outfit to store it in MongoDB."
          />
        ) : (
          <div className="outfits-grid">
            {outfits.map((outfit) => (
              <OutfitCard
                key={outfit._id}
                outfit={outfit}
                onView={(selected) => setViewingOutfit(selected)}
                onDelete={(selected) => setDeletingOutfit(selected)}
              />
            ))}
          </div>
        )}
      </section>

      <OutfitDetailModal
        outfit={viewingOutfit}
        onClose={() => setViewingOutfit(null)}
      />

      <ConfirmModal
        isOpen={Boolean(deletingOutfit)}
        title="Delete Saved Outfit"
        message={
          deletingOutfit
            ? `Remove "${deletingOutfit.name}" from your saved outfits? Your individual clothing items will stay in your wardrobe.`
            : ''
        }
        onCancel={() => setDeletingOutfit(null)}
        onConfirm={handleDeleteOutfit}
        isBusy={isDeleting}
      />
    </div>
  );
}
