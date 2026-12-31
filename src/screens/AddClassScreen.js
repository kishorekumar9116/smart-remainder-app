import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ClassForm from '../components/ClassForm';
import { Colors, Spacing } from '../constants/theme';
import { useSchedule } from '../context/ScheduleContext';

/**
 * Screen for adding a new class entry to the in-memory weekly timetable.
 */
export default function AddClassScreen() {
  const router = useRouter();
  const { addClass } = useSchedule();

  const handleSave = async (values) => {
    const result = await addClass(values);
    if (result?.success) {
      router.back();
    }
    return result;
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <View style={styles.intro}>
        <Text style={styles.introTitle}>Schedule Details</Text>
        <Text style={styles.introSubtitle}>
          Enter the day, start time, department, subject, and classroom for this
          lecture.
        </Text>
      </View>

      <ClassForm
        submitLabel="Save Class"
        onSubmit={handleSave}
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
  intro: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    gap: Spacing.xs,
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
});
