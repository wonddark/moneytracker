import { ScrollView, View } from 'react-native';
import React, { useCallback, useState } from 'react';
import Card from '../components/Card.tsx';
import { StyleSheet } from 'react-native-unistyles';
import ThemedText from '../components/ThemedText.tsx';
import RootLayout from '../layouts/root.layout.tsx';
import ThemedButton from '../components/ThemedButton.tsx';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { db } from '../db';
import { transactionsTable } from '../db/schema.ts';
import { and, between, eq, sum } from 'drizzle-orm';
import dayjs, { ManipulateType } from 'dayjs';
import { useTranslation } from 'react-i18next';
import HomeChart from '../components/HomeChart.tsx';
import { formatMoney } from '../utils/formatMoney.ts';
import { barDataItem } from 'react-native-gifted-charts';

const Home = () => {
  const [values, setValues] = useState<{
    expenses: {
      data: number;
      percent: number;
      loading: boolean;
    };
    income: {
      data: number;
      percent: number;
      loading: boolean;
    };
  }>({
    expenses: { data: 0, percent: 0, loading: true },
    income: { data: 0, percent: 0, loading: true },
  });
  const [filter, setFilter] = React.useState<
    'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly'
  >('daily');
  const navigation = useNavigation();
  const { t, i18n } = useTranslation();
  let dateSubtractParams: { value: number; unit: ManipulateType };
  const income = values.income.data;
  const expenses = values.expenses.data;
  const profit = income - expenses;
  const [groupedData, setGroupedData] = useState<barDataItem[]>([]);

  const styles = makeStyles();

  const getHeader = () => {
    switch (filter) {
      case 'daily':
        dateSubtractParams = { value: 24, unit: 'hours' };
        return t('RANGE_DAILY');
      case 'weekly':
        dateSubtractParams = { value: 7, unit: 'days' };
        return t('RANGE_WEEKLY');
      case 'monthly':
        dateSubtractParams = { value: 30, unit: 'days' };
        return t('RANGE_MONTHLY');
      case 'quarterly':
        dateSubtractParams = { value: 3, unit: 'months' };
        return t('RANGE_QUARTERLY');
      default:
        dateSubtractParams = { value: 12, unit: 'months' };
        return t('RANGE_YEARLY');
    }
  };

  const getData = useCallback(
    () => {
      (async () => {
        try {
          const r = await db
            .select({
              amount: transactionsTable.amount,
              date: transactionsTable.date,
            })
            .from(transactionsTable)
            .groupBy(transactionsTable.date)
            .where(
              and(
                eq(transactionsTable.type, 'EXPENSE'),
                between(
                  transactionsTable.date,
                  dayjs()
                    .subtract(dateSubtractParams.value, dateSubtractParams.unit)
                    .toISOString(),
                  dayjs().toISOString(),
                ),
              ),
            );

          setGroupedData(
            r.map(item => {
              let label;
              switch (dateSubtractParams.unit) {
                case 'hours':
                  label = dayjs(item.date).format('HH');
                  break;
                case 'days':
                  if (dateSubtractParams.value === 7) {
                    label = dayjs(item.date).format('dddd');
                  } else {
                    label = dayjs(item.date).format('DD/MM');
                  }
                  break;
                case 'months':
                  label = dayjs(item.date).format('MMMM');
                  break;
              }

              return {
                value: item.amount,
                label,
              };
            }),
          );
          const expensesResult = await db
            .select({ total: sum(transactionsTable.amount) })
            .from(transactionsTable)
            .where(
              and(
                eq(transactionsTable.type, 'EXPENSE'),
                between(
                  transactionsTable.date,
                  dayjs()
                    .subtract(dateSubtractParams.value, dateSubtractParams.unit)
                    .toISOString(),
                  dayjs().toISOString(),
                ),
              ),
            );
          const incomeResult = await db
            .select({ total: sum(transactionsTable.amount) })
            .from(transactionsTable)
            .where(
              and(
                eq(transactionsTable.type, 'INCOME'),
                between(
                  transactionsTable.date,
                  dayjs()
                    .subtract(dateSubtractParams.value, dateSubtractParams.unit)
                    .toISOString(),
                  dayjs().toISOString(),
                ),
              ),
            );
          setValues(prevState => ({
            ...prevState,
            income: {
              ...prevState.expenses,
              data: Number(incomeResult[0].total ?? '0'),
            },
            expenses: {
              ...prevState.expenses,
              data: Number(expensesResult[0].total ?? '0'),
            },
          }));
        } catch (e) {
        } finally {
        }
      })();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [filter],
  );

  useFocusEffect(
    useCallback(() => {
      navigation.getParent()?.setOptions({
        title: t('SCREEN_OVERVIEW'),
      });
      navigation.setOptions({ tabBarLabel: t('SCREEN_OVERVIEW') });
      getData();
    }, [navigation, t, getData]),
  );

  return (
    <RootLayout>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollView__inner}
      >
        <ScrollView
          style={styles.togglesContainer}
          horizontal
          showsHorizontalScrollIndicator={false}
        >
          <ThemedButton
            style={styles.toggles}
            level={'subtle'}
            toggled={filter === 'daily'}
            onPress={() => setFilter('daily')}
          >
            {t('FILTER_DAILY')}
          </ThemedButton>
          <ThemedButton
            style={styles.toggles}
            level={'subtle'}
            toggled={filter === 'weekly'}
            onPress={() => setFilter('weekly')}
          >
            {t('FILTER_WEEKLY')}
          </ThemedButton>
          <ThemedButton
            style={styles.toggles}
            level={'subtle'}
            toggled={filter === 'monthly'}
            onPress={() => setFilter('monthly')}
          >
            {t('FILTER_MONTHLY')}
          </ThemedButton>
          <ThemedButton
            style={styles.toggles}
            level={'subtle'}
            toggled={filter === 'quarterly'}
            onPress={() => setFilter('quarterly')}
          >
            {t('FILTER_QUARTERLY')}
          </ThemedButton>
          <ThemedButton
            style={styles.toggles}
            level={'subtle'}
            toggled={filter === 'yearly'}
            onPress={() => setFilter('yearly')}
          >
            {t('FILTER_YEARLY')}
          </ThemedButton>
        </ScrollView>
        <ThemedText size={'body2'}>{getHeader()}</ThemedText>
        <View style={styles.cardsWrapper}>
          <Card style={styles.expandedCard}>
            <ThemedText size={'caption'}>{t('PROFIT')}</ThemedText>
            <ThemedText size={'headline'}>
              {formatMoney(profit, i18n.resolvedLanguage)}
            </ThemedText>
            <ThemedText style={styles.gaining} size={'body2'}>
              +3%
            </ThemedText>
          </Card>
          <Card style={styles.evenCard}>
            <ThemedText size={'caption'}>{t('EXPENSES')}</ThemedText>
            <ThemedText size={'title'}>
              {formatMoney(expenses, i18n.resolvedLanguage)}
            </ThemedText>
            <ThemedText style={styles.loosing} size={'body2'}>
              +2%
            </ThemedText>
          </Card>
          <Card style={styles.evenCard}>
            <ThemedText size={'caption'}>{t('INCOME')}</ThemedText>
            <ThemedText size={'title'}>
              {formatMoney(income, i18n.resolvedLanguage)}
            </ThemedText>
            <ThemedText style={styles.gaining} size={'body2'}>
              +5%
            </ThemedText>
          </Card>
        </View>
        <View style={[styles.mt24, styles.hidden]}>
          <HomeChart data={groupedData} />
        </View>
      </ScrollView>
    </RootLayout>
  );
};

const makeStyles = () =>
  StyleSheet.create(theme => ({
    scrollView: { flex: 1, padding: 16 },
    scrollView__inner: { gap: 16 },
    cardsWrapper: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 16,
    },
    expandedCard: { width: '100%' },
    evenCard: { flex: 1 },
    gaining: {
      color: theme.colors.primary,
      fontWeight: 500,
      display: 'none',
    },
    loosing: {
      color: theme.colors.danger,
      display: 'none',
    },
    togglesContainer: {
      padding: 4,
      backgroundColor: theme.colors.card,
      borderRadius: 99999,
      flex: 1,
    },
    toggles: {
      minWidth: 140,
    },
    mt24: {
      marginTop: 24,
    },
    hidden: {
      display: 'none',
    },
  }));

export default Home;
