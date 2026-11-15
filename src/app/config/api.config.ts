// URL de l'API local. Si canvio el port de json-server, només ho he de tocar aquí.
// Per arrencar-la: npm run api
export const API_BASE_URL = 'http://localhost:3000';

export const API_ENDPOINTS = {
  tasques: `${API_BASE_URL}/tasques`,
} as const;
