import { ActivityIndicator, View } from 'react-native';
import React, { useCallback, useEffect, useState } from 'react';
import RootLayout from '../layouts/root.layout.tsx';
import {
  CommonActions,
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { db } from '../db';
import { Material, materialsTable, Unit, unitTable } from '../db/schema.ts';
import { eq } from 'drizzle-orm';
import ThemedText from '../components/ThemedText.tsx';
import { StyleSheet } from 'react-native-unistyles';
import { formatMoney } from '../utils/formatMoney.ts';
import ThemedInput from '../components/ThemedInput.tsx';
import ThemedButton from '../components/ThemedButton.tsx';
import { ChevronRightIcon } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';

const ConfigMaterial = () => {
  const { params } = useRoute();
  const navigation = useNavigation();
  const { materialId, unitId } = (params as
    | { materialId: string; unitId: string }
    | undefined) ?? {
    materialId: undefined,
    unitId: undefined,
  };
  const [material, setMaterial] = useState<{
    data?: Omit<Material, 'unit'> & { unit: Unit };
    loading: boolean;
  }>({ loading: false });
  const [unit, setUnit] = useState<{ data?: Unit; loading: boolean }>({
    loading: true,
  });
  const [quantity, setQuantity] = useState<number>(0);
  const styles = makeStyles();
  const { t } = useTranslation();

  const updateQuantity = (text: string) => {
    if (!text.match(/,$/)) {
      setQuantity(Number.parseFloat(text));
    }
  };

  const goSelectUnit = () => {
    const navigateAction = CommonActions.navigate('UNITS', {
      selectable: true,
      returnTo: 'CONFIG_MATERIAL',
    });
    navigation.dispatch(navigateAction);
  };
  const cost =
    quantity * (unit.data?.toMinimum ?? 0) * (material.data?.minimalPrice ?? 0);

  const applyConfig = () => {
    const popToAction = CommonActions.navigate(
      'MATERIALS',
      {
        [material.data!.id]: { quantity, unit: unit.data!.id },
      },
      { merge: true, pop: true },
    );
    navigation.dispatch(popToAction);
  };

  useFocusEffect(
    useCallback(() => {
      if (unitId) {
        (async () => {
          try {
            const res = await db
              .select()
              .from(unitTable)
              .where(eq(unitTable.id, unitId));
            if (res.length > 0) {
              setUnit(prevState => ({ ...prevState, data: res[0] }));
            }
          } catch (e) {
            console.error(e);
          } finally {
            setUnit(prevState => ({ ...prevState, loading: false }));
          }
        })();
      }
    }, [unitId]),
  );

  useEffect(() => {
    if (materialId) {
      (async () => {
        setMaterial(prevState => ({ ...prevState, loading: true }));
        try {
          const res = await db
            .select()
            .from(materialsTable)
            .where(eq(materialsTable.id, materialId));
          if (res.length > 0) {
            const materialUnit = await db
              .select()
              .from(unitTable)
              .where(eq(unitTable.id, res[0].unit));

            if (materialUnit.length > 0) {
              setMaterial(prevState => ({
                ...prevState,
                data: { ...res[0], unit: materialUnit[0] },
              }));
            }
          }
        } catch (e) {
        } finally {
          setMaterial(prevState => ({ ...prevState, loading: false }));
        }
      })();
    }
  }, [materialId]);

  return (
    <RootLayout>
      {material.data && (
        <View style={styles.contentContainer}>
          <View style={styles.paddingH16}>
            <ThemedText size={'title'}>{material.data.name}</ThemedText>
            <ThemedText>
              {`${material.data.pkgSize} ${material.data.unit.representation}`}
              {' / '}
              {`${formatMoney(material.data.price)}`}
            </ThemedText>
          </View>
          <View style={[styles.paddingH16, styles.gap6]}>
            <ThemedText>{t('LABEL_REQUIRED_QUANTITY')}</ThemedText>
            <ThemedInput
              placeholder={t('PLACEHOLDER_REQUIRED_QUANTITY')}
              onChangeText={updateQuantity}
              value={`${quantity > 0 ? quantity : ''}`}
            />
          </View>
          <ThemedButton
            level={'subtle'}
            style={styles.unitBtn}
            onPress={goSelectUnit}
          >
            <View>
              <ThemedText size={'body2'}>{t('LABEL_WHICH_UNIT')}</ThemedText>
              <ThemedText size={'caption'} style={styles.muted}>
                {unit.data ? unit.data.representation : ''}
              </ThemedText>
            </View>
            <ChevronRightIcon size={20} color={styles.icon.color} />
          </ThemedButton>
          <View
            style={[styles.paddingH16, styles.flexRow, styles.justifyBetween]}
          >
            <ThemedText size={'body2'}>{t('LABEL_ESTIMATED_COST')}:</ThemedText>
            <ThemedText size={'body2'}>{formatMoney(cost)}</ThemedText>
          </View>
          <ThemedButton
            style={[styles.mH16, styles.mt24]}
            onPress={applyConfig}
          >
            {t('LABEL_SAVE_REQUIREMENT')}
          </ThemedButton>
        </View>
      )}
      {material.loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator
            size={'large'}
            color={styles.loadingContainer.color}
          />
        </View>
      )}
    </RootLayout>
  );
};

const makeStyles = () =>
  StyleSheet.create(theme => ({
    loadingContainer: {
      flex: 1,
      color: theme.colors.primary,
      justifyContent: 'center',
    },
    contentContainer: {
      gap: 24,
      paddingVertical: 24,
    },
    unitBtn: {
      borderRadius: 0,
      justifyContent: 'space-between',
      alignItems: 'flex-start',
    },
    paddingH16: {
      paddingHorizontal: 16,
    },
    icon: {
      color: theme.colors.body,
    },
    muted: {
      color: theme.colors.muted,
    },
    gap6: {
      gap: 6,
    },
    flexRow: {
      flexDirection: 'row',
    },
    justifyBetween: {
      justifyContent: 'space-between',
    },
    mH16: {
      marginHorizontal: 16,
    },
    mt24: {
      marginTop: 24,
    },
  }));

export default ConfigMaterial;
