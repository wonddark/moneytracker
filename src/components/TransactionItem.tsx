import React from 'react';
import { StyleSheet } from 'react-native-unistyles';
import { Transaction, TransactionPayload } from '../db/schema.ts';
import ThemedText from './ThemedText.tsx';
import { View } from 'react-native';
import dayjs from 'dayjs';
import { CommonActions, useNavigation } from '@react-navigation/native';
import ThemedButton from './ThemedButton.tsx';
import {
  BanknoteArrowDownIcon,
  BanknoteArrowUpIcon,
  CalendarDaysIcon,
  TagsIcon,
} from 'lucide-react-native';
import { formatMoney } from '../utils/formatMoney.ts';

export type TransactionItemProps = {
  item: Pick<Transaction, 'id' | 'title' | 'amount' | 'date' | 'type'> & {
    category: string;
  };
};

const TransactionItem = (props: Readonly<TransactionItemProps>) => {
  const navigation = useNavigation();
  const { item } = props;
  const styles = makeStyles();

  const goToDetails = () => {
    const navigateAction = CommonActions.navigate('TRANSACTION_DETAILS', {
      transactionId: props.item.id,
    });
    navigation.dispatch(navigateAction);
  };

  return (
    <ThemedButton level={'subtle'} onPress={goToDetails} style={styles.root}>
      {item.type === 'EXPENSE' ? (
        <BanknoteArrowDownIcon size={36} color={styles.icon(item.type).color} />
      ) : (
        <BanknoteArrowUpIcon size={36} color={styles.icon(item.type).color} />
      )}
      <View style={styles.flexFill}>
        <View style={styles.header}>
          <View style={styles.categoryIcon}>
            <CalendarDaysIcon size={12} color={styles.date.color} />
            <ThemedText size={'caption'} style={styles.date}>
              {dayjs(item.date).format('DD/MM/YYYY')}
            </ThemedText>
          </View>
          <View style={styles.categoryIcon}>
            <TagsIcon size={13} color={styles.categoryLabel.color} />
            <ThemedText size={'caption'} style={styles.categoryLabel}>
              {item.category}
            </ThemedText>
          </View>
        </View>
        <ThemedText style={styles.title} size={'subheading'}>
          {item.title}
        </ThemedText>
        <ThemedText style={styles.amount(item.type)}>
          {formatMoney(item.amount)}
        </ThemedText>
      </View>
    </ThemedButton>
  );
};

const makeStyles = () =>
  StyleSheet.create(theme => ({
    root: {
      paddingHorizontal: 16,
      paddingVertical: 12,
      gap: 12,
      borderRadius: 0,
      justifyContent: 'flex-start',
      alignItems: 'center',
    },
    amount: (type: TransactionPayload['type']) => ({
      flex: 1,
      textAlign: 'left',
      color:
        type === 'EXPENSE' ? theme.colors.danger : theme.colors.highContrast,
    }),
    categoryLabel: {
      color: theme.colors.muted,
    },
    date: {
      color: theme.colors.muted,
    },
    header: {
      flexDirection: 'row',
      gap: 12,
      alignItems: 'center',
      justifyContent: 'flex-start',
    },
    title: { alignSelf: 'stretch', marginVertical: 2 },
    icon: (type: Transaction['type']) => ({
      color:
        type === 'EXPENSE' ? theme.colors.danger : theme.colors.highContrast,
    }),
    flexFill: {
      flex: 1,
    },
    categoryIcon: { flexDirection: 'row', gap: 4, alignItems: 'center' },
  }));

export default TransactionItem;
