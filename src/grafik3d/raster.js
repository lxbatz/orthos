// Raster der Karten: 1 Kachel = 2 Welteinheiten. Kachel (tx, ty) hat ihre Mitte bei (tx*2+1, ty*2+1) in x/z.

export const E = 2; // Welteinheiten pro Kachel
export const welt = (t) => t * E + E / 2;
