import { ActivityIndicator, ScrollView, View } from 'react-native';
import React, { useCallback, useState } from 'react';
import { StyleSheet } from 'react-native-unistyles';
import ThemedText from '../components/ThemedText.tsx';
import {
  CommonActions,
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { db } from '../db';
import {
  categoriesTable,
  Category,
  Transaction,
  transactionsTable,
} from '../db/schema.ts';
import { eq } from 'drizzle-orm';
import RootLayout from '../layouts/root.layout.tsx';
import dayjs from 'dayjs';
import ThemedButton from '../components/ThemedButton.tsx';
import { SquarePen, TagsIcon, Trash2 } from 'lucide-react-native';
import ModalMessage from '../components/ModalMessage.tsx';
import { useTranslation } from 'react-i18next';
import { formatMoney } from '../utils/formatMoney.ts';

const TransactionDetails = () => {
  const { params } = useRoute();
  const { transactionId } = params as { transactionId: string };
  const [transaction, setTransaction] = useState<{
    data: (Omit<Transaction, 'category'> & { category: Category }) | undefined;
    loading: boolean;
    found: boolean;
  }>({ data: undefined, loading: true, found: false });
  const navigation = useNavigation();
  const [modalIsVisible, setModalIsVisible] = useState(false);
  const styles = makeStyles();
  const { t, i18n } = useTranslation();

  const toggleModal = () => {
    setModalIsVisible(prevState => !prevState);
  };

  const editTransaction = () => {
    const navigateAction = CommonActions.navigate('DRAWER', {
      screen: 'TABS',
      params: {
        screen: 'ADD_EDIT_TRANSACTION',
        params: {
          isValid: true,
          data: transaction.data,
          category: {
            ...transaction.data!.category,
          },
        },
      },
    });
    navigation.dispatch(navigateAction);
  };
  const deleteTransaction = async () => {
    try {
      await db
        .delete(transactionsTable)
        .where(eq(transactionsTable.id, transaction.data!.id));
      const popToAction = CommonActions.navigate(
        'DRAWER',
        {
          screen: 'TABS',
          params: {
            screen: 'HISTORY',
          },
        },
        {
          pop: true,
        },
      );
      toggleModal();
      navigation.dispatch(popToAction);
    } catch (error) {
      console.error(error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      if (transactionId) {
        (async () => {
          try {
            const result = await db
              .select()
              .from(transactionsTable)
              .where(eq(transactionsTable.id, transactionId));
            if (result.length > 0) {
              const catResult = await db
                .select()
                .from(categoriesTable)
                .where(eq(categoriesTable.id, result[0].category));

              setTransaction(prev => ({
                ...prev,
                data: { ...result[0], category: catResult[0] },
                found: true,
              }));
            } else {
              setTransaction(prevState => ({ ...prevState, found: false }));
            }
          } catch (e) {
          } finally {
            setTransaction(prevState => ({ ...prevState, loading: false }));
          }
        })();
      } else {
      }
    }, [transactionId]),
  );

  return (
    <RootLayout>
      <ScrollView style={styles.root}>
        {!transaction.loading ? (
          <>
            {transaction.found && transaction.data ? (
              <View style={styles.contentWrapper}>
                <View style={styles.header}>
                  <ThemedText size={'title'}>
                    {transaction.data.title}
                  </ThemedText>
                  <View style={styles.categoryIcon}>
                    <TagsIcon size={16} color={styles.category.color} />
                    <ThemedText style={[styles.category]} link>
                      {transaction.data.category.title}
                    </ThemedText>
                  </View>
                </View>
                <View style={styles.tabulatedData}>
                  <ThemedText style={[styles.halfWidth, styles.descriptor]}>
                    {t('LABEL_AMOUNT')}
                  </ThemedText>
                  <ThemedText
                    style={[styles.halfWidth, styles.textRight]}
                    size={'body2'}
                  >
                    {formatMoney(
                      transaction.data.amount,
                      i18n.resolvedLanguage,
                    )}
                  </ThemedText>
                  <ThemedText style={[styles.halfWidth, styles.descriptor]}>
                    {t('LABEL_TYPE')}
                  </ThemedText>
                  <ThemedText
                    style={[
                      styles.halfWidth,
                      styles.textRight,
                      styles.uppercase,
                    ]}
                    size={'body2'}
                  >
                    {t(`TYPE_${transaction.data.type}`)}
                  </ThemedText>
                  <ThemedText style={[styles.halfWidth, styles.descriptor]}>
                    {t('LABEL_DATE')}
                  </ThemedText>
                  <ThemedText
                    style={[styles.halfWidth, styles.textRight]}
                    size={'body1'}
                  >
                    {dayjs(transaction.data.date).format('DD/MM/YYYY')}
                  </ThemedText>
                  {transaction.data.notes && (
                    <View style={[styles.fullWidth, styles.notesWrapper]}>
                      <ThemedText size={'body2'} style={styles.descriptor}>
                        {t('LABEL_NOTES')}
                      </ThemedText>
                      <ThemedText>{transaction.data.notes}</ThemedText>
                    </View>
                  )}
                  <ThemedText style={[styles.halfWidth, styles.descriptor]}>
                    {t('LABEL_CREATED_AT')}
                  </ThemedText>
                  <ThemedText
                    style={[styles.halfWidth, styles.textRight]}
                    size={'body2'}
                  >
                    {dayjs(transaction.data.createdAt).format(
                      'DD/MM/YYYY HH:mm',
                    )}
                  </ThemedText>
                  <ThemedText style={[styles.halfWidth, styles.descriptor]}>
                    {t('LABEL_UPDATED_AT')}
                  </ThemedText>
                  <ThemedText
                    style={[styles.halfWidth, styles.textRight]}
                    size={'body2'}
                  >
                    {dayjs(transaction.data.createdAt).format(
                      'DD/MM/YYYY HH:mm',
                    )}
                  </ThemedText>
                </View>
                <View style={styles.buttonsWrapper}>
                  <ThemedButton
                    onPress={editTransaction}
                    level={'secondary'}
                    style={styles.buttons}
                    icon={<SquarePen size={14} color={styles.icon.color} />}
                  >
                    {t('LABEL_EDIT')}
                  </ThemedButton>
                  <ThemedButton
                    onPress={toggleModal}
                    level={'destructive'}
                    style={styles.buttons}
                    icon={
                      <Trash2 size={14} color={styles.destructiveIcon.color} />
                    }
                  >
                    {t('LABEL_DELETE')}
                  </ThemedButton>
                </View>
              </View>
            ) : (
              <View style={styles.notFoundWrapper}>
                <ThemedText size={'headline'}>Not found</ThemedText>
                <ThemedText size={'subheading'} style={styles.textCenter}>
                  {t('MESSAGE_NOT_FOUND', { itemName: t('ITEM_TRANSACTION') })}
                </ThemedText>
              </View>
            )}
          </>
        ) : (
          <ActivityIndicator
            size={'large'}
            color={styles.activityIndicator.color}
            style={styles.loadingWrapper}
          />
        )}
      </ScrollView>
      <ModalMessage
        isVisible={modalIsVisible}
        toggleVisibility={toggleModal}
        message={t('WARNING_DELETING_ITEM', {
          itemName: t('ITEM_NAME_TRANSACTION'),
        })}
        cancelText={t('LABEL_CANCEL')}
        okText={t('LABEL_PROCEED')}
        onOk={deleteTransaction}
        title={t('LABEL_WARNING')}
      />
    </RootLayout>
  );
};

const makeStyles = () =>
  StyleSheet.create(theme => ({
    root: {
      flex: 1,
      paddingHorizontal: 16,
    },
    loadingWrapper: {
      flex: 1,
    },
    notFoundWrapper: {
      flex: 1,
      paddingVertical: 32,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 24,
    },
    textCenter: {
      textAlign: 'center',
    },
    contentWrapper: {
      flex: 1,
      paddingVertical: 24,
      gap: 32,
    },
    tabulatedData: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      rowGap: 16,
    },
    halfWidth: {
      width: '50%',
    },
    textRight: {
      textAlign: 'right',
    },
    fullWidth: {
      width: '100%',
    },
    notesWrapper: {
      gap: 8,
      paddingVertical: 12,
      borderStyle: 'solid',
      borderTopWidth: 1,
      borderBottomWidth: 1,
      borderColor: theme.colors.border,
    },
    header: {
      gap: 12,
    },
    category: {
      color: theme.colors.body,
    },
    buttonsWrapper: {
      flexDirection: 'row',
      gap: 12,
      marginTop: 24,
      flex: 1,
      maxWidth: 560,
      marginHorizontal: 'auto',
    },
    descriptor: {
      color: theme.colors.muted,
    },
    icon: {
      color: theme.colors.body,
    },
    destructiveIcon: {
      color: theme.colors.dangerContrast,
    },
    activityIndicator: {
      color: theme.colors.primary,
    },
    buttons: {
      flex: 1,
    },
    categoryIcon: {
      flexDirection: 'row',
      gap: 4,
      alignItems: 'center',
    },
    uppercase: {
      textTransform: 'uppercase',
    },
  }));

export default TransactionDetails;
