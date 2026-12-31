import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Colors, Radius, Spacing } from '../constants/theme';
import { CLASS_DAYS } from '../data/dummySchedule';
import { validateClassInput } from '../services/classService';
import {
  dateToTimeString,
  formatTime12Hour,
  timeStringToDate,
} from '../utils/dateTime';
import DaySelector from './DaySelector';

/**
 * Shared class form used by both AddClassScreen and EditClassScreen.
 */
export default function ClassForm({
  initialValues,
  submitLabel,
  onSubmit,
  onCancel,
}) {
  const [day, setDay] = useState(initialValues?.day || CLASS_DAYS[0]);
  const [startTime, setStartTime] = useState(initialValues?.startTime || '09:00');
  const [department, setDepartment] = useState(initialValues?.department || '');
  const [subject, setSubject] = useState(initialValues?.subject || '');
  const [room, setRoom] = useState(initialValues?.room || '');
  const [showIosPicker, setShowIosPicker] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const openTimePicker = () => {
    const pickerValue = timeStringToDate(startTime);

    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: pickerValue,
        mode: 'time',
        is24Hour: false,
        onValueChange: (_event, selectedDate) => {
          if (selectedDate) {
            setStartTime(dateToTimeString(selectedDate));
            setErrors((prev) => ({ ...prev, startTime: null }));
          }
        },
      });
      return;
    }

    setShowIosPicker((prev) => !prev);
  };

  const handleTimeChange = (_event, selectedDate) => {
    if (selectedDate) {
      setStartTime(dateToTimeString(selectedDate));
      setErrors((prev) => ({ ...prev, startTime: null }));
    }
  };

  const validateAndSubmit = async () => {
    if (isSubmitting) {
      return;
    }

    const validation = validateClassInput({
      day,
      startTime,
      department,
      subject,
      room,
    });

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await onSubmit(validation.normalized);
      if (result && result.success === false && result.errors) {
        setErrors(result.errors);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const hasErrors = Object.values(errors).some(Boolean);

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled">
        {hasErrors ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>
              {errors.form || 'Please fix the highlighted fields before saving.'}
            </Text>
          </View>
        ) : null}

        <View style={styles.formCard}>
          <DaySelector
            label="Day of Week"
            days={CLASS_DAYS}
            selectedDay={day}
            onSelectDay={(selected) => {
              setDay(selected);
              setErrors((prev) => ({ ...prev, day: null }));
            }}
            error={errors.day}
          />

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Start Time</Text>
            {Platform.OS === 'web' ? (
              <TextInput
                value={startTime}
                onChangeText={(value) => {
                  setStartTime(value);
                  setErrors((prev) => ({ ...prev, startTime: null }));
                }}
                placeholder="HH:MM (24h, e.g. 09:30)"
                placeholderTextColor={Colors.textMuted}
                style={[styles.input, errors.startTime && styles.inputError]}
              />
            ) : (
              <Pressable
                onPress={openTimePicker}
                style={({ pressed }) => [
                  styles.timeTrigger,
                  errors.startTime && styles.inputError,
                  pressed && styles.pressed,
                ]}>
                <Text style={styles.timeValue}>{formatTime12Hour(startTime)}</Text>
                <Text style={styles.timeHint}>Tap to change</Text>
              </Pressable>
            )}
            {errors.startTime ? (
              <Text style={styles.fieldError}>{errors.startTime}</Text>
            ) : null}

            {Platform.OS === 'ios' && showIosPicker ? (
              <DateTimePicker
                value={timeStringToDate(startTime)}
                mode="time"
                display="spinner"
                onValueChange={handleTimeChange}
              />
            ) : null}
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Department</Text>
            <TextInput
              value={department}
              onChangeText={(value) => {
                setDepartment(value);
                if (errors.department) {
                  setErrors((prev) => ({ ...prev, department: null }));
                }
              }}
              placeholder="e.g. Computer Science"
              placeholderTextColor={Colors.textMuted}
              style={[styles.input, errors.department && styles.inputError]}
            />
            {errors.department ? (
              <Text style={styles.fieldError}>{errors.department}</Text>
            ) : null}
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Subject</Text>
            <TextInput
              value={subject}
              onChangeText={(value) => {
                setSubject(value);
                if (errors.subject) {
                  setErrors((prev) => ({ ...prev, subject: null }));
                }
              }}
              placeholder="e.g. Data Structures & Algorithms"
              placeholderTextColor={Colors.textMuted}
              style={[styles.input, errors.subject && styles.inputError]}
            />
            {errors.subject ? (
              <Text style={styles.fieldError}>{errors.subject}</Text>
            ) : null}
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Room</Text>
            <TextInput
              value={room}
              onChangeText={(value) => {
                setRoom(value);
                if (errors.room) {
                  setErrors((prev) => ({ ...prev, room: null }));
                }
              }}
              placeholder="e.g. LH-204"
              placeholderTextColor={Colors.textMuted}
              style={[styles.input, errors.room && styles.inputError]}
            />
            {errors.room ? (
              <Text style={styles.fieldError}>{errors.room}</Text>
            ) : null}
          </View>
        </View>

        <View style={styles.actions}>
          <Pressable
            onPress={validateAndSubmit}
            disabled={isSubmitting}
            style={({ pressed }) => [
              styles.saveButton,
              isSubmitting && styles.disabledButton,
              pressed && !isSubmitting && styles.pressed,
            ]}>
            <Text style={styles.saveButtonText}>
              {isSubmitting ? 'Saving...' : submitLabel}
            </Text>
          </Pressable>

          <Pressable
            onPress={onCancel}
            style={({ pressed }) => [styles.cancelButton, pressed && styles.pressed]}>
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    padding: Spacing.md,
    gap: Spacing.md,
  },
  errorBanner: {
    backgroundColor: Colors.dangerSoft,
    borderWidth: 1,
    borderColor: Colors.danger,
    borderRadius: Radius.md,
    padding: Spacing.md,
  },
  errorBannerText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.danger,
  },
  formCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    gap: Spacing.md,
    elevation: 2,
  },
  fieldGroup: {
    gap: Spacing.xs,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  input: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    minHeight: 48,
    fontSize: 15,
    color: Colors.text,
  },
  timeTrigger: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timeValue: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
  },
  timeHint: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.primaryLight,
  },
  inputError: {
    borderColor: Colors.danger,
  },
  fieldError: {
    fontSize: 12,
    fontWeight: '500',
    color: Colors.danger,
  },
  actions: {
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  saveButton: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.surface,
  },
  cancelButton: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  pressed: {
    opacity: 0.85,
  },
  disabledButton: {
    opacity: 0.6,
  },
});
