import { Eye, Trash2 } from 'lucide-react';
import ClothingImage from './ClothingImage';

export default function OutfitCard({ outfit, onView, onDelete }) {
  const pieces = [
    { slot: 'Top', item: outfit.top },
    { slot: 'Bottom', item: outfit.bottom },
    { slot: 'Footwear', item: outfit.footwear },
    { slot: 'Accessory', item: outfit.accessories },
  ].filter((entry) => entry.item);

  return (
    <article className="outfit-card">
      <div className="outfit-card-head">
        <div>
          <h3 className="outfit-card-title">{outfit.name}</h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>
            {pieces.length} {pieces.length === 1 ? 'piece' : 'pieces'} paired
          </p>
        </div>
        <span className="outfit-occasion-pill">{outfit.occasion}</span>
      </div>

      <div className="outfit-collage">
        {pieces.map(({ slot, item }) => (
          <div key={slot} className="outfit-piece">
            <div className="outfit-piece-thumb">
              <ClothingImage
                image={item.image}
                name={item.name}
                category={item.category}
              />
            </div>
            <div className="outfit-piece-info">
              <div className="outfit-piece-slot">{slot}</div>
              <div className="outfit-piece-name" title={item.name}>
                {item.name}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="outfit-card-actions">
        {onView && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onView(outfit)}
          >
            <Eye size={14} />
            <span>View Outfit</span>
          </button>
        )}
        <button
          type="button"
          className="btn btn-danger-soft btn-sm"
          onClick={() => onDelete(outfit)}
        >
          <Trash2 size={14} />
          <span>Delete</span>
        </button>
      </div>
    </article>
  );
}
