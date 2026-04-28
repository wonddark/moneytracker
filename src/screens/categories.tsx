import { FlatList } from 'react-native';
import React, { useCallback, useDeferredValue, useState } from 'react';
import RootLayout from '../layouts/root.layout.tsx';
import ThemedInput from '../components/ThemedInput.tsx';
import { StyleSheet } from 'react-native-unistyles';
import { categoriesTable, Category, TransactionPayload } from '../db/schema.ts';
import { db } from '../db';
import FloatingButton from '../components/FloatingButton.tsx';
import CategoryItem from '../components/CategoryItem.tsx';
import { like } from 'drizzle-orm';
import {
  CommonActions,
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { useTranslation } from 'react-i18next';

type DataState = {
  data: Category[];
  loading: boolean;
  query: string;
};

const dataInitialState: DataState = {
  data: [],
  loading: false,
  query: '',
};

const Categories = () => {
  const navigation = useNavigation();
  const [categories, setCategories] = useState<DataState>(dataInitialState);
  const query = useDeferredValue(categories.query);
  const styles = makeStyles();
  const { params } = useRoute();
  const { action, currentValues } = params as {
    action: 'LIST' | 'SELECT';
    currentValues?: TransactionPayload;
  };
  const { t } = useTranslation();

  const filterData = (text: string) => {
    setCategories(prevState => ({ ...prevState, query: text }));
  };

  const getCategories = useCallback(async () => {
    setCategories(prevState => ({ ...prevState, loading: true }));
    try {
      const request = db.select().from(categoriesTable);
      if (query) {
        request.where(like(categoriesTable.title, `%${query}%`));
      }
      const sr = await request;
      setCategories(prevState => ({
        ...prevState,
        data: sr,
        loading: false,
        selected: null,
      }));
    } catch (e) {
      console.error(e);
    } finally {
      setCategories(prevState => ({
        ...prevState,
        loading: false,
      }));
    }
  }, [query]);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        await getCategories();
      })();
    }, [getCategories]),
  );

  return (
    <RootLayout>
      <ThemedInput
        placeholder={t('PLACEHOLDER_SEARCH_BY', { field: t('FIELD_NAME') })}
        onChangeText={filterData}
        style={styles.input}
      />
      <FlatList
        onRefresh={getCategories}
        refreshing={categories.loading}
        data={categories.data}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <CategoryItem
            item={item}
            editable={action === 'LIST'}
            onPress={
              action === 'SELECT'
                ? () => {
                    const popToAction = CommonActions.navigate(
                      'DRAWER',
                      {
                        screen: 'TABS',
                        params: {
                          screen: 'ADD_EDIT_TRANSACTION',
                          params: {
                            category: item,
                            currentValues,
                          },
                        },
                      },
                      { pop: true },
                    );
                    navigation.dispatch(popToAction);
                  }
                : undefined
            }
            deletable={action === 'LIST'}
            reload={getCategories}
          />
        )}
        keyExtractor={item => item.id.toString()}
        style={styles.flatList}
      />
      <FloatingButton
        onPress={() => {
          const navigateAction = CommonActions.navigate('ADD_EDIT_CATEGORY');
          navigation.dispatch(navigateAction);
        }}
      />
    </RootLayout>
  );
};

const makeStyles = () =>
  StyleSheet.create(() => ({
    flatList: { flex: 1 },
    input: {
      marginHorizontal: 16,
      marginVertical: 12,
    },
  }));

export default Categories;
