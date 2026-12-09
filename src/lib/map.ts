export const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
export const TILE_ATTR = '© les contributeurs d’<a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
export const KIN_CENTER: [number, number] = [-4.325, 15.322];
// Centres approximatifs des communes, pour placer la carte au bon endroit. À affiner si besoin.
export const COMMUNE_CENTERS: Record<string, [number, number]> = {
  "Bandalungwa": [-4.34, 15.29], "Barumbu": [-4.328, 15.318], "Bumbu": [-4.383, 15.29], "Gombe": [-4.308, 15.30],
  "Kalamu": [-4.35, 15.31], "Kasa-Vubu": [-4.34, 15.305], "Kimbanseke": [-4.43, 15.41], "Kinshasa": [-4.328, 15.305],
  "Kintambo": [-4.32, 15.275], "Kisenso": [-4.41, 15.34], "Lemba": [-4.39, 15.325], "Limete": [-4.37, 15.35],
  "Lingwala": [-4.33, 15.295], "Makala": [-4.39, 15.285], "Maluku": [-4.05, 15.95], "Masina": [-4.385, 15.40],
  "Matete": [-4.38, 15.33], "Mont-Ngafula": [-4.46, 15.27], "Ndjili": [-4.39, 15.385], "Ngaba": [-4.38, 15.305],
  "Ngaliema": [-4.36, 15.25], "Ngiri-Ngiri": [-4.35, 15.30], "Nsele": [-4.33, 15.50], "Selembao": [-4.38, 15.265],
};
