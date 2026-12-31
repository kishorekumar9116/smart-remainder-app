import { useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ClassForm from '../components/ClassForm';
import { Colors, Radius, Spacing } from '../constants/theme';
import { useSchedule } from '../context/ScheduleContext';

/**
 * Screen for viewing and updating an existing scheduled class.
 */
export default function EditClassScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { getClassById, updateClass, deleteClass } = useSchedule();

  const classId = Array.isArray(id) ? id[0] : id;
  const existingClass = classId ? getClassById(classId) : null;

  if (!existingClass) {
    return (
      <SafeAreaView style={styles.errorContainer} edges={['bottom']}>
        <View style={styles.errorCard}>
          <Text style={styles.errorTitle}>Class Not Found</Text>
          <Text style={styles.errorMessage}>
            The selected class could not be found in the current timetable.
          </Text>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [
              styles.backButton,
              pressed && styles.pressed,
            ]}>
            <Text style={styles.backButtonText}>Back to Schedule</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const handleSaveChanges = async (values) => {
    const result = await updateClass(existingClass.id, values);
    if (result?.success) {
      router.back();
    }
    return result;
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Class',
      `Remove "${existingClass.subject}" on ${existingClass.day}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const result = await deleteClass(existingClass.id);
            if (result?.success) {
              router.back();
            } else if (result?.errors?.form) {
              Alert.alert('Delete Failed', result.errors.form);
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <View style={styles.introRow}>
        <View style={styles.intro}>
          <Text style={styles.introTitle}>Update Class Details</Text>
          <Text style={styles.introSubtitle}>
            Modify any field below and tap Save Changes to update your timetable.
          </Text>
        </View>
        <Pressable
          onPress={handleDelete}
          style={({ pressed }) => [styles.deletePill, pressed && styles.pressed]}>
          <Text style={styles.deletePillText}>Delete</Text>
        </Pressable>
      </View>

      <ClassForm
        initialValues={existingClass}
        submitLabel="Save Changes"
        onSubmit={handleSaveChanges}
        onCancel={() => router.back()}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  introRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    gap: Spacing.sm,
  },
  intro: {
    flex: 1,
    gap: Spacing.xs,
  },
  deletePill: {
    backgroundColor: Colors.dangerSoft,
    borderWidth: 1,
    borderColor: Colors.danger,
    borderRadius: Radius.md,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginTop: 2,
  },
  deletePillText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.danger,
  },
  introTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
  },
  introSubtitle: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  errorContainer: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    padding: Spacing.md,
  },
  errorCard: {
    backgroundColor: Colors.dangerSoft,
    borderWidth: 1,
    borderColor: Colors.danger,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.danger,
  },
  errorMessage: {
    fontSize: 14,
    color: Colors.danger,
    textAlign: 'center',
    lineHeight: 20,
  },
  backButton: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 12,
    marginTop: Spacing.xs,
  },
  backButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.surface,
  },
  pressed: {
    opacity: 0.85,
  },
});
