import { useState } from 'react';
import { Shirt } from 'lucide-react';
import { getImageUrl } from '../services/api';

export default function ClothingImage({ image, name, category }) {
  const [imgError, setImgError] = useState(false);
  const fullUrl = getImageUrl(image);

  if (!fullUrl || imgError) {
    return (
      <div className="clothing-placeholder" role="img" aria-label={name || 'Clothing placeholder'}>
        <Shirt size={34} strokeWidth={1.5} />
        <span>{category || 'Wardrobe Item'}</span>
      </div>
    );
  }

  return (
    <img
      src={fullUrl}
      alt={name || 'Clothing item'}
      onError={() => setImgError(true)}
    />
  );
}
