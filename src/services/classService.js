import { CLASS_DAYS } from '../data/dummySchedule';
import { timeStringToMinutes } from '../utils/dateTime';

const TIME_24H_REGEX = /^([01]?\d|2[0-3]):([0-5]\d)$/;

let idCounter = 0;

/**
 * Generates a unique identifier for each class entry.
 */
export function generateClassId() {
  idCounter += 1;
  const randomSuffix = Math.random().toString(36).slice(2, 6);
  return `cls-${Date.now()}-${idCounter}-${randomSuffix}`;
}

/**
 * Normalizes a valid 24-hour time string (e.g. "9:30" -> "09:30").
 */
export function normalizeTimeString(timeStr) {
  if (typeof timeStr !== 'string') {
    return '';
  }
  const trimmed = timeStr.trim();
  const match = TIME_24H_REGEX.exec(trimmed);
  if (!match) {
    return '';
  }
  const hours = match[1].padStart(2, '0');
  const minutes = match[2];
  return `${hours}:${minutes}`;
}

/**
 * Validates class form or object fields and returns normalized data or errors.
 */
export function validateClassInput(input = {}) {
  const errors = {};

  const day = typeof input.day === 'string' ? input.day.trim() : '';
  const department =
    typeof input.department === 'string' ? input.department.trim() : '';
  const subject = typeof input.subject === 'string' ? input.subject.trim() : '';
  const room = typeof input.room === 'string' ? input.room.trim() : '';
  const normalizedTime = normalizeTimeString(input.startTime);

  if (!day || !CLASS_DAYS.includes(day)) {
    errors.day = 'Please select a valid day (Wednesday through Saturday).';
  }
  if (!normalizedTime) {
    errors.startTime = 'Please provide a valid start time (HH:MM).';
  }
  if (!department) {
    errors.department = 'Department is required.';
  }
  if (!subject) {
    errors.subject = 'Subject is required.';
  }
  if (!room) {
    errors.room = 'Room number or hall is required.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    normalized: {
      day,
      startTime: normalizedTime,
      department,
      subject,
      room,
    },
  };
}

/**
 * Builds a consistent class object structure.
 */
export function createClassObject(input, existingId = null, existingNotificationId = null) {
  return {
    id: existingId || generateClassId(),
    day: input.day,
    startTime: input.startTime,
    department: input.department,
    subject: input.subject,
    room: input.room,
    notificationId:
      input.notificationId !== undefined
        ? input.notificationId
        : existingNotificationId,
  };
}

/**
 * Sorts classes by weekday order (Wednesday-Saturday) and then by startTime.
 */
export function sortClasses(classes = []) {
  return [...classes].sort((a, b) => {
    const dayIndexA = CLASS_DAYS.indexOf(a.day);
    const dayIndexB = CLASS_DAYS.indexOf(b.day);
    const safeDayA = dayIndexA === -1 ? Number.MAX_SAFE_INTEGER : dayIndexA;
    const safeDayB = dayIndexB === -1 ? Number.MAX_SAFE_INTEGER : dayIndexB;

    if (safeDayA !== safeDayB) {
      return safeDayA - safeDayB;
    }

    return timeStringToMinutes(a.startTime) - timeStringToMinutes(b.startTime);
  });
}

/**
 * Adds a validated new class to the timetable array and returns a sorted copy.
 */
export function addClass(classes = [], classInput) {
  const validation = validateClassInput(classInput);
  if (!validation.isValid) {
    const error = new Error('Invalid class details.');
    error.validationErrors = validation.errors;
    throw error;
  }

  const newClass = createClassObject({
    ...validation.normalized,
    notificationId: classInput?.notificationId ?? null,
  });

  return sortClasses([...classes, newClass]);
}

/**
 * Updates an existing class by ID and returns a sorted copy of the timetable.
 */
export function updateClass(classes = [], id, updatedInput) {
  const existing = classes.find((item) => item.id === id);
  if (!existing) {
    throw new Error(`Class with id "${id}" was not found.`);
  }

  const mergedInput = {
    ...existing,
    ...updatedInput,
  };
  const validation = validateClassInput(mergedInput);
  if (!validation.isValid) {
    const error = new Error('Invalid class details.');
    error.validationErrors = validation.errors;
    throw error;
  }

  const updatedList = classes.map((item) =>
    item.id === id
      ? createClassObject(
          {
            ...validation.normalized,
            notificationId:
              updatedInput?.notificationId !== undefined
                ? updatedInput.notificationId
                : item.notificationId ?? null,
          },
          item.id,
          item.notificationId ?? null
        )
      : item
  );

  return sortClasses(updatedList);
}

/**
 * Removes a class by ID and returns the remaining sorted classes.
 */
export function deleteClass(classes = [], id) {
  return sortClasses(classes.filter((item) => item.id !== id));
}

/**
 * Returns all classes for a given weekday sorted by start time.
 */
export function getClassesByDay(classes = [], day) {
  if (!day) {
    return [];
  }
  return sortClasses(classes.filter((item) => item.day === day));
}
