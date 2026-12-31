import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ClassCard from '../components/ClassCard';
import DaySelector from '../components/DaySelector';
import EmptySchedule from '../components/EmptySchedule';
import Header from '../components/Header';
import TestAlarmButton from '../components/TestAlarmButton';
import { Colors, Radius, Spacing } from '../constants/theme';
import { useSchedule } from '../context/ScheduleContext';
import { CLASS_DAYS } from '../data/dummySchedule';
import {
  getNextUpcomingClass,
  getTodayInfo,
} from '../utils/dateTime';

/**
 * Main faculty dashboard showing today's summary, next class, and weekly timetable.
 */
export default function HomeScreen() {
  const router = useRouter();
  const {
    classes,
    isLoading,
    error,
    saveError,
    setSaveError,
    deleteClass,
    clearAllClasses,
    getClassesByDay,
    refreshSchedule,
  } = useSchedule();
  const [selectedFilterDay, setSelectedFilterDay] = useState('All Days');

  const { weekday, formattedDate } = getTodayInfo();
  const todayClasses = getClassesByDay(weekday);
  const nextUpcomingClass = getNextUpcomingClass(classes);

  const visibleDays =
    selectedFilterDay === 'All Days' ? CLASS_DAYS : [selectedFilterDay];

  const handleOpenAdd = () => {
    router.push('/add-class');
  };

  const handleOpenEdit = (classItem) => {
    router.push({
      pathname: '/edit-class',
      params: { id: classItem.id },
    });
  };

  const handleDeleteClass = (classItem) => {
    Alert.alert(
      'Delete Class',
      `Are you sure you want to remove "${classItem.subject}" on ${classItem.day}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const result = await deleteClass(classItem.id);
            if (result?.success === false && result?.errors?.form) {
              Alert.alert('Save Error', result.errors.form);
            }
          },
        },
      ]
    );
  };

  const handleClearAll = () => {
    Alert.alert(
      'Clear Saved Timetable',
      'This will remove all saved classes from device storage. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            const result = await clearAllClasses();
            if (result?.success === false && result?.errors?.form) {
              Alert.alert('Storage Error', result.errors.form);
            }
          },
        },
      ]
    );
  };

  const handleTestAlarm = () => {
    const targetText = nextUpcomingClass
      ? `Previewing alarm UI for "${nextUpcomingClass.subject}" (${nextUpcomingClass.room}).`
      : 'Previewing alarm UI. Notifications will be connected in the next phase.';
    Alert.alert('Test Alarm (UI Preview)', targetText);
  };

  const handlePermissionPress = () => {
    Alert.alert(
      'Notification Permission Status',
      'Status indicator only. Notification permissions and reminders will be implemented in a later phase.'
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={refreshSchedule}
            colors={[Colors.primary]}
          />
        }>
        <Header
          title="Smart Faculty Class Reminder"
          subtitle="Manage your weekly teaching timetable and class rooms."
          dateLabel={formattedDate}
          permissionStatus="pending"
          onPermissionPress={handlePermissionPress}
        />

        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Today&apos;s Classes</Text>
            <Text style={styles.summaryValue}>{todayClasses.length}</Text>
            <Text style={styles.summaryHint}>{weekday}</Text>
          </View>

          <View style={styles.summaryCard}>
            <Text style={styles.summaryLabel}>Weekly Total</Text>
            <Text style={styles.summaryValue}>{classes.length}</Text>
            <Text style={styles.summaryHint}>Wed – Sat</Text>
          </View>
        </View>

        <View style={styles.actionRow}>
          <Pressable
            onPress={handleOpenAdd}
            style={({ pressed }) => [
              styles.addButton,
              pressed && styles.pressed,
            ]}>
            <Text style={styles.addButtonText}>+ Add Class</Text>
          </Pressable>

          <View style={styles.testAlarmWrapper}>
            <TestAlarmButton onPress={handleTestAlarm} />
          </View>
        </View>

        {saveError ? (
          <View style={styles.saveErrorBanner}>
            <Text style={styles.saveErrorText}>{saveError}</Text>
            <Pressable onPress={() => setSaveError(null)} hitSlop={8}>
              <Text style={styles.dismissText}>Dismiss</Text>
            </Pressable>
          </View>
        ) : null}

        {isLoading ? (
          <View style={styles.stateCard}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.stateTitle}>Loading Weekly Schedule...</Text>
            <Text style={styles.stateMessage}>
              Retrieving your saved timetable from device storage.
            </Text>
          </View>
        ) : error ? (
          <View style={[styles.stateCard, styles.errorCard]}>
            <Text style={styles.errorTitle}>Unable to Load Timetable</Text>
            <Text style={styles.errorMessage}>{error}</Text>
            <View style={styles.errorActionsRow}>
              <Pressable
                onPress={refreshSchedule}
                style={({ pressed }) => [
                  styles.retryButton,
                  pressed && styles.pressed,
                ]}>
                <Text style={styles.retryButtonText}>Try Again</Text>
              </Pressable>
              <Pressable
                onPress={handleClearAll}
                style={({ pressed }) => [
                  styles.resetButton,
                  pressed && styles.pressed,
                ]}>
                <Text style={styles.resetButtonText}>Reset Storage</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Next Upcoming Class</Text>
              {nextUpcomingClass ? (
                <ClassCard
                  classItem={nextUpcomingClass}
                  isNextUp
                  showDay
                  onEdit={handleOpenEdit}
                />
              ) : (
                <EmptySchedule
                  title="No Upcoming Classes Today"
                  message={`You have no remaining classes scheduled for ${weekday}.`}
                  actionLabel="+ Schedule a Class"
                  onAction={handleOpenAdd}
                />
              )}
            </View>

            <View style={styles.section}>
              <View style={styles.timetableHeader}>
                <View style={styles.timetableTitleRow}>
                  <Text style={styles.sectionTitle}>Weekly Class Schedule</Text>
                  {classes.length > 0 ? (
                    <Pressable onPress={handleClearAll} hitSlop={8}>
                      <Text style={styles.clearAllText}>Clear All</Text>
                    </Pressable>
                  ) : null}
                </View>
                <View style={styles.filterBox}>
                  <DaySelector
                    days={CLASS_DAYS}
                    includeAllOption
                    selectedDay={selectedFilterDay}
                    onSelectDay={setSelectedFilterDay}
                  />
                </View>
              </View>

              {visibleDays.map((day) => {
                const dayClasses = getClassesByDay(day);

                return (
                  <View key={day} style={styles.dayGroup}>
                    <View style={styles.dayGroupHeader}>
                      <Text style={styles.dayGroupTitle}>{day}</Text>
                      <View style={styles.dayCountBadge}>
                        <Text style={styles.dayCountText}>
                          {dayClasses.length}{' '}
                          {dayClasses.length === 1 ? 'class' : 'classes'}
                        </Text>
                      </View>
                    </View>

                    {dayClasses.length > 0 ? (
                      <View style={styles.cardsList}>
                        {dayClasses.map((item) => (
                          <ClassCard
                            key={item.id}
                            classItem={item}
                            onEdit={handleOpenEdit}
                            onDelete={handleDeleteClass}
                          />
                        ))}
                      </View>
                    ) : (
                      <EmptySchedule
                        title={`No Classes on ${day}`}
                        message={`Tap "+ Add Class" to add a lecture or lab for ${day}.`}
                      />
                    )}
                  </View>
                );
              })}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: Spacing.md,
    gap: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    gap: Spacing.xs,
    elevation: 2,
  },
  summaryLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  summaryValue: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.primary,
  },
  summaryHint: {
    fontSize: 12,
    fontWeight: '500',
    color: Colors.textMuted,
  },
  actionRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'center',
  },
  addButton: {
    flex: 1,
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.md,
    elevation: 2,
  },
  addButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.surface,
  },
  testAlarmWrapper: {
    flex: 1,
  },
  section: {
    gap: Spacing.sm,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
  },
  timetableHeader: {
    gap: Spacing.sm,
  },
  timetableTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  clearAllText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.danger,
  },
  saveErrorBanner: {
    backgroundColor: Colors.dangerSoft,
    borderWidth: 1,
    borderColor: Colors.danger,
    borderRadius: Radius.md,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  saveErrorText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.danger,
  },
  dismissText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.danger,
  },
  errorActionsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  resetButton: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.danger,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    borderRadius: Radius.md,
  },
  resetButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.danger,
  },
  filterBox: {
    width: '100%',
  },
  dayGroup: {
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  dayGroupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xs,
  },
  dayGroupTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.primary,
  },
  dayCountBadge: {
    backgroundColor: Colors.primarySoft,
    borderRadius: Radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  dayCountText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primary,
  },
  cardsList: {
    gap: Spacing.sm,
  },
  stateCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  stateTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },
  stateMessage: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  errorCard: {
    backgroundColor: Colors.dangerSoft,
    borderColor: Colors.danger,
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.danger,
  },
  errorMessage: {
    fontSize: 14,
    color: Colors.danger,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: Colors.danger,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    borderRadius: Radius.md,
    marginTop: Spacing.xs,
  },
  retryButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.surface,
  },
  pressed: {
    opacity: 0.85,
  },
});
