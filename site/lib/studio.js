// Canvas-independent painting and studio primitives. Callers supply optical samples.
export { makeFilm, Studio, usesOil } from './studio/studio.js';
export { Easel, Oil } from './oil/oil.js';
export { Film } from './oil/paint.js';
export { Attention, overlap } from './hand/attention.js';
export { Following } from './hand/following.js';
export { Instruments } from './studio/tools.js';
export { attendLater } from './studio/absence.js';
export { declarations, forms, painter } from './observation/forms.js';
