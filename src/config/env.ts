export const env = {
  dataSource: import.meta.env.VITE_DATA_SOURCE ?? 'mock',
  apiUrl: import.meta.env.VITE_API_URL ?? '/api',
}
