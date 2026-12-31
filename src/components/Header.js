import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, Radius, Spacing } from '../constants/theme';

const STATUS_STYLES = {
  pending: {
    dot: Colors.warning,
    bg: Colors.warningSoft,
    text: Colors.warning,
    label: 'Notifications: Not Configured (UI Mode)',
  },
  granted: {
    dot: Colors.success,
    bg: Colors.successSoft,
    text: Colors.success,
    label: 'Notifications: Allowed',
  },
  denied: {
    dot: Colors.danger,
    bg: Colors.dangerSoft,
    text: Colors.danger,
    label: 'Notifications: Disabled',
  },
};

/**
 * Reusable top banner displaying app title, today's date, and notification status.
 */
export default function Header({
  title,
  subtitle,
  dateLabel,
  permissionStatus = 'pending',
  onPermissionPress,
}) {
  const statusConfig = STATUS_STYLES[permissionStatus] || STATUS_STYLES.pending;

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.titleBlock}>
          <Text style={styles.eyebrow}>FACULTY TIMETABLE ASSISTANT</Text>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
      </View>

      {dateLabel ? (
        <View style={styles.metaRow}>
          <View style={styles.datePill}>
            <Text style={styles.dateText}>{dateLabel}</Text>
          </View>
        </View>
      ) : null}

      <Pressable
        onPress={onPermissionPress}
        disabled={!onPermissionPress}
        style={({ pressed }) => [
          styles.statusPill,
          { backgroundColor: statusConfig.bg },
          pressed && onPermissionPress ? styles.pressed : null,
        ]}>
        <View style={[styles.statusDot, { backgroundColor: statusConfig.dot }]} />
        <Text style={[styles.statusText, { color: statusConfig.text }]}>
          {statusConfig.label}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    gap: Spacing.sm,
    elevation: 3,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  titleBlock: {
    flex: 1,
    gap: Spacing.xs,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: Colors.primaryBorder,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.surface,
    lineHeight: 28,
  },
  subtitle: {
    fontSize: 14,
    color: Colors.primaryBorder,
    lineHeight: 20,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: Spacing.xs,
  },
  datePill: {
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  dateText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.surface,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: Spacing.sm,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radius.pill,
    marginTop: Spacing.xs,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: Radius.pill,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.85,
  },
});
