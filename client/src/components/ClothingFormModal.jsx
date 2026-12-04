import { useEffect, useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import {
  CATEGORIES,
  COLOR_OPTIONS,
  OCCASIONS,
} from '../constants/wardrobeOptions';
import { getImageUrl } from '../services/api';

const INITIAL_FORM = {
  name: '',
  category: 'Tops',
  color: 'Black',
  occasion: 'Casual',
};

export default function ClothingFormModal({
  isOpen,
  initialItem,
  onClose,
  onSubmit,
  isSaving,
}) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [removeImage, setRemoveImage] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!isOpen) return;
    if (initialItem) {
      setFormData({
        name: initialItem.name || '',
        category: initialItem.category || 'Tops',
        color: initialItem.color || 'Black',
        occasion: initialItem.occasion || 'Casual',
      });
      setPreviewUrl(initialItem.image ? getImageUrl(initialItem.image) : '');
    } else {
      setFormData(INITIAL_FORM);
      setPreviewUrl('');
    }
    setImageFile(null);
    setRemoveImage(false);
    setErrors({});
  }, [isOpen, initialItem]);

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({
        ...prev,
        image: 'Please choose a valid image file (JPG, PNG, WEBP)',
      }));
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        image: 'Image size must be 5 MB or smaller',
      }));
      return;
    }

    setErrors((prev) => ({ ...prev, image: '' }));
    setImageFile(file);
    setRemoveImage(false);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleClearImage = () => {
    setImageFile(null);
    setPreviewUrl('');
    setRemoveImage(true);
  };

  const validate = () => {
    const nextErrors = {};
    if (!formData.name.trim()) {
      nextErrors.name = 'Please enter a clothing name';
    }
    if (!formData.category) {
      nextErrors.category = 'Please select a category';
    }
    if (!formData.color.trim()) {
      nextErrors.color = 'Please enter or pick a color';
    }
    if (!formData.occasion) {
      nextErrors.occasion = 'Please select an occasion';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = new FormData();
    payload.append('name', formData.name.trim());
    payload.append('category', formData.category);
    payload.append('color', formData.color.trim());
    payload.append('occasion', formData.occasion);

    if (imageFile) {
      payload.append('image', imageFile);
    } else if (removeImage) {
      payload.append('removeImage', 'true');
    }

    onSubmit(payload);
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-panel">
        <div className="modal-header">
          <h2>{initialItem ? 'Edit Clothing Item' : 'Add Clothing Item'}</h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close form"
          >
            <X size={18} />
          </button>
        </div>

        <form className="form-stack" onSubmit={handleFormSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="clothing-name">Clothing Name *</label>
            <input
              id="clothing-name"
              type="text"
              className="input-control"
              placeholder="e.g., White Linen Oversized Shirt"
              value={formData.name}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, name: e.target.value }))
              }
            />
            {errors.name && <span className="field-error">{errors.name}</span>}
          </div>

          <div className="form-row-2">
            <div className="form-field">
              <label htmlFor="clothing-category">Category *</label>
              <select
                id="clothing-category"
                className="select-control"
                value={formData.category}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, category: e.target.value }))
                }
              >
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              {errors.category && (
                <span className="field-error">{errors.category}</span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="clothing-occasion">Occasion *</label>
              <select
                id="clothing-occasion"
                className="select-control"
                value={formData.occasion}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, occasion: e.target.value }))
                }
              >
                {OCCASIONS.map((occasion) => (
                  <option key={occasion} value={occasion}>
                    {occasion}
                  </option>
                ))}
              </select>
              {errors.occasion && (
                <span className="field-error">{errors.occasion}</span>
              )}
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="clothing-color">Color *</label>
            <input
              id="clothing-color"
              type="text"
              className="input-control"
              placeholder="e.g., Blush Pink or choose a swatch below"
              value={formData.color}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, color: e.target.value }))
              }
            />
            <div className="color-swatches-row">
              {COLOR_OPTIONS.map((swatch) => (
                <button
                  key={swatch.name}
                  type="button"
                  title={swatch.name}
                  className={`swatch-btn ${
                    formData.color.toLowerCase() === swatch.name.toLowerCase()
                      ? 'active'
                      : ''
                  }`}
                  style={{ backgroundColor: swatch.hex }}
                  onClick={() =>
                    setFormData((prev) => ({ ...prev, color: swatch.name }))
                  }
                />
              ))}
            </div>
            {errors.color && <span className="field-error">{errors.color}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="clothing-image">Clothing Image (Optional)</label>
            <div className="image-upload-box">
              <div className="image-upload-preview">
                {previewUrl ? (
                  <img src={previewUrl} alt="Clothing preview" />
                ) : (
                  <ImagePlus size={24} />
                )}
              </div>
              <div style={{ flex: 1 }}>
                <input
                  id="clothing-image"
                  type="file"
                  accept="image/png,image/jpeg,image/jpg,image/webp,image/gif"
                  onChange={handleFileChange}
                  style={{ width: '100%', fontSize: '0.85rem' }}
                />
                <p
                  style={{
                    fontSize: '0.76rem',
                    color: 'var(--text-muted)',
                    marginTop: 6,
                  }}
                >
                  JPG, PNG, or WEBP up to 5 MB. If omitted, a clean wardrobe
                  placeholder is shown.
                </p>
                {previewUrl && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ marginTop: 8 }}
                    onClick={handleClearImage}
                  >
                    Remove Image
                  </button>
                )}
              </div>
            </div>
            {errors.image && <span className="field-error">{errors.image}</span>}
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={isSaving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSaving}
            >
              {isSaving
                ? 'Saving...'
                : initialItem
                ? 'Save Changes'
                : 'Add to Wardrobe'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
