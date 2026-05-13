export function unwrapResults(response) {
  if (!response) {
    return [];
  }
  return Array.isArray(response) ? response : response.results || [];
}
