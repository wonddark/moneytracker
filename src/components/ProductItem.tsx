import { View } from 'react-native';
import React from 'react';
import ThemedText from './ThemedText.tsx';
import { formatMoney } from '../utils/formatMoney.ts';
import ThemedButton from './ThemedButton.tsx';
import { Product } from '../db/schema.ts';
import { StyleSheet } from 'react-native-unistyles';
import { ComponentIcon, PackageIcon } from 'lucide-react-native';
import { CommonActions, useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import {
  getProfitValue,
  getTotalCost,
} from '../utils/add-edit-products.utils.ts';

type Props = { item: Product };

const ProductItem = (props: Readonly<Props>) => {
  const navigation = useNavigation();
  const { t, i18n } = useTranslation();
  const { item } = props;
  const totalCost = getTotalCost(item.materialsCost, item.otherCost);
  const profitValue = getProfitValue(item.sellPrice, totalCost);
  const styles = makeStyles();

  const goToDetails = () => {
    const navigateAction = CommonActions.navigate('PRODUCT_DETAILS', {
      id: item.id,
    });
    navigation.dispatch(navigateAction);
  };

  return (
    <ThemedButton level={'subtle'} style={styles.root} onPress={goToDetails}>
      <View style={styles.container}>
        <PackageIcon color={styles.icon.color} size={32} />
        <View style={styles.flexFill}>
          <ThemedText size={'subheading'}>{item.title}</ThemedText>
          <View
            style={[
              styles.flexRow,
              styles.itemsCenter,
              styles.gap8,
              styles.mv4,
            ]}
          >
            <ThemedText size={'body2'} style={styles.sellPrice}>
              {formatMoney(item.sellPrice, i18n.resolvedLanguage)}
            </ThemedText>
            <ThemedText size={'caption'} style={styles.vatTag}>
              {item.vatExcluded
                ? t('LABEL_PRODUCT_VAT_EXCLUDED')
                : t('LABEL_PRODUCT_VAT_INCLUDED')}
            </ThemedText>
          </View>
          <View
            style={[
              styles.flexRow,
              styles.justifyBetween,
              styles.itemsCenter,
              styles.flexWrap,
            ]}
          >
            <ThemedText>
              {t('LABEL_PRODUCT_TOTAL_COST', {
                amount: formatMoney(totalCost, i18n.resolvedLanguage),
              })}
            </ThemedText>
            <ThemedText>
              {t('LABEL_PRODUCT_DESIRED_PROFIT', { value: item.profit })}
            </ThemedText>
            <ThemedText>
              {t('LABEL_PRODUCT_EXPECTED_REVENUE', {
                value: formatMoney(profitValue, i18n.resolvedLanguage),
              })}
            </ThemedText>
          </View>
          <View style={styles.iconDescription}>
            <ComponentIcon size={10} color={styles.textMuted.color} />
            <ThemedText size={'caption'} style={styles.textMuted}>
              {t('LABEL_PRODUCT_REQUIRED_MATERIALS', {
                count: item.materials?.length,
              })}
            </ThemedText>
          </View>
        </View>
      </View>
    </ThemedButton>
  );
};

const makeStyles = () =>
  StyleSheet.create(theme => ({
    root: {
      borderRadius: 0,
      justifyContent: 'flex-start',
      width: '100%',
    },
    container: {
      flexDirection: 'row',
      justifyContent: 'flex-start',
      alignItems: 'flex-start',
      gap: 12,
      width: '100%',
    },
    sellPrice: {
      color: theme.colors.highContrast,
    },
    vatTag: {
      color: theme.colors.muted,
      textTransform: 'uppercase',
      flex: 1,
    },
    flexFill: {
      flex: 1,
    },
    flexRow: { flexDirection: 'row' },
    gap8: { gap: 8 },
    itemsCenter: { alignItems: 'center' },
    mv4: { marginVertical: 4 },
    justifyBetween: { justifyContent: 'space-between' },
    textMuted: {
      color: theme.colors.muted,
    },
    mt4: {
      marginTop: 4,
    },
    icon: {
      color: theme.colors.muted,
    },
    iconDescription: {
      flexDirection: 'row',
      gap: 4,
      alignItems: 'center',
    },
    flexWrap: {
      flexWrap: 'wrap',
    },
  }));

export default ProductItem;
