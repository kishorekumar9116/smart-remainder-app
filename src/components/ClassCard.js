import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing } from '../constants/theme';
import { formatTime12Hour } from '../utils/dateTime';

/**
 * Rounded timetable card displaying a single scheduled class and edit action.
 */
export default function ClassCard({
  classItem,
  onEdit,
  onDelete,
  isNextUp = false,
  showDay = false,
}) {
  return (
    <Pressable
      onPress={() => onEdit?.(classItem)}
      style={({ pressed }) => [
        styles.card,
        isNextUp && styles.nextUpCard,
        pressed && styles.pressed,
      ]}>
      <View style={styles.topRow}>
        <View style={styles.timeRow}>
          <View style={[styles.timeBadge, isNextUp && styles.nextUpTimeBadge]}>
            <Text style={[styles.timeText, isNextUp && styles.nextUpTimeText]}>
              {formatTime12Hour(classItem.startTime)}
            </Text>
          </View>
          {showDay ? (
            <View style={styles.dayBadge}>
              <Text style={styles.dayBadgeText}>{classItem.day}</Text>
            </View>
          ) : null}
          {isNextUp ? (
            <View style={styles.nextBadge}>
              <Text style={styles.nextBadgeText}>NEXT UP</Text>
            </View>
          ) : null}
        </View>

        {(onEdit || onDelete) ? (
          <View style={styles.actionsRow}>
            {onEdit ? (
              <Pressable
                onPress={() => onEdit(classItem)}
                hitSlop={8}
                style={({ pressed }) => [styles.editButton, pressed && styles.pressed]}>
                <Text style={styles.editButtonText}>Edit</Text>
              </Pressable>
            ) : null}
            {onDelete ? (
              <Pressable
                onPress={() => onDelete(classItem)}
                hitSlop={8}
                style={({ pressed }) => [styles.deleteButton, pressed && styles.pressed]}>
                <Text style={styles.deleteButtonText}>Delete</Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}
      </View>

      <Text style={styles.subject}>{classItem.subject}</Text>

      <View style={styles.metaRow}>
        <View style={styles.deptTag}>
          <Text style={styles.deptText}>{classItem.department}</Text>
        </View>
        <Text style={styles.roomText}>Room: {classItem.room}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    gap: Spacing.sm,
    elevation: 2,
  },
  nextUpCard: {
    borderColor: Colors.primaryLight,
    backgroundColor: Colors.primarySoft,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    flex: 1,
  },
  timeBadge: {
    backgroundColor: Colors.primarySoft,
    borderRadius: Radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  nextUpTimeBadge: {
    backgroundColor: Colors.primary,
  },
  timeText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },
  nextUpTimeText: {
    color: Colors.surface,
  },
  dayBadge: {
    backgroundColor: Colors.background,
    borderRadius: Radius.sm,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  dayBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  nextBadge: {
    backgroundColor: Colors.accentSoft,
    borderRadius: Radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  nextBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.accent,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  editButton: {
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 6,
    minHeight: 34,
    justifyContent: 'center',
  },
  editButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.primary,
  },
  deleteButton: {
    backgroundColor: Colors.dangerSoft,
    borderWidth: 1,
    borderColor: Colors.danger,
    borderRadius: Radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 6,
    minHeight: 34,
    justifyContent: 'center',
  },
  deleteButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.danger,
  },
  subject: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.text,
    lineHeight: 23,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  deptTag: {
    backgroundColor: Colors.background,
    borderRadius: Radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  deptText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  roomText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textMuted,
  },
  pressed: {
    opacity: 0.8,
  },
});
