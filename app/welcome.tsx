import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Button } from '@/components/Button';
import { storageService } from '@/utils/storage';
import { colors, spacing, typography } from '@/constants/theme';

export default function WelcomeScreen() {
  const handleGetStarted = async () => {
    try {
      await storageService.completeOnboarding();
      router.replace('/(tabs)/dashboard');
    } catch (error) {
      console.error('Error completing onboarding:', error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />
      <View style={styles.content}>
        <Animated.View
          entering={FadeInDown.delay(200).springify()}
          style={styles.heroSection}
        >
          <View style={styles.iconContainer}>
            <Text style={styles.icon}>💰</Text>
          </View>
          <Text style={styles.title}>Welcome to Finviz</Text>
          <Text style={styles.subtitle}>
            Your personal AI finance assistant
          </Text>
        </Animated.View>

        <Animated.View
          entering={FadeInDown.delay(400).springify()}
          style={styles.featuresSection}
        >
          <FeatureItem
            icon="📊"
            title="Track Your Finances"
            description="Easily monitor your income and expenses"
          />
          <FeatureItem
            icon="🎯"
            title="Smart Insights"
            description="Get AI-powered financial guidance"
          />
          <FeatureItem
            icon="🔒"
            title="Secure & Private"
            description="Your data stays on your device"
          />
        </Animated.View>

        <Animated.View
          entering={FadeInDown.delay(600).springify()}
          style={styles.buttonContainer}
        >
          <Button
            title="Get Started"
            onPress={handleGetStarted}
            variant="accent"
            size="large"
            fullWidth
          />
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

interface FeatureItemProps {
  icon: string;
  title: string;
  description: string;
}

function FeatureItem({ icon, title, description }: FeatureItemProps) {
  return (
    <View style={styles.featureItem}>
      <Text style={styles.featureIcon}>{icon}</Text>
      <View style={styles.featureText}>
        <Text style={styles.featureTitle}>{title}</Text>
        <Text style={styles.featureDescription}>{description}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    justifyContent: 'space-between',
    paddingBottom: spacing.xl,
  },
  heroSection: {
    alignItems: 'center',
    marginTop: spacing.xxl * 2,
  },
  iconContainer: {
    width: 120,
    height: 120,
    backgroundColor: colors.accent,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  icon: {
    fontSize: 64,
  },
  title: {
    ...typography.h1,
    color: colors.card,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.bodyLarge,
    color: colors.textLight,
    textAlign: 'center',
  },
  featuresSection: {
    gap: spacing.lg,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  featureIcon: {
    fontSize: 32,
    width: 50,
  },
  featureText: {
    flex: 1,
  },
  featureTitle: {
    ...typography.h3,
    color: colors.card,
    marginBottom: spacing.xs,
  },
  featureDescription: {
    ...typography.caption,
    color: colors.textLight,
  },
  buttonContainer: {
    width: '100%',
  },
});
