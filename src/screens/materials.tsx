import React, { useCallback, useMemo, useState } from 'react';
import { StyleSheet } from 'react-native-unistyles';
import RootLayout from '../layouts/root.layout.tsx';
import FloatingButton from '../components/FloatingButton.tsx';
import {
  CommonActions,
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { Material } from '../db/schema.ts';
import Animated from 'react-native-reanimated';
import { View } from 'react-native';
import ThemedText from '../components/ThemedText.tsx';
import { formatMoney } from '../utils/formatMoney.ts';
import ThemedButton from '../components/ThemedButton.tsx';
import {
  buildRequirements,
  DataState,
  getData,
} from '../utils/materials.utils.ts';
import { useTranslation } from 'react-i18next';
import { ComponentIcon } from 'lucide-react-native';

const initialData: DataState = {
  data: [],
  requirements: [],
  loading: true,
};

type Params = {
  configProduct: boolean;
} & { [k: string]: { quantity: number; unit: string } };

const Materials = () => {
  const navigation = useNavigation();
  const [data, setData] = useState<DataState>(initialData);
  const { params } = useRoute();
  const { configProduct } = (params as Params | undefined) ?? {
    configProduct: false,
  };
  const keys = useMemo(
    () => Object.keys(params ?? {}).filter(item => item !== 'configProduct'),
    [params],
  );
  const styles = makeStyles();
  const { t, i18n } = useTranslation();

  const renderItem = ({ item }: Readonly<{ item: Material }>) => {
    const onPress = () => {
      if (configProduct) {
        navigation.dispatch(
          CommonActions.navigate('CONFIG_MATERIAL', {
            materialId: item.id,
          }),
        );
      } else {
        navigation.dispatch(
          CommonActions.navigate('MATERIAL_DETAILS', { materialId: item.id }),
        );
      }
    };
    const requirement = data.requirements.find(token => token.id === item.id);
    return (
      <ThemedButton level={'subtle'} onPress={onPress} style={styles.itemRoot}>
        <ComponentIcon color={styles.icon.color} size={32} />
        <View style={styles.root}>
          <View style={styles.header}>
            <ThemedText size={'body2'} style={styles.headerText}>
              {item.name}
            </ThemedText>
            <ThemedText size={'body2'} style={styles.headerText}>
              {formatMoney(item.price, i18n.resolvedLanguage)}
            </ThemedText>
          </View>
          <ThemedText size={'caption'} style={styles.descriptionText}>
            {t('LABEL_PACKAGE_SIZE')}: {`${item.pkgSize} ${item.unit}`}
          </ThemedText>
          <ThemedText size={'caption'} style={styles.descriptionText}>
            {t('LABEL_BRAND')}:{' '}
            {item.brand ? item.brand : t('LABEL_UNSPECIFIED_BRAND')}
          </ThemedText>
          {params && item.id in params && (
            <ThemedText size={'caption'} style={styles.textHighlighted}>
              {t('LABEL_REQUIRED')}:{' '}
              {`${
                (params as { [k: string]: { quantity: number } })[item.id]
                  .quantity
              } ${requirement?.unit?.representation}`}{' '}
              (&#x2245;
              {formatMoney(
                (requirement?.quantity ?? 0) *
                  (requirement?.unit.toMinimum ?? 0) *
                  item.minimalPrice,
                i18n.resolvedLanguage,
              )}
              )
            </ThemedText>
          )}
        </View>
      </ThemedButton>
    );
  };

  useFocusEffect(
    useCallback(() => {
      getData(setData).finally();
    }, []),
  );

  useFocusEffect(
    useCallback(() => {
      if (keys.length > 0) {
        buildRequirements(keys, params as Params, setData);
      }
    }, [keys, params]),
  );

  return (
    <RootLayout>
      <Animated.FlatList
        data={data.data}
        renderItem={renderItem}
        keyExtractor={item => item.id}
        refreshing={data.loading}
        onRefresh={() => getData(setData)}
      />
      {!configProduct && (
        <FloatingButton
          onPress={() => {
            const navigateAction = CommonActions.navigate('ADD_EDIT_MATERIAL', {
              item: undefined,
            });
            navigation.dispatch(navigateAction);
          }}
        />
      )}
      {configProduct && (
        <ThemedButton
          style={styles.submit}
          onPress={() => {
            const popToAction = CommonActions.navigate(
              'ADD_EDIT_PRODUCT',
              {
                materials: data.requirements.map(item => ({
                  id: item.id,
                  unit: item.unit.id,
                  quantity: item.quantity,
                })),
              },
              { pop: true },
            );
            navigation.dispatch(popToAction);
          }}
        >
          {t('LABEL_APPLY_REQUIREMENTS')}
        </ThemedButton>
      )}
    </RootLayout>
  );
};

const makeStyles = () =>
  StyleSheet.create(theme => ({
    root: { gap: 2, flex: 1 },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 2,
    },
    headerText: { fontWeight: 700 },
    descriptionText: {
      color: theme.colors.muted,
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
    icon: {
      color: theme.colors.muted,
    },
    itemRoot: {
      flexDirection: 'row',
      justifyContent: 'flex-start',
      alignItems: 'flex-start',
      gap: 8,
      borderRadius: 0,
    },
    submit: {
      marginTop: 32,
      marginBottom: 40,
      marginHorizontal: 16,
    },
    textHighlighted: {
      color: theme.colors.highContrast,
      opacity: 0.85,
    },
  }));

export default Materials;
