import AsyncStorage from '@react-native-async-storage/async-storage';

export const TIMETABLE_STORAGE_KEY = 'faculty_timetable';

/**
 * Serializes and saves the faculty timetable array to AsyncStorage.
 */
export async function saveTimetable(classes) {
  if (!Array.isArray(classes)) {
    throw new Error('Timetable data must be an array before saving.');
  }

  let serialized;
  try {
    serialized = JSON.stringify(classes);
  } catch (_err) {
    throw new Error('Failed to serialize timetable data for storage.');
  }

  try {
    await AsyncStorage.setItem(TIMETABLE_STORAGE_KEY, serialized);
  } catch (_err) {
    throw new Error('Unable to save timetable to device storage.');
  }
}

/**
 * Loads and parses the saved timetable array from AsyncStorage.
 * Returns an empty array when storage has no saved timetable yet.
 */
export async function loadTimetable() {
  let rawValue;
  try {
    rawValue = await AsyncStorage.getItem(TIMETABLE_STORAGE_KEY);
  } catch (_err) {
    throw new Error('Unable to retrieve timetable from device storage.');
  }

  if (rawValue === null || rawValue === undefined || rawValue.trim() === '') {
    return [];
  }

  let parsed;
  try {
    parsed = JSON.parse(rawValue);
  } catch (_err) {
    throw new Error('Saved timetable contains invalid JSON data.');
  }

  if (!Array.isArray(parsed)) {
    throw new Error('Saved timetable data has an unexpected format.');
  }

  return parsed;
}

/**
 * Removes the saved timetable from AsyncStorage.
 */
export async function clearTimetable() {
  try {
    await AsyncStorage.removeItem(TIMETABLE_STORAGE_KEY);
  } catch (_err) {
    throw new Error('Unable to clear saved timetable from device storage.');
  }
}
