import { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { storageService } from '@/utils/storage';
import { colors } from '@/constants/theme';

/**
 * Root index - determines initial route based on onboarding status
 */
export default function Index() {
  useEffect(() => {
    async function checkOnboarding() {
      try {
        const isComplete = await storageService.isOnboardingComplete();
        if (isComplete) {
          router.replace('/(tabs)/dashboard');
        } else {
          router.replace('/welcome');
        }
      } catch (error) {
        console.error('Error checking onboarding:', error);
        // Default to welcome screen on error
        router.replace('/welcome');
      }
    }

    checkOnboarding();
  }, []);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={colors.accent} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.primary,
  },
});
