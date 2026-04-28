import React, { useCallback, useState } from 'react';
import RootLayout from '../layouts/root.layout.tsx';
import FloatingButton from '../components/FloatingButton.tsx';
import {
  CommonActions,
  useFocusEffect,
  useNavigation,
} from '@react-navigation/native';
import { Product, productsTable } from '../db/schema.ts';
import { db } from '../db';
import ProductItem from '../components/ProductItem.tsx';
import Animated from 'react-native-reanimated';
import { StyleSheet } from 'react-native-unistyles';

const Products = () => {
  const [data, setData] = useState<{ products: Product[]; loading: boolean }>({
    products: [],
    loading: true,
  });
  const navigation = useNavigation();
  const styles = makeStyles();

  const getData = async () => {
    try {
      setData(prevState => ({ ...prevState, loading: true }));
      const products = await db.select().from(productsTable);
      setData(prevState => ({ ...prevState, products }));
    } catch (e) {
      console.error(e);
    } finally {
      setData(prevState => ({ ...prevState, loading: false }));
    }
  };

  useFocusEffect(
    useCallback(() => {
      (async () => {
        await getData();
      })();
    }, []),
  );

  return (
    <RootLayout>
      <Animated.FlatList
        data={data.products}
        renderItem={({ item }) => <ProductItem item={item} />}
        keyExtractor={item => item.id}
        refreshing={data.loading}
        onRefresh={getData}
        contentContainerStyle={styles.contentContainer}
      />
      <FloatingButton
        onPress={() => {
          const navigateAction = CommonActions.navigate('ADD_EDIT_PRODUCT', {
            item: undefined,
          });
          navigation.dispatch(navigateAction);
        }}
      />
    </RootLayout>
  );
};

const makeStyles = () =>
  StyleSheet.create(() => ({
    contentContainer: { paddingVertical: 12 },
  }));

export default Products;
