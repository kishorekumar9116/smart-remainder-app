import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing } from '../constants/theme';
import { CLASS_DAYS } from '../data/dummySchedule';

/**
 * Reusable dropdown selector for choosing a class day (Wednesday through Saturday).
 */
export default function DaySelector({
  selectedDay,
  onSelectDay,
  days = CLASS_DAYS,
  includeAllOption = false,
  label,
  error,
}) {
  const [modalVisible, setModalVisible] = useState(false);

  const options = includeAllOption ? ['All Days', ...days] : days;

  const handleSelect = (day) => {
    onSelectDay(day);
    setModalVisible(false);
  };

  return (
    <View style={styles.wrapper}>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      <Pressable
        onPress={() => setModalVisible(true)}
        style={({ pressed }) => [
          styles.trigger,
          error ? styles.triggerError : null,
          pressed ? styles.pressed : null,
        ]}>
        <Text style={[styles.valueText, !selectedDay && styles.placeholderText]}>
          {selectedDay || 'Select a day'}
        </Text>
        <Text style={styles.chevron}>▾</Text>
      </Pressable>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}>
        <Pressable
          style={styles.backdrop}
          onPress={() => setModalVisible(false)}>
          <View style={styles.dropdownCard}>
            <Text style={styles.modalTitle}>Select Class Day</Text>
            {options.map((day) => {
              const isSelected = selectedDay === day;
              return (
                <Pressable
                  key={day}
                  onPress={() => handleSelect(day)}
                  style={({ pressed }) => [
                    styles.optionRow,
                    isSelected && styles.optionRowSelected,
                    pressed && styles.pressed,
                  ]}>
                  <Text
                    style={[
                      styles.optionText,
                      isSelected && styles.optionTextSelected,
                    ]}>
                    {day}
                  </Text>
                  {isSelected ? <Text style={styles.checkmark}>✓</Text> : null}
                </Pressable>
              );
            })}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: Spacing.xs,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  trigger: {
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
  triggerError: {
    borderColor: Colors.danger,
  },
  valueText: {
    fontSize: 15,
    fontWeight: '500',
    color: Colors.text,
  },
  placeholderText: {
    color: Colors.textMuted,
  },
  chevron: {
    fontSize: 16,
    color: Colors.textSecondary,
  },
  errorText: {
    fontSize: 12,
    color: Colors.danger,
    fontWeight: '500',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  dropdownCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    gap: Spacing.xs,
    elevation: 6,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: Spacing.xs,
    paddingHorizontal: Spacing.xs,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    minHeight: 46,
    borderRadius: Radius.md,
  },
  optionRowSelected: {
    backgroundColor: Colors.primarySoft,
  },
  optionText: {
    fontSize: 15,
    fontWeight: '500',
    color: Colors.text,
  },
  optionTextSelected: {
    fontWeight: '700',
    color: Colors.primary,
  },
  checkmark: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.primary,
  },
  pressed: {
    opacity: 0.85,
  },
});
