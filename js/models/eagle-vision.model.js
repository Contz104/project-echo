/**
 * PROJECT ECHO — Division 03: EAGLE VISION Data Models & Validation
 * Belongs exclusively to Firebase Project: eagle-vision
 */

export const SEED_HISTORICAL_LOCATIONS = Object.freeze([
  { id: 'masyaf', name: 'Masyaf', region: 'Syria', period: '12th Century CE', lat: 35.0653, lng: 36.3406 },
  { id: 'jerusalem', name: 'Jerusalem', region: 'Levant', period: '12th Century CE', lat: 31.7767, lng: 35.2345 },
  { id: 'florence', name: 'Florence', region: 'Italy', period: '15th Century Renaissance', lat: 43.7696, lng: 11.2558 },
  { id: 'rome', name: 'Rome', region: 'Italy', period: '16th Century Renaissance', lat: 41.9028, lng: 12.4964 },
  { id: 'constantinople', name: 'Constantinople', region: 'Ottoman Empire / Istanbul', period: '16th Century CE', lat: 41.0082, lng: 28.9784 }
]);

export function validateCoordinates(lat, lng) {
  const numLat = Number(lat);
  const numLng = Number(lng);
  const valid = Number.isFinite(numLat) && Number.isFinite(numLng)
    && numLat >= -90 && numLat <= 90
    && numLng >= -180 && numLng <= 180;
  return { valid, lat: numLat, lng: numLng };
}
