import { apiRequest } from "./api";

export function fetchStudioCatalog() {
  return apiRequest("/api/studio/catalog/");
}
