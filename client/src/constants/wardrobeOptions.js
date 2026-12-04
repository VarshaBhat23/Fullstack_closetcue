export const CATEGORIES = [
  'Tops',
  'Bottoms',
  'Dresses',
  'Outerwear',
  'Footwear',
  'Accessories',
];

export const OCCASIONS = ['Casual', 'College', 'Party', 'Formal'];

export const COLOR_OPTIONS = [
  { name: 'Black', hex: '#1F1D1B' },
  { name: 'White', hex: '#F9F8F6' },
  { name: 'Cream', hex: '#EFE6D8' },
  { name: 'Blush Pink', hex: '#E8B4BC' },
  { name: 'Lavender', hex: '#C8BFE7' },
  { name: 'Denim Blue', hex: '#5D7FA3' },
  { name: 'Navy', hex: '#283655' },
  { name: 'Sage Green', hex: '#94A89A' },
  { name: 'Beige', hex: '#D6C3A5' },
  { name: 'Burgundy', hex: '#7A2E3A' },
  { name: 'Brown', hex: '#7D5A44' },
  { name: 'Grey', hex: '#9B9B9B' },
];

export const getColorSwatchHex = (colorName) => {
  if (!colorName) return '#D9D2CB';
  const match = COLOR_OPTIONS.find(
    (c) => c.name.toLowerCase() === colorName.trim().toLowerCase()
  );
  if (match) return match.hex;

  const lower = colorName.toLowerCase();
  if (lower.includes('pink') || lower.includes('rose')) return '#E8B4BC';
  if (lower.includes('lavender') || lower.includes('purple')) return '#C8BFE7';
  if (lower.includes('blue')) return '#6E91B5';
  if (lower.includes('red')) return '#C45B66';
  if (lower.includes('green')) return '#8BA893';
  if (lower.includes('yellow')) return '#E5C878';
  if (lower.includes('black')) return '#1F1D1B';
  if (lower.includes('white')) return '#F9F8F6';
  return '#CFC5BC';
};
