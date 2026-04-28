import { ActivityIndicator, ScrollView, View } from 'react-native';
import React, { useCallback, useState } from 'react';
import { StyleSheet } from 'react-native-unistyles';
import RootLayout from '../layouts/root.layout.tsx';
import ThemedText from '../components/ThemedText.tsx';
import { Product, productsTable } from '../db/schema.ts';
import {
  CommonActions,
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { db } from '../db';
import { eq } from 'drizzle-orm';
import { formatMoney } from '../utils/formatMoney.ts';
import { PackageIcon, SquarePen, Trash2 } from 'lucide-react-native';
import ThemedButton from '../components/ThemedButton.tsx';
import {
  buildRequirements,
  getProfitValue,
  getTotalCost,
  RequirementsState,
} from '../utils/add-edit-products.utils.ts';
import RequirementItem from '../components/RequirementItem.tsx';
import ModalMessage from '../components/ModalMessage.tsx';
import { useTranslation } from 'react-i18next';

const ProductDetails = () => {
  const navigation = useNavigation();
  const { params } = useRoute();
  const { id } = (params as { id: string } | undefined) ?? { id: undefined };
  const styles = makeStyles();
  const [product, setProduct] = useState<{
    data: Product | undefined;
    loading: boolean;
    requirements: RequirementsState;
  }>({
    data: undefined,
    loading: true,
    requirements: [],
  });
  const { t, i18n } = useTranslation();
  const [modalIsVisible, setModalIsVisible] = useState(false);
  const totalCost = product.data
    ? getTotalCost(product.data.materialsCost, product.data.otherCost)
    : 0;
  const expectedProfit = product.data
    ? getProfitValue(product.data.sellPrice, totalCost)
    : 0;

  const setRequirements = (value: RequirementsState) => {
    setProduct(prevState => ({ ...prevState, requirements: value }));
  };
  const toggleModalVisibility = () => {
    setModalIsVisible(prevState => !prevState);
  };
  const removeProduct = async () => {
    try {
      await db.delete(productsTable).where(eq(productsTable.id, id!));
      navigation.dispatch(
        CommonActions.navigate('PRODUCTS', undefined, { pop: true }),
      );
    } catch (e) {
      console.error(e);
    } finally {
    }
  };

  const goEditProduct = () => {
    navigation.dispatch(CommonActions.navigate('ADD_EDIT_PRODUCT', { id }));
  };

  useFocusEffect(
    useCallback(() => {
      (async () => {
        if (id) {
          try {
            const result = await db
              .select()
              .from(productsTable)
              .where(eq(productsTable.id, id));
            if (result.length > 0) {
              setProduct(prevState => ({ ...prevState, data: result[0] }));
              const setParamsAction = CommonActions.setParams({
                title: result[0].title,
              });
              navigation.dispatch(setParamsAction);
            }
          } catch (e) {
            console.error(e);
          } finally {
            setProduct(prevState => ({ ...prevState, loading: false }));
          }
        }
      })();
    }, [id, navigation]),
  );

  useFocusEffect(
    useCallback(() => {
      (async () => {
        await buildRequirements(product.data!.materials!, setRequirements);
      })();
    }, [product.data]),
  );

  return (
    <RootLayout style={styles.root}>
      {!product.loading ? (
        product.data && (
          <ScrollView>
            <ThemedText size={'title'}>{product.data.title}</ThemedText>
            <ThemedText size={'subheading'} style={styles.priceTag}>
              {formatMoney(product.data.sellPrice, i18n.resolvedLanguage)}
            </ThemedText>

            <View style={styles.thumbnailContainer}>
              <PackageIcon size={120} color={styles.icon.color} />
            </View>

            <View style={styles.mainContentSection}>
              <View style={styles.mainContentSectionContentRow}>
                <ThemedText style={styles.mainContentSectionContentRowTitle}>
                  {t('LABEL_MATERIALS_COST')}:
                </ThemedText>
                <ThemedText>
                  {formatMoney(
                    product.data.materialsCost,
                    i18n.resolvedLanguage,
                  )}
                </ThemedText>
              </View>
              <View style={styles.mainContentSectionContentRow}>
                <ThemedText style={styles.mainContentSectionContentRowTitle}>
                  {t('LABEL_ADDITIONAL_COST')}:
                </ThemedText>
                <ThemedText>
                  {formatMoney(
                    product.data.materialsCost * (product.data.otherCost / 100),
                    i18n.resolvedLanguage,
                  )}
                </ThemedText>
              </View>
              <View style={styles.mainContentSectionContentRow}>
                <ThemedText style={styles.mainContentSectionContentRowTitle}>
                  {t('LABEL_PRODUCTION_COST')}:
                </ThemedText>
                <ThemedText>
                  {formatMoney(totalCost, i18n.resolvedLanguage)}
                </ThemedText>
              </View>
              <View style={styles.mainContentSectionContentRow}>
                <ThemedText style={styles.mainContentSectionContentRowTitle}>
                  {t('LABEL_PROFIT_MARGIN')}:
                </ThemedText>
                <ThemedText>{product.data.profit}</ThemedText>
              </View>
              <View style={styles.mainContentSectionContentRow}>
                <ThemedText style={styles.mainContentSectionContentRowTitle}>
                  {t('LABEL_EXPECTED_PROFIT')}:
                </ThemedText>
                <ThemedText>
                  {formatMoney(expectedProfit, i18n.resolvedLanguage)}
                </ThemedText>
              </View>
              <View style={styles.mainContentSectionContentRow}>
                <ThemedText style={styles.mainContentSectionContentRowTitle}>
                  {t('LABEL_VAT_INCLUDED_IN_PRICE')}:
                </ThemedText>
                <ThemedText>
                  {product.data.vatExcluded
                    ? t('LABEL_VAT_NOT_INCLUDED')
                    : t('LABEL_VAT_INCLUDED', { vat: product.data.vat })}
                </ThemedText>
              </View>
            </View>

            <View style={styles.materialsSection}>
              <ThemedText size={'body2'} style={styles.materialsSectionTitle}>
                {t('LABEL_MATERIALS_REQUIRED')}
              </ThemedText>
              {product.requirements?.map(item => (
                <RequirementItem
                  key={item.material.id}
                  material={item.material}
                  unit={item.unit}
                  quantity={item.quantity}
                  textSize={'body1'}
                />
              ))}
            </View>
            <View style={styles.actionsSection}>
              <ThemedButton
                level={'secondary'}
                style={styles.flexFill}
                icon={<SquarePen size={14} color={styles.icon.color} />}
                onPress={goEditProduct}
              >
                {t('LABEL_EDIT')}
              </ThemedButton>
              <ThemedButton
                level={'destructive'}
                style={styles.flexFill}
                onPress={toggleModalVisibility}
                icon={<Trash2 size={14} color={styles.destructiveIcon.color} />}
              >
                {t('LABEL_DELETE')}
              </ThemedButton>
            </View>
          </ScrollView>
        )
      ) : (
        <View>
          <ActivityIndicator />
        </View>
      )}
      <ModalMessage
        message={t('WARNING_DELETING_ITEM', {
          itemName: t('ITEM_NAME_PRODUCT'),
        })}
        isVisible={modalIsVisible}
        toggleVisibility={toggleModalVisibility}
        cancelText={t('LABEL_CANCEL')}
        okText={t('LABEL_PROCEED')}
        onOk={removeProduct}
        title={t('LABEL_WARNING')}
      />
    </RootLayout>
  );
};

const makeStyles = () =>
  StyleSheet.create(theme => ({
    root: {
      paddingHorizontal: 16,
      paddingVertical: 12,
    },
    materialsSection: {
      borderTopWidth: 1,
      borderBottomWidth: 1,
      borderColor: theme.colors.border,
      paddingVertical: 4,
    },
    materialsSectionTitle: {
      marginBottom: 8,
    },
    icon: {
      color: theme.colors.body,
    },
    priceTag: {
      color: theme.colors.highContrast,
    },
    materialsSectionList: {
      flexDirection: 'row',
      paddingVertical: 2,
      alignItems: 'center',
    },
    actionsSection: {
      flexDirection: 'row',
      gap: 16,
      marginTop: 24,
      marginBottom: 32,
    },
    flexFill: {
      flex: 1,
    },
    mainContentSection: {
      paddingVertical: 24,
    },
    mainContentSectionContentRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 2,
    },
    mainContentSectionContentRowTitle: {
      color: theme.colors.muted,
    },
    thumbnailContainer: {
      marginVertical: 12,
      height: 120,
    },
    destructiveIcon: {
      color: theme.colors.dangerContrast,
    },
  }));

export default ProductDetails;
