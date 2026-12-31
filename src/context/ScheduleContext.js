import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  addClass as addClassService,
  deleteClass as deleteClassService,
  getClassesByDay as getClassesByDayService,
  sortClasses,
  updateClass as updateClassService,
  validateClassInput,
} from '../services/classService';
import {
  clearTimetable,
  loadTimetable,
  saveTimetable,
} from '../storage/timetableStorage';

const ScheduleContext = createContext(null);

/**
 * Provides timetable state synchronized with AsyncStorage and guarded against
 * overwriting persisted data before initial hydration finishes.
 */
export function ScheduleProvider({ children }) {
  const [classes, setClasses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saveError, setSaveError] = useState(null);

  const hasLoadedRef = useRef(false);

  const hydrateTimetable = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setSaveError(null);

    try {
      const savedClasses = await loadTimetable();
      setClasses(sortClasses(savedClasses));
      hasLoadedRef.current = true;
    } catch (err) {
      hasLoadedRef.current = false;
      setError(err.message || 'Unable to load saved timetable.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    hydrateTimetable();
  }, [hydrateTimetable]);

  const persistUpdate = async (previousClasses, nextClasses) => {
    setSaveError(null);
    setClasses(nextClasses);

    try {
      await saveTimetable(nextClasses);
      return { success: true };
    } catch (err) {
      setClasses(previousClasses);
      const message = err.message || 'Failed to save timetable changes.';
      setSaveError(message);
      return { success: false, errors: { form: message } };
    }
  };

  const addClass = async (newClass) => {
    if (!hasLoadedRef.current) {
      return {
        success: false,
        errors: { form: 'Timetable is still loading. Please try again.' },
      };
    }

    const validation = validateClassInput(newClass);
    if (!validation.isValid) {
      return { success: false, errors: validation.errors };
    }

    const previousClasses = classes;
    const nextClasses = addClassService(previousClasses, newClass);
    return persistUpdate(previousClasses, nextClasses);
  };

  const updateClass = async (id, updatedFields) => {
    if (!hasLoadedRef.current) {
      return {
        success: false,
        errors: { form: 'Timetable is still loading. Please try again.' },
      };
    }

    const existing = classes.find((item) => item.id === id);
    if (!existing) {
      return { success: false, errors: { form: 'Class not found.' } };
    }

    const validation = validateClassInput({ ...existing, ...updatedFields });
    if (!validation.isValid) {
      return { success: false, errors: validation.errors };
    }

    const previousClasses = classes;
    const nextClasses = updateClassService(previousClasses, id, updatedFields);
    return persistUpdate(previousClasses, nextClasses);
  };

  const deleteClass = async (id) => {
    if (!hasLoadedRef.current) {
      return {
        success: false,
        errors: { form: 'Timetable is still loading. Please try again.' },
      };
    }

    const previousClasses = classes;
    const nextClasses = deleteClassService(previousClasses, id);
    return persistUpdate(previousClasses, nextClasses);
  };

  const clearAllClasses = async () => {
    setSaveError(null);
    try {
      await clearTimetable();
      setClasses([]);
      setError(null);
      hasLoadedRef.current = true;
      return { success: true };
    } catch (err) {
      const message = err.message || 'Unable to clear saved timetable.';
      setSaveError(message);
      return { success: false, errors: { form: message } };
    }
  };

  const getClassById = (id) => classes.find((item) => item.id === id) || null;

  const getClassesByDay = (day) => getClassesByDayService(classes, day);

  return (
    <ScheduleContext.Provider
      value={{
        classes,
        isLoading,
        error,
        saveError,
        setSaveError,
        addClass,
        updateClass,
        deleteClass,
        clearAllClasses,
        getClassById,
        getClassesByDay,
        refreshSchedule: hydrateTimetable,
      }}>
      {children}
    </ScheduleContext.Provider>
  );
}

export function useSchedule() {
  const context = useContext(ScheduleContext);
  if (!context) {
    throw new Error('useSchedule must be used within a ScheduleProvider');
  }
  return context;
}
