export const AVAILABLE_LOCATIONS = ["A1", "A2", "A3", "B1", "B2", "B3", "C1", "C2", "C3"] as const;

export type Location = typeof AVAILABLE_LOCATIONS[number];

export function isValidLocation(location: string): location is Location {
  return AVAILABLE_LOCATIONS.includes(location as Location);
}
