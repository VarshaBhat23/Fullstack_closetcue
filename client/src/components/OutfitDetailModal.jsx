import { X } from 'lucide-react';
import ClothingImage from './ClothingImage';
import { getColorSwatchHex } from '../constants/wardrobeOptions';

export default function OutfitDetailModal({ outfit, onClose }) {
  if (!outfit) return null;

  const pieces = [
    { slot: 'Top', item: outfit.top },
    { slot: 'Bottom', item: outfit.bottom },
    { slot: 'Footwear', item: outfit.footwear },
    { slot: 'Accessories', item: outfit.accessories },
  ].filter((entry) => entry.item);

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-panel" style={{ maxWidth: 640 }}>
        <div className="modal-header">
          <div>
            <h2>{outfit.name}</h2>
            <span className="outfit-occasion-pill" style={{ display: 'inline-block', marginTop: 4 }}>
              {outfit.occasion}
            </span>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close outfit details"
          >
            <X size={18} />
          </button>
        </div>

        <div className="preview-slots-grid" style={{ marginTop: 10 }}>
          {pieces.map(({ slot, item }) => (
            <div key={slot} className="preview-slot filled" style={{ padding: 12 }}>
              <span className="preview-slot-tag">{slot}</span>
              <div className="preview-slot-img" style={{ height: 150 }}>
                <ClothingImage
                  image={item.image}
                  name={item.name}
                  category={item.category}
                />
              </div>
              <div className="preview-slot-name">{item.name}</div>
              <div className="color-indicator" style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                <span
                  className="color-dot"
                  style={{ backgroundColor: getColorSwatchHex(item.color) }}
                />
                <span>{item.color}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="modal-actions">
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
