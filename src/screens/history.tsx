import { FlatList, View } from 'react-native';
import React, { useCallback, useState } from 'react';
import RootLayout from '../layouts/root.layout.tsx';
import { db } from '../db';
import {
  categoriesTable,
  Transaction,
  transactionsTable,
} from '../db/schema.ts';
import TransactionItem, {
  TransactionItemProps,
} from '../components/TransactionItem.tsx';
import { asc, desc, eq } from 'drizzle-orm';
import ThemedButton from '../components/ThemedButton.tsx';
import { ArrowDown01, ArrowDown10 } from 'lucide-react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { StyleSheet } from 'react-native-unistyles';
import { useTranslation } from 'react-i18next';

type TransactionState = {
  data: TransactionItemProps['item'][];
  loading: boolean;
  filters: {
    type: Transaction['type'] | undefined;
    order: 'ASC' | 'DESC';
  };
};

const initialTransactionState: TransactionState = {
  data: [],
  loading: true,
  filters: {
    type: undefined,
    order: 'DESC',
  },
};

const History = () => {
  const navigation = useNavigation();
  const [transactions, setTransactions] = useState<TransactionState>(
    initialTransactionState,
  );
  const { t } = useTranslation();

  const showType = transactions.filters.type;
  const order = transactions.filters.order;
  const styles = makeStyles();

  const changeOrder = () =>
    setTransactions(prevState => ({
      ...prevState,
      filters: {
        ...prevState.filters,
        order: prevState.filters.order === 'ASC' ? 'DESC' : 'ASC',
      },
    }));

  const getTransactions = useCallback(() => {
    (async () => {
      setTransactions(prevState => ({ ...prevState, loading: true }));
      try {
        const query = db
          .select({
            id: transactionsTable.id,
            title: transactionsTable.title,
            amount: transactionsTable.amount,
            date: transactionsTable.date,
            type: transactionsTable.type,
            category: categoriesTable.title,
          })
          .from(transactionsTable)
          .innerJoin(
            categoriesTable,
            eq(transactionsTable.category, categoriesTable.id),
          );

        if (showType) {
          query.where(eq(transactionsTable.type, showType));
        }

        const result = await query.orderBy(
          order === 'DESC'
            ? desc(transactionsTable.date)
            : asc(transactionsTable.date),
        );

        setTransactions(prevState => ({ ...prevState, data: result }));
      } catch (e) {
        console.error(e);
      } finally {
        setTransactions(prevState => ({ ...prevState, loading: false }));
      }

      return () => {
        setTransactions(initialTransactionState);
      };
    })();
  }, [order, showType]);

  useFocusEffect(getTransactions);
  useFocusEffect(
    useCallback(() => {
      navigation.getParent()?.setOptions({ title: t('SCREEN_HISTORY') });
    }, [navigation, t]),
  );

  return (
    <RootLayout>
      <View style={styles.filtersWrapper}>
        <View style={styles.transactionTypeWrapper}>
          <ThemedButton
            level={'subtle'}
            toggled={!showType}
            style={styles.transactionTypeButton(!showType)}
            onPress={() =>
              setTransactions(prevState => ({
                ...prevState,
                filters: { ...prevState.filters, type: undefined },
              }))
            }
          >
            {t('ALL')}
          </ThemedButton>
          <ThemedButton
            level={'subtle'}
            toggled={showType === 'EXPENSE'}
            style={styles.transactionTypeButton(showType === 'EXPENSE')}
            onPress={() =>
              setTransactions(prevState => ({
                ...prevState,
                filters: { ...prevState.filters, type: 'EXPENSE' },
              }))
            }
          >
            {t('EXPENSES')}
          </ThemedButton>
          <ThemedButton
            level={'subtle'}
            toggled={showType === 'INCOME'}
            style={styles.transactionTypeButton(showType === 'INCOME')}
            onPress={() =>
              setTransactions(prevState => ({
                ...prevState,
                filters: { ...prevState.filters, type: 'INCOME' },
              }))
            }
          >
            {t('INCOME')}
          </ThemedButton>
        </View>
        <ThemedButton
          icon={
            order === 'ASC' ? (
              <ArrowDown01 color={styles.icon.color} size={20} />
            ) : (
              <ArrowDown10 color={styles.icon.color} size={20} />
            )
          }
          level={'secondary'}
          onPress={changeOrder}
        />
      </View>
      <FlatList
        data={transactions.data}
        keyExtractor={item => item.id}
        renderItem={({ item }) => <TransactionItem item={item} />}
        refreshing={transactions.loading}
        onRefresh={getTransactions}
        style={styles.root}
        showsVerticalScrollIndicator={false}
      />
    </RootLayout>
  );
};

const makeStyles = () =>
  StyleSheet.create(theme => ({
    root: {
      paddingTop: 16,
    },
    filtersWrapper: {
      paddingVertical: 12,
      marginHorizontal: 16,
      gap: 4,
      flexDirection: 'row',
      flexWrap: 'wrap',
    },
    transactionTypeWrapper: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 2,
      gap: 4,
      backgroundColor: theme.colors.card,
      borderRadius: 99999,
      flex: 1,
    },
    transactionTypeButton: (active: boolean) => ({
      flex: active ? 1 : 0,
    }),
    icon: {
      color: theme.colors.body,
    },
  }));

export default History;
