import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import React, { useCallback, useEffect, useRef } from 'react';
import RootLayout from '../layouts/root.layout.tsx';
import ThemedButton from '../components/ThemedButton.tsx';
import { StyleSheet } from 'react-native-unistyles';
import ThemedInput from '../components/ThemedInput.tsx';
import {
  CommonActions,
  useFocusEffect,
  useNavigation,
} from '@react-navigation/native';
import DateTimePicker from 'react-native-ui-datepicker';
import { Controller, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
  Transaction,
  TransactionPayload,
  transactionsTable,
} from '../db/schema.ts';
import dayjs from 'dayjs';
import { ChevronRight } from 'lucide-react-native';
import ThemedText from '../components/ThemedText.tsx';
import uuid from 'react-native-uuid';
import { db } from '../db';
import { eq } from 'drizzle-orm';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

type AddTransactionProps = {
  route: {
    params: {
      category?: { id: string; title: string };
      data?: Transaction;
      currentValues?: TransactionPayload;
    };
  };
};

const titleMaxLength = 75;
const emptyValues: TransactionPayload = {
  id: '',
  title: '',
  amount: 0,
  type: 'EXPENSE',
  notes: '',
  // @ts-ignore
  date: undefined,
  category: '',
};

const AddEditTransaction = ({ route }: Readonly<AddTransactionProps>) => {
  const navigation = useNavigation();
  const category = route?.params?.category;
  const oldTransaction = route.params?.data;
  const currentValues = route.params?.currentValues;
  const insets = useSafeAreaInsets();
  const { t, i18n } = useTranslation();
  const styles = createStyles();
  const scrollRef = useRef<ScrollView>(null);
  console.log('Date', oldTransaction?.date, currentValues?.date);
  const methods = useForm<TransactionPayload, any, TransactionPayload>({
    defaultValues: {
      title: oldTransaction?.title ?? currentValues?.title ?? '',
      type: oldTransaction?.type ?? currentValues?.type ?? 'EXPENSE',
      amount: oldTransaction?.amount ?? currentValues?.amount ?? 0,
      category:
        category?.id ??
        oldTransaction?.category ??
        currentValues?.category ??
        '',
      date: oldTransaction
        ? dayjs(oldTransaction.date).toISOString()
        : dayjs(currentValues?.date).toISOString(),
      notes: oldTransaction?.notes ?? '',
    },
    // @ts-ignore
    resolver: yupResolver(
      yup.object({
        title: yup.string().required(),
        type: yup.string().oneOf(['EXPENSE', 'INCOME']).required(),
        amount: yup.number().positive().required(),
        category: yup.string().required(),
        date: yup.string().datetime().required(),
        notes: yup.string().optional(),
      }),
    ),
  });
  const {
    handleSubmit,
    setValue,
    control,
    watch,
    formState: { isValid, isSubmitting },
    getValues,
    trigger,
  } = methods;
  const transactionType = watch('type');

  useFocusEffect(
    useCallback(() => {
      navigation.getParent()?.setOptions({
        title: !oldTransaction?.id
          ? t('SCREEN_ADD_TRANSACTION')
          : t('SCREEN_UPDATE_TRANSACTION', { title: oldTransaction?.title }),
      });
      scrollRef.current?.scrollTo({ x: 0, y: 0 });
    }, [navigation, oldTransaction, t]),
  );

  const saveTransaction = handleSubmit(async data => {
    try {
      let transactionId = oldTransaction?.id;
      if (!oldTransaction) {
        const payload: TransactionPayload = {
          ...data,
          id: uuid.v4(),
          amount: Number(data.amount),
          date: dayjs(data.date).toISOString(),
        };
        const r = await db
          .insert(transactionsTable)
          .values(payload)
          .returning({ id: transactionsTable.id });
        transactionId = r[0].id;
      } else {
        const payload = {
          ...data,
          amount: Number(data.amount),
          updatedAt: dayjs().toISOString(),
        };
        await db
          .update(transactionsTable)
          .set(payload)
          .where(eq(transactionsTable.id, oldTransaction.id));
      }
      methods.reset(emptyValues);
      navigation.dispatch(
        CommonActions.setParams({
          category: undefined,
          currentValues: undefined,
          data: undefined,
        }),
      );
      navigation.dispatch(state => {
        const index = state.routes.findIndex(item => item.name === 'HOME');
        return CommonActions.reset({ ...state, index });
      });
      navigation.dispatch({
        ...CommonActions.navigate('TRANSACTION_DETAILS', {
          transactionId,
        }),
        source: navigation
          .getState()
          ?.routes?.find(item => item.name === 'HOME')?.key,
      });
    } catch (e) {
      console.error(e);
    }
  });

  useEffect(() => {
    if (category) {
      setValue('category', category.id);
      trigger('category').finally();
    }
  }, [category, setValue, trigger]);

  return (
    <RootLayout>
      <KeyboardAvoidingView
        style={styles.flex1}
        behavior="padding"
        keyboardVerticalOffset={Platform.OS === 'ios' ? 120 : 0}
      >
        <TouchableWithoutFeedback
          style={styles.flex1}
          onPress={Keyboard.dismiss}
        >
          <ScrollView
            style={styles.flex1}
            contentContainerStyle={styles.scrollView__inner}
            showsVerticalScrollIndicator={false}
            ref={scrollRef}
          >
            <View style={[styles.toggles__container, styles.marginH16]}>
              <ThemedButton
                level={'subtle'}
                toggled={transactionType === 'EXPENSE'}
                onPress={() => {
                  setValue('type', 'EXPENSE');
                }}
                style={styles.toggles}
              >
                {t('EXPENSES')}
              </ThemedButton>
              <ThemedButton
                level={'subtle'}
                toggled={transactionType === 'INCOME'}
                onPress={() => {
                  setValue('type', 'INCOME');
                }}
                style={styles.toggles}
              >
                {t('INCOME')}
              </ThemedButton>
            </View>
            <Controller
              control={control}
              name={'title'}
              render={({ field }) => (
                <View style={[styles.titleWrapper, styles.marginH16]}>
                  <ThemedText size={'body2'}>{t('LABEL_TITLE')}</ThemedText>
                  <ThemedInput
                    placeholder={t('PLACEHOLDER_TITLE')}
                    value={field.value}
                    onChangeText={field.onChange}
                    maxLength={titleMaxLength}
                  />
                  <ThemedText size={'caption'} style={styles.titleCounter}>{`${
                    field.value?.length ?? 0
                  }/${titleMaxLength}`}</ThemedText>
                </View>
              )}
            />
            <Controller
              control={control}
              name={'amount'}
              render={({ field }) => (
                <View style={[styles.titleWrapper, styles.marginH16]}>
                  <ThemedText size={'body2'}>{t('LABEL_AMOUNT')}</ThemedText>
                  <ThemedInput
                    inputMode={'numeric'}
                    keyboardType={'numeric'}
                    placeholder={t('PLACEHOLDER_AMOUNT')}
                    value={`${field.value || ''}`}
                    onChangeText={field.onChange}
                  />
                </View>
              )}
            />

            <ThemedButton
              level={'subtle'}
              style={styles.categoryControl}
              onPress={() => {
                const navigateAction = CommonActions.navigate('CATEGORIES', {
                  action: 'SELECT',
                  currentValues: getValues(),
                });
                navigation.dispatch(navigateAction);
              }}
            >
              <View style={styles.categoryWrapper}>
                <ThemedText size={'body2'}>{t('LABEL_CATEGORY')}</ThemedText>
                <ThemedText size={'caption'} style={styles.selectedCategory}>
                  {category?.title ?? t('LABEL_NONE_SELECTED')}
                </ThemedText>
              </View>
              <ChevronRight color={styles.icon.color} size={24} />
            </ThemedButton>

            <Controller
              control={control}
              name={'date'}
              render={({ field }) => (
                <DateTimePicker
                  mode="single"
                  date={field.value ? dayjs(field.value) : undefined}
                  onChange={e => {
                    field.onChange(dayjs(e.date).toISOString());
                  }}
                  showOutsideDays={false}
                  styles={{
                    day_label: styles.calendarLabel,
                    selected_label: styles.selectedLabel,
                    selected: styles.selectedBox,
                    weekdays: styles.weekdays,
                    weekday_label: styles.weekdaysLabel,
                    month_label: styles.calendarLabel,
                    month_selector_label: styles.calendarLabel,
                    year_selector_label: styles.calendarLabel,
                  }}
                  style={styles.marginH16}
                  locale={i18n.resolvedLanguage}
                />
              )}
            />

            <Controller
              control={control}
              name={'notes'}
              render={({ field }) => (
                <View style={[styles.titleWrapper, styles.marginH16]}>
                  <ThemedText size={'body2'}>
                    {t('LABEL_ADDITIONAL_NOTES')}
                  </ThemedText>
                  <ThemedInput
                    multiline
                    numberOfLines={100}
                    placeholder={t('PLACEHOLDER_ADDITIONAL_NOTES')}
                    value={field.value}
                    autoComplete={'off'}
                    onChangeText={field.onChange}
                  />
                </View>
              )}
            />
            <ThemedButton
              onPress={saveTransaction}
              disabled={!isValid || isSubmitting}
              style={[styles.submit, { bottom: insets.bottom }]}
            >
              {t('LABEL_SAVE')}
            </ThemedButton>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </RootLayout>
  );
};

const createStyles = () =>
  StyleSheet.create(theme => ({
    flex1: { flex: 1 },
    scrollView__inner: {
      gap: 24,
      paddingTop: 12,
    },
    toggles__container: {
      flexDirection: 'row',
      padding: 4,
      backgroundColor: theme.colors.card,
      borderRadius: 99999,
    },
    toggles: {
      flex: 1,
    },
    categoryControl: {
      borderRadius: 0,
      paddingHorizontal: 16,
      paddingVertical: 12,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    categoryWrapper: {
      gap: 4,
    },
    selectedCategory: { color: theme.colors.muted },
    calendarLabel: { color: theme.colors.body, fontSize: 16, lineHeight: 24 },
    selectedLabel: {
      color: theme.colors.highContrast,
      fontWeight: 600,
      fontSize: 17,
    },
    selectedBox: {
      backgroundColor: theme.colors.card,
      borderRadius: 8,
      borderWidth: 1,
      borderStyle: 'solid',
      borderColor: theme.colors.border,
    },
    weekdays: {
      paddingVertical: 8,
      height: 'auto',
    },
    weekdaysLabel: {
      color: theme.colors.body,
      fontSize: 16,
      lineHeight: 26,
      fontWeight: 500,
    },
    submit: {
      marginHorizontal: 16,
      marginTop: 24,
    },
    marginH16: {
      marginHorizontal: 16,
    },
    icon: {
      color: theme.colors.body,
    },
    titleWrapper: {
      gap: 4,
    },
    titleCounter: {
      alignSelf: 'stretch',
      textAlign: 'right',
      color: theme.colors.muted,
    },
  }));

export default AddEditTransaction;
