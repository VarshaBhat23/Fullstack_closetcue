import { Pencil, Trash2 } from 'lucide-react';
import ClothingImage from './ClothingImage';
import { getColorSwatchHex } from '../constants/wardrobeOptions';

export default function ClothingCard({
  item,
  onEdit,
  onDelete,
  showActions = true,
}) {
  return (
    <article className="clothing-card">
      <div className="clothing-image-wrap">
        <ClothingImage
          image={item.image}
          name={item.name}
          category={item.category}
        />
        <span className="occasion-badge">{item.occasion}</span>
      </div>

      <div className="clothing-card-body">
        <h3 className="clothing-name">{item.name}</h3>

        <div className="clothing-meta">
          <span className="category-tag">{item.category}</span>
          <span className="color-indicator">
            <span
              className="color-dot"
              style={{ backgroundColor: getColorSwatchHex(item.color) }}
            />
            <span>{item.color}</span>
          </span>
        </div>

        {showActions && (
          <div className="clothing-card-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onEdit(item)}
            >
              <Pencil size={14} />
              <span>Edit</span>
            </button>
            <button
              type="button"
              className="btn btn-danger-soft btn-sm"
              onClick={() => onDelete(item)}
            >
              <Trash2 size={14} />
              <span>Delete</span>
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
