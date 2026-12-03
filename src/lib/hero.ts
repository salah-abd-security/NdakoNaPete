// Numéros des images d'en-tête. Pour chaque numéro N, le site cherche public/hero/N.jpg (photo)
// puis public/hero/N.svg (illustration de secours). Ajoutez un numéro ici pour ajouter une image.
export const HEROES = [1, 2, 3];
// L'image affichée en premier est tirée au hasard, puis les images défilent toutes les 6 secondes.
export const randomStart = () => Math.floor(Math.random() * HEROES.length);
