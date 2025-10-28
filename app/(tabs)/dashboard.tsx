import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '@/components/Card';
import { Transaction } from '@/types/transaction';
import { storageService } from '@/utils/storage';
import {
  calculateSummary,
  getCurrentMonthYear,
  formatCurrency,
  formatDate,
} from '@/utils/calculations';
import { generateProactiveSummary } from '@/utils/newell-ai';
import { colors, spacing, typography, shadows } from '@/constants/theme';

export default function DashboardScreen() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [loadingAI, setLoadingAI] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const loadTransactions = async () => {
    try {
      const data = await storageService.getTransactions();
      setTransactions(data);
    } catch (error) {
      console.error('Error loading transactions:', error);
    }
  };

  const loadAISummary = async () => {
    if (transactions.length === 0) {
      setAiSummary(null);
      return;
    }

    setLoadingAI(true);
    setAiError(null);

    try {
      const summary = await generateProactiveSummary(transactions);
      setAiSummary(summary);
    } catch (error) {
      console.error('Error generating AI summary:', error);
      setAiError('Unable to generate insights. Please try again later.');
    } finally {
      setLoadingAI(false);
    }
  };

  useEffect(() => {
    loadTransactions();
  }, []);

  // Generate AI summary when transactions change
  useEffect(() => {
    if (transactions.length > 0 && !aiSummary && !loadingAI) {
      loadAISummary();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transactions]);

  // Reload when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadTransactions();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadTransactions();
    await loadAISummary();
    setRefreshing(false);
  };

  const { month, year } = getCurrentMonthYear();
  const summary = calculateSummary(transactions, month, year);

  const handleAddTransaction = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push('/add-transaction');
  };

  const recentTransactions = transactions.slice(0, 10);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <Animated.View entering={FadeInDown.delay(100).springify()} style={styles.header}>
          <Text style={styles.greeting}>Hello! 👋</Text>
          <Text style={styles.headerSubtitle}>Welcome back to Finviz</Text>
        </Animated.View>

        {/* AI Summary Card */}
        {(aiSummary || loadingAI || aiError) && (
          <Animated.View entering={FadeInDown.delay(150).springify()}>
            <Card variant="accent" style={styles.aiCard}>
              <View style={styles.aiHeader}>
                <Ionicons name="sparkles" size={20} color={colors.card} />
                <Text style={styles.aiTitle}>AI Insights</Text>
              </View>
              {loadingAI ? (
                <View style={styles.aiLoading}>
                  <ActivityIndicator color={colors.card} />
                  <Text style={styles.aiLoadingText}>Analyzing your finances...</Text>
                </View>
              ) : aiError ? (
                <Text style={styles.aiErrorText}>{aiError}</Text>
              ) : (
                <Text style={styles.aiSummary}>{aiSummary}</Text>
              )}
            </Card>
          </Animated.View>
        )}

        {/* Current Balance Card */}
        <Animated.View entering={FadeInDown.delay(200).springify()}>
          <Card variant="primary" style={styles.balanceCard}>
            <Text style={styles.balanceLabel}>Current Balance</Text>
            <Text style={styles.balanceAmount}>
              {formatCurrency(summary.currentBalance)}
            </Text>
            <Text style={styles.balanceSubtext}>
              {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </Text>
          </Card>
        </Animated.View>

        {/* Summary Cards */}
        <Animated.View
          entering={FadeInDown.delay(300).springify()}
          style={styles.summaryRow}
        >
          <Card style={styles.summaryCard}>
            <View style={styles.summaryHeader}>
              <View style={[styles.summaryIcon, { backgroundColor: colors.income + '20' }]}>
                <Ionicons name="arrow-down" size={20} color={colors.income} />
              </View>
              <Text style={styles.summaryLabel}>Income</Text>
            </View>
            <Text style={[styles.summaryAmount, { color: colors.income }]}>
              {formatCurrency(summary.totalIncome)}
            </Text>
          </Card>

          <Card style={styles.summaryCard}>
            <View style={styles.summaryHeader}>
              <View style={[styles.summaryIcon, { backgroundColor: colors.expense + '20' }]}>
                <Ionicons name="arrow-up" size={20} color={colors.expense} />
              </View>
              <Text style={styles.summaryLabel}>Expenses</Text>
            </View>
            <Text style={[styles.summaryAmount, { color: colors.expense }]}>
              {formatCurrency(summary.totalExpenses)}
            </Text>
          </Card>
        </Animated.View>

        {/* Recent Transactions */}
        <Animated.View entering={FadeInDown.delay(400).springify()}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Transactions</Text>
          </View>

          {recentTransactions.length === 0 ? (
            <Card style={styles.emptyState}>
              <Ionicons name="wallet-outline" size={48} color={colors.textLight} />
              <Text style={styles.emptyStateText}>No transactions yet</Text>
              <Text style={styles.emptyStateSubtext}>
                Tap the + button to add your first transaction
              </Text>
            </Card>
          ) : (
            <View style={styles.transactionsList}>
              {recentTransactions.map((transaction, index) => (
                <Animated.View
                  key={transaction.id}
                  entering={FadeInUp.delay(500 + index * 50).springify()}
                >
                  <TransactionItem transaction={transaction} />
                </Animated.View>
              ))}
            </View>
          )}
        </Animated.View>
      </ScrollView>

      {/* Floating Add Button */}
      <Animated.View entering={FadeInUp.delay(600).springify()} style={styles.fabContainer}>
        <Pressable
          onPress={handleAddTransaction}
          style={styles.fab}
          android_ripple={{ color: colors.accentDark }}
        >
          <Ionicons name="add" size={32} color={colors.card} />
        </Pressable>
      </Animated.View>
    </SafeAreaView>
  );
}

interface TransactionItemProps {
  transaction: Transaction;
}

function TransactionItem({ transaction }: TransactionItemProps) {
  const isIncome = transaction.type === 'income';
  const amountColor = isIncome ? colors.income : colors.expense;

  return (
    <Card style={styles.transactionItem}>
      <View style={styles.transactionLeft}>
        <View
          style={[
            styles.transactionIcon,
            { backgroundColor: amountColor + '20' },
          ]}
        >
          <Text style={styles.transactionEmoji}>
            {getCategoryEmoji(transaction.category)}
          </Text>
        </View>
        <View style={styles.transactionDetails}>
          <Text style={styles.transactionCategory}>{transaction.category}</Text>
          <Text style={styles.transactionDate}>{formatDate(transaction.date)}</Text>
          {transaction.note && (
            <Text style={styles.transactionNote} numberOfLines={1}>
              {transaction.note}
            </Text>
          )}
        </View>
      </View>
      <View style={styles.transactionRight}>
        <Text style={[styles.transactionAmount, { color: amountColor }]}>
          {isIncome ? '+' : '-'}
          {formatCurrency(transaction.amount)}
        </Text>
      </View>
    </Card>
  );
}

function getCategoryEmoji(category: string): string {
  const emojiMap: Record<string, string> = {
    Groceries: '🛒',
    Salary: '💰',
    Gas: '⛽',
    Shopping: '🛍️',
    Rent: '🏠',
    'Dining Out': '🍽️',
  };
  return emojiMap[category] || '💵';
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: 100,
  },
  header: {
    marginBottom: spacing.lg,
  },
  greeting: {
    ...typography.h1,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  headerSubtitle: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  aiCard: {
    marginBottom: spacing.lg,
  },
  aiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  aiTitle: {
    ...typography.h3,
    color: colors.card,
    fontSize: 16,
  },
  aiSummary: {
    ...typography.body,
    color: colors.card,
    lineHeight: 22,
  },
  aiLoading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  aiLoadingText: {
    ...typography.body,
    color: colors.card,
  },
  aiErrorText: {
    ...typography.caption,
    color: colors.card,
    opacity: 0.8,
  },
  balanceCard: {
    marginBottom: spacing.lg,
    alignItems: 'center',
  },
  balanceLabel: {
    ...typography.caption,
    color: colors.textLight,
    marginBottom: spacing.sm,
  },
  balanceAmount: {
    ...typography.h1,
    fontSize: 42,
    color: colors.card,
    marginBottom: spacing.xs,
  },
  balanceSubtext: {
    ...typography.small,
    color: colors.textLight,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  summaryCard: {
    flex: 1,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
    gap: spacing.sm,
  },
  summaryIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryLabel: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  summaryAmount: {
    ...typography.h2,
    fontSize: 22,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.text,
  },
  transactionsList: {
    gap: spacing.sm,
  },
  transactionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
  },
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: spacing.md,
  },
  transactionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  transactionEmoji: {
    fontSize: 24,
  },
  transactionDetails: {
    flex: 1,
  },
  transactionCategory: {
    ...typography.body,
    color: colors.text,
    fontWeight: '600',
    marginBottom: 2,
  },
  transactionDate: {
    ...typography.small,
    color: colors.textSecondary,
  },
  transactionNote: {
    ...typography.small,
    color: colors.textLight,
    marginTop: 2,
  },
  transactionRight: {
    alignItems: 'flex-end',
  },
  transactionAmount: {
    ...typography.body,
    fontWeight: '700',
  },
  emptyState: {
    alignItems: 'center',
    padding: spacing.xxl,
  },
  emptyStateText: {
    ...typography.h3,
    color: colors.textSecondary,
    marginTop: spacing.md,
  },
  emptyStateSubtext: {
    ...typography.caption,
    color: colors.textLight,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  fabContainer: {
    position: 'absolute',
    bottom: spacing.xl,
    right: spacing.xl,
  },
  fab: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.lg,
  },
});
