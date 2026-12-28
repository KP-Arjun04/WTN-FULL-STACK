import { API } from './api';

const photos = [
  [/\b(bananas?|plantains?)\b/i, 'banana'],
  [/\b(rice|basmati|masoori)\b/i, 'rice'],
  [/\b(mango|mangoes)\b/i, 'mango'],
  [/\b(spinach|palak)\b/i, 'spinach'],
  [/\b(onions?)\b/i, 'onion'],
  [/\b(millet|ragi)\b/i, 'millet'],
  [/\b(tomato|tomatoes)\b/i, 'tomato'],
  [/\b(guavas?)\b/i, 'guava'],
  [/\b(dal|lentils?|pulses?)\b/i, 'pulses'],
  [/\b(apples?)\b/i, 'apple'],
  [/\b(oranges?|mandarins?)\b/i, 'orange'],
  [/\b(wheat)\b/i, 'wheat'],
  [/\b(potatoes?)\b/i, 'potato'],
];

const drawings = {
  Fruits: '<ellipse cx="179" cy="151" rx="46" ry="51" fill="#d88c53"/><ellipse cx="240" cy="164" rx="43" ry="45" fill="#d3a35d"/><path d="M180 103 Q183 82 211 78 Q208 103 180 108" fill="#607d52"/><path d="M242 121 Q242 105 260 97" stroke="#526745" stroke-width="7" fill="none"/>',
  Vegetables: '<path d="M149 104 Q174 70 195 100 L171 205 Q153 218 149 104" fill="#cf8256"/><path d="M168 98 Q135 74 150 57 Q171 67 175 94 Q183 60 203 65 Q199 91 168 98" fill="#69865c"/><ellipse cx="238" cy="159" rx="43" ry="38" fill="#81976b"/>',
  Rice: '<path d="M112 150 Q200 121 288 150 Q278 205 200 210 Q125 204 112 150" fill="#a97751"/><ellipse cx="200" cy="148" rx="87" ry="27" fill="#e8d5a7"/><path d="M145 143 l13 5 m14 -13 l12 5 m13 8 l14 -5 m15 -10 l12 5 m-33 19 l12 3" stroke="#aa946d" stroke-width="4" stroke-linecap="round"/>',
  Wheat: '<path d="M150 218 L202 83 M187 217 L244 92 M212 219 L268 128" stroke="#8c754a" stroke-width="6"/><g fill="#c49b58"><ellipse cx="192" cy="106" rx="10" ry="23" transform="rotate(-32 192 106)"/><ellipse cx="208" cy="101" rx="10" ry="23" transform="rotate(36 208 101)"/><ellipse cx="232" cy="113" rx="10" ry="23" transform="rotate(-32 232 113)"/><ellipse cx="250" cy="105" rx="10" ry="23" transform="rotate(36 250 105)"/></g>',
  Grains: '<path d="M112 150 Q200 121 288 150 Q278 205 200 210 Q125 204 112 150" fill="#a97751"/><ellipse cx="200" cy="148" rx="87" ry="27" fill="#c5a16c"/><path d="M145 143 l13 5 m14 -13 l12 5 m13 8 l14 -5 m15 -10 l12 5 m-33 19 l12 3" stroke="#8c704e" stroke-width="4" stroke-linecap="round"/>',
  Pulses: '<path d="M112 150 Q200 121 288 150 Q278 205 200 210 Q125 204 112 150" fill="#a97751"/><ellipse cx="200" cy="148" rx="87" ry="27" fill="#ba815d"/><g fill="#e5b17d"><ellipse cx="155" cy="145" rx="9" ry="5"/><ellipse cx="180" cy="137" rx="9" ry="5"/><ellipse cx="203" cy="151" rx="9" ry="5"/><ellipse cx="229" cy="140" rx="9" ry="5"/><ellipse cx="250" cy="151" rx="9" ry="5"/></g>',
  Other: '<path d="M200 211 Q183 147 215 91" fill="none" stroke="#647e57" stroke-width="8"/><path d="M200 166 Q142 165 137 110 Q190 109 200 166 M206 141 Q211 89 266 80 Q262 132 206 141" fill="#829a70"/>',
};

function illustration(category) {
  const art = drawings[category] || drawings.Other;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260"><rect width="400" height="260" fill="#e5e8d7"/><circle cx="200" cy="143" r="104" fill="#d8dec5"/><path d="M54 220 Q200 203 346 220" fill="none" stroke="#bbc6a5" stroke-width="2"/>${art}</svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

export function productImage(product) {
  if (product.imageData) return product.imageData;
  if (product.hasImage && product.imageData !== '') return `${API}/products/${product.id}/image`;
  const photo = photos.find(([pattern]) => pattern.test(product.name || ''));
  return photo ? `/produce/${photo[1]}.jpg` : illustration(product.category);
}
