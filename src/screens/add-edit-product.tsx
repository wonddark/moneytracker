import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import React, { useCallback, useEffect } from 'react';
import { StyleSheet } from 'react-native-unistyles';
import RootLayout from '../layouts/root.layout';
import { Controller, useForm } from 'react-hook-form';
import ThemedInput from '../components/ThemedInput.tsx';
import ThemedText from '../components/ThemedText.tsx';
import ThemedButton from '../components/ThemedButton.tsx';
import { ProductPayload, productsTable } from '../db/schema.ts';
import { ChevronRight } from 'lucide-react-native';
import { db } from '../db';
import uuid from 'react-native-uuid';
import {
  CommonActions,
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import RequirementItem from '../components/RequirementItem.tsx';
import { formatMoney } from '../utils/formatMoney.ts';
import {
  buildRequirements,
  getRecommendedPrice,
  RequirementsList,
  RequirementsState,
} from '../utils/add-edit-products.utils.ts';
import BouncyCheckbox from 'react-native-bouncy-checkbox';
import { useTranslation } from 'react-i18next';
import { eq } from 'drizzle-orm';
import dayjs from 'dayjs';

const AddEditProduct = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const styles = makeStyles();
  const route = useRoute();
  const { materials: requiredMaterials, id } = (route.params as
    | { materials: RequirementsList; id?: string }
    | undefined) ?? {
    materials: [],
    id: undefined,
  };
  const methods = useForm<ProductPayload & { requirements: RequirementsState }>(
    {
      defaultValues: {
        title: '',
        materialsCost: 0,
        otherCost: 0,
        profit: 0,
        sellPrice: 0,
        requirements: [],
        vatExcluded: true,
        vat: 5,
      },
    },
  );
  const { handleSubmit, control, watch, setValue } = methods;
  const otherCosts = watch('otherCost');
  const desiredProfit = watch('profit');
  const vatExcluded = watch('vatExcluded')!;
  const vat = watch('vat')!;
  const requirements = watch('requirements');
  const requirementsCost = requirements.reduce(
    (acc, item) =>
      item.quantity * item.material.minimalPrice * item.unit.toMinimum + acc,
    0,
  );
  const recommendedPrice = getRecommendedPrice(
    requirementsCost,
    otherCosts,
    desiredProfit,
    vat,
    vatExcluded,
  );

  const setRequirements = useCallback(
    (value: RequirementsState) => {
      setValue('requirements', value);
    },
    [setValue],
  );

  const onSave = handleSubmit(async data => {
    try {
      const payload: ProductPayload = {
        ...data,
        ...(!id ? { id: uuid.v4() } : {}),
        materials: data.requirements.map(item => ({
          id: item.material.id,
          unit: item.unit.id,
          quantity: item.quantity,
        })),
        vat: data.vat || 5,
      };
      if (!id) {
        const result = await db
          .insert(productsTable)
          .values(payload)
          .returning({ id: productsTable.id });
        navigation.dispatch(
          CommonActions.navigate(
            'PRODUCT_DETAILS',
            { id: result[0].id },
            {
              pop: true,
            },
          ),
        );
      } else {
        await db
          .update(productsTable)
          .set(payload)
          .where(eq(productsTable.id, id));
        navigation.dispatch(
          CommonActions.navigate(
            'PRODUCT_DETAILS',
            { id },
            {
              pop: true,
            },
          ),
        );
      }
    } catch (e) {
      console.error(e);
    } finally {
    }
  });

  useFocusEffect(
    useCallback(() => {
      (async () => {
        let storedRequiredMaterials: RequirementsList = [];
        if (id) {
          try {
            const result = await db
              .select()
              .from(productsTable)
              .where(eq(productsTable.id, id));
            if (result.length > 0) {
              setValue('title', result[0].title);
              setValue('materialsCost', result[0].materialsCost);
              setValue('otherCost', result[0].otherCost);
              setValue('profit', result[0].profit);
              setValue('sellPrice', result[0].sellPrice);
              setValue('vatExcluded', result[0].vatExcluded);
              setValue('vat', result[0].vat);
              storedRequiredMaterials = result[0].materials ?? [];
            }
          } catch (e) {
            console.error(e);
          }
        }
        await buildRequirements(
          requiredMaterials.length > 0
            ? requiredMaterials
            : storedRequiredMaterials.length > 0
              ? storedRequiredMaterials
              : [],
          setRequirements,
        );
      })();
    }, [requiredMaterials, setRequirements, id, setValue]),
  );

  useEffect(() => {
    setValue('sellPrice', recommendedPrice);
  }, [recommendedPrice, setValue]);

  useEffect(() => {
    setValue('materialsCost', requirementsCost);
  }, [requirementsCost, setValue]);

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
          >
            <Controller
              control={control}
              name={'title'}
              render={({ field }) => (
                <View style={[styles.counterWrapper, styles.marginH16]}>
                  <ThemedText>{t('LABEL_TITLE')}</ThemedText>
                  <ThemedInput
                    value={field.value}
                    onChangeText={txt => {
                      field.onChange(txt);
                    }}
                    placeholder={t('PLACEHOLDER_PRODUCT_TITLE')}
                    maxLength={50}
                  />
                  <ThemedText size={'body1'} style={styles.alignEnd}>
                    {`${field.value.length} / 50`}
                  </ThemedText>
                </View>
              )}
            />
            <Controller
              control={control}
              name={'requirements'}
              render={({ field }) => (
                <ThemedButton
                  onPress={() => {
                    const navigateAction = CommonActions.navigate('MATERIALS', {
                      configProduct: true,
                    });
                    navigation.dispatch(navigateAction);
                  }}
                  level={'subtle'}
                  style={styles.requirementsController}
                >
                  <View style={styles.requirementsControllerHeader}>
                    <ThemedText size={'body2'}>
                      {t('LABEL_REQUIREMENTS_LIST')}
                    </ThemedText>
                    <ChevronRight color={styles.icon.color} />
                  </View>
                  <View style={styles.requirementsContainer}>
                    {field.value.map(item => (
                      <RequirementItem
                        key={item.material.id}
                        material={item.material}
                        unit={item.unit}
                        quantity={item.quantity}
                      />
                    ))}
                  </View>
                  {requiredMaterials.length > 0 && (
                    <View style={styles.total}>
                      <ThemedText size={'caption'} weight={'medium'}>
                        {t('LABEL_PRODUCT_SUBTOTAL')}
                      </ThemedText>
                      <ThemedText
                        size={'caption'}
                        weight={'medium'}
                        style={styles.textHighlighted}
                      >
                        {formatMoney(requirementsCost)}
                      </ThemedText>
                    </View>
                  )}
                </ThemedButton>
              )}
            />

            <Controller
              control={control}
              name={'otherCost'}
              render={({ field }) => (
                <View style={[styles.counterWrapper, styles.marginH16]}>
                  <ThemedText>{t('LABEL_PRODUCT_OTHER_COSTS')}</ThemedText>
                  <ThemedInput
                    value={`${field.value || ''}`}
                    onChangeText={txt => {
                      field.onChange(txt);
                    }}
                    placeholder={t('PLACEHOLDER_PRODUCT_OTHER_COSTS')}
                    style={styles.inputNumber}
                  />
                </View>
              )}
            />

            <Controller
              control={control}
              name={'profit'}
              render={({ field }) => (
                <View style={[styles.counterWrapper, styles.marginH16]}>
                  <ThemedText>{t('LABEL_PRODUCT_PROFIT')}</ThemedText>
                  <ThemedInput
                    value={`${field.value || ''}`}
                    onChangeText={txt => {
                      field.onChange(txt);
                    }}
                    placeholder={t('PLACEHOLDER_PRODUCT_DESIRED_PROFIT')}
                    style={styles.inputNumber}
                  />
                </View>
              )}
            />

            <Controller
              control={control}
              name={'vatExcluded'}
              render={({ field }) => (
                <ThemedButton
                  level={'subtle'}
                  onPress={() => field.onChange(!field.value)}
                  style={[styles.counterWrapper, styles.checkButton]}
                >
                  <ThemedText>{t('LABEL_PRODUCT_EXCLUDE_VAT')}</ThemedText>
                  <BouncyCheckbox
                    isChecked={field.value}
                    onPress={field.onChange}
                    size={25}
                    fillColor={styles.fill.color}
                    unFillColor={styles.unFill.color}
                    iconStyle={styles.checkIcon}
                    innerIconStyle={styles.innerIcon}
                    style={styles.checkbox}
                    textContainerStyle={styles.textContainerStyle}
                  />
                </ThemedButton>
              )}
            />

            <Controller
              control={control}
              name={'vat'}
              render={({ field }) => (
                <View style={[styles.counterWrapper, styles.marginH16]}>
                  <ThemedText>{t('LABEL_PRODUCT_VAT')}</ThemedText>
                  <ThemedInput
                    value={`${field.value || ''}`}
                    onChangeText={txt => {
                      field.onChange(txt);
                    }}
                    placeholder={t('PLACEHOLDER_PRODUCT_VAT')}
                    style={styles.inputNumber}
                  />
                </View>
              )}
            />

            <Controller
              control={control}
              name={'sellPrice'}
              render={({ field }) => (
                <View style={[styles.counterWrapper, styles.marginH16]}>
                  <ThemedText>{t('LABEL_PRODUCT_SELL_PRICE')}</ThemedText>
                  <ThemedInput
                    value={`${field.value ? formatMoney(field.value) : ''}`}
                    onChangeText={txt => {
                      field.onChange(txt);
                    }}
                    placeholder={t('PLACEHOLDER_PRODUCT_SELL_PRICE')}
                    style={styles.inputNumber}
                  />
                </View>
              )}
            />

            <ThemedButton style={styles.submit} onPress={onSave}>
              {t('LABEL_SAVE')}
            </ThemedButton>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </RootLayout>
  );
};

const makeStyles = () =>
  StyleSheet.create(theme => ({
    flex1: {
      flex: 1,
    },
    scrollView__inner: {
      gap: 24,
      paddingTop: 12,
      paddingBottom: 80,
    },
    counterWrapper: {
      gap: 4,
    },
    alignEnd: {
      alignSelf: 'flex-end',
    },
    submit: { marginTop: 24, marginHorizontal: 16 },
    marginH16: {
      marginHorizontal: 16,
    },
    icon: {
      color: theme.colors.body,
    },
    muted: {
      color: theme.colors.muted,
    },
    inputNumber: {
      textAlign: 'right',
    },
    total: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      borderTopWidth: 1,
      borderColor: theme.colors.border,
      paddingTop: 6,
    },
    textHighlighted: {
      color: theme.colors.highContrast,
      opacity: 0.85,
    },
    requirementsController: {
      borderRadius: 0,
      alignItems: 'stretch',
      paddingHorizontal: 16,
      flexDirection: 'column',
    },
    requirementsContainer: { marginTop: 8, gap: 4, flexDirection: 'column' },
    requirementsControllerHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    checkIcon: {
      borderColor: theme.colors.primary,
      borderRadius: 99999,
    },
    fill: {
      color: theme.colors.primary,
    },
    unFill: {
      color: theme.colors.background,
    },
    innerIcon: { borderWidth: 1, borderRadius: 99999 },
    checkbox: { borderRadius: 99999 },
    textContainerStyle: { marginLeft: 0, flex: 0 },
    checkButton: {
      justifyContent: 'space-between',
      borderRadius: 0,
    },
  }));

export default AddEditProduct;
