export const env = {
  /** Raíz de la API, sin barra final. */
  apiUrl: (import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api').replace(/\/$/, ''),
}
