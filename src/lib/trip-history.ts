const STORAGE_KEY = "tripHistory";

export interface TripRecord {
  start: [number, number];
  end: [number, number];
  path: [number, number][];
  originName: string;
  destName: string;
  completedAt: number;
}

export function loadTripHistory(): TripRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveTripToHistory(trip: TripRecord): void {
  const history = loadTripHistory();
  history.push(trip);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
}

export function clearTripHistory(): void {
  localStorage.removeItem(STORAGE_KEY);
}
