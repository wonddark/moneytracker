import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet } from 'react-native-unistyles';
import {
  CommonActions,
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import RootLayout from '../layouts/root.layout.tsx';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import ThemedButton from '../components/ThemedButton.tsx';
import { Controller, useForm } from 'react-hook-form';
import {
  MaterialPayload,
  materialsTable,
  Unit,
  unitTable,
} from '../db/schema.ts';
import ThemedInput from '../components/ThemedInput.tsx';
import ThemedText from '../components/ThemedText.tsx';
import { getMinimalPrice } from '../utils/minimalPrice.ts';
import { db } from '../db';
import uuid from 'react-native-uuid';
import { ChevronRightIcon } from 'lucide-react-native';
import { eq } from 'drizzle-orm';
import { useTranslation } from 'react-i18next';

const AddEditMaterial = () => {
  const navigation = useNavigation();
  const { params } = useRoute();
  const { unitId: selectedUnit } = (params as
    | { unitId: string }
    | undefined) ?? {
    unitId: undefined,
  };
  const { t } = useTranslation();
  const [fullUnit, setFullUnit] = useState<Unit>();
  const styles = makeStyles();
  const methods = useForm<MaterialPayload>({
    defaultValues: {
      name: '',
      pkgSize: 0,
      unit: selectedUnit ?? '',
      price: 0,
      minimalPrice: 0,
      brand: '',
    },
  });
  const { control, handleSubmit, watch, setValue } = methods;
  const pkgSize = watch('pkgSize');
  const price = watch('price');
  const minimalPrice = watch('minimalPrice');

  useEffect(() => {
    if (fullUnit) {
      setValue(
        'minimalPrice',
        getMinimalPrice({
          toMinimum: fullUnit.toMinimum,
          price,
          packageSize: pkgSize,
        }),
      );
    }
  }, [price, pkgSize, fullUnit, setValue]);

  const onSave = handleSubmit(async data => {
    try {
      const payload: MaterialPayload = {
        ...data,
        id: uuid.v4(),
      };
      await db.insert(materialsTable).values(payload);
      const popAction = CommonActions.navigate('MATERIALS', undefined, {
        pop: true,
      });
      navigation.dispatch(popAction);
    } catch (e) {
      console.error(e);
    }
  });

  const goSelectUnit = () => {
    const navigateAction = CommonActions.navigate('UNITS', {
      selectable: true,
      returnTo: 'ADD_EDIT_MATERIAL',
    });
    navigation.dispatch(navigateAction);
  };

  useFocusEffect(
    useCallback(() => {
      if (selectedUnit) {
        (async () => {
          try {
            const res = await db
              .select()
              .from(unitTable)
              .where(eq(unitTable.id, selectedUnit));
            if (res.length > 0) {
              setValue('unit', selectedUnit);
              setFullUnit(res[0]);
            }
          } catch (e) {}
        })();
      }
    }, [selectedUnit, setValue]),
  );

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
              name={'name'}
              render={({ field }) => (
                <View style={styles.gap4}>
                  <ThemedText size={'body1'}>{t('LABEL_NAME')}</ThemedText>
                  <ThemedInput
                    placeholder={t('PLACEHOLDER_MATERIAL_NAME')}
                    value={field.value}
                    onChangeText={txt => {
                      field.onChange(txt);
                    }}
                  />
                </View>
              )}
            />
            <View style={styles.gap4}>
              <ThemedText size={'body1'}>{t('LABEL_PACKAGE_SIZE')}</ThemedText>
              <View style={styles.flexRow}>
                <Controller
                  control={control}
                  name={'pkgSize'}
                  render={({ field }) => (
                    <ThemedInput
                      placeholder={t('PLACEHOLDER_PACKAGE_SIZE')}
                      value={`${field.value || ''}`}
                      onChangeText={txt => {
                        field.onChange(txt);
                      }}
                      style={[
                        styles.numberInput,
                        styles.flex1,
                        styles.packageInput,
                      ]}
                    />
                  )}
                />
                <ThemedButton
                  style={styles.unitInput}
                  onPress={goSelectUnit}
                  level={'subtle'}
                  icon={
                    <ChevronRightIcon size={20} color={styles.icon.color} />
                  }
                >
                  {fullUnit ? fullUnit.representation : t('PLACEHOLDER_UNIT')}
                </ThemedButton>
              </View>
            </View>
            <Controller
              control={control}
              name={'price'}
              render={({ field }) => (
                <View style={styles.gap4}>
                  <ThemedText size={'body1'}>
                    {t('LABEL_PACKAGE_PRICE')}
                  </ThemedText>
                  <ThemedInput
                    placeholder={t('PLACEHOLDER_PACKAGE_PRICE')}
                    value={`${field.value ? field.value : ''}`}
                    onChangeText={txt => {
                      field.onChange(txt);
                    }}
                    style={styles.numberInput}
                  />
                </View>
              )}
            />
            <View style={[styles.flexRow, styles.justifyBetween]}>
              <ThemedText>{t('LABEL_MINIMUM_PRICE')}:</ThemedText>
              <ThemedText>{minimalPrice}</ThemedText>
            </View>
            <Controller
              control={control}
              name={'brand'}
              render={({ field }) => (
                <View style={styles.gap4}>
                  <ThemedText size={'body1'}>
                    {t('LABEL_MATERIAL_BRAND')}
                  </ThemedText>
                  <ThemedInput
                    placeholder={t('PLACEHOLDER_MATERIAL_BRAND')}
                    value={`${field.value}`}
                    onChangeText={txt => {
                      field.onChange(txt);
                    }}
                    style={styles.numberInput}
                  />
                </View>
              )}
            />
            <ThemedButton onPress={onSave} style={styles.submit}>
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
      paddingHorizontal: 16,
    },
    submit: { marginTop: 24 },
    numberInput: { textAlign: 'right' },
    hint: { color: theme.colors.muted },
    gap4: { gap: 4 },
    flexRow: { flexDirection: 'row' },
    packageInput: {
      borderRightWidth: 0,
      borderBottomRightRadius: 0,
      borderTopRightRadius: 0,
    },
    unitInput: {
      width: 120,
      borderTopLeftRadius: 0,
      borderBottomLeftRadius: 0,
      borderColor: theme.colors.border,
      flexDirection: 'row-reverse',
      justifyContent: 'space-between',
    },
    justifyBetween: { justifyContent: 'space-between' },
    icon: {
      color: theme.colors.body,
    },
  }));

export default AddEditMaterial;
