import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native-unistyles';
import {
  CommonActions,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import RootLayout from '../layouts/root.layout';
import { Controller, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import ThemedInput from '../components/ThemedInput.tsx';
import { db } from '../db';
import { categoriesTable, Category } from '../db/schema.ts';
import { eq } from 'drizzle-orm';
import ThemedText from '../components/ThemedText.tsx';
import ThemedButton from '../components/ThemedButton.tsx';
import uuid from 'react-native-uuid';
import { useTranslation } from 'react-i18next';

type CategoryState = {
  data: Category | undefined;
  loading: boolean;
  found: boolean;
};

const AddEditCategory = () => {
  const navigation = useNavigation();
  const { params } = useRoute();
  const { id } = params as { id: string | undefined };
  const [category, setCategory] = useState<CategoryState>({
    data: undefined,
    loading: true,
    found: false,
  });
  const { t } = useTranslation();

  const styles = makeStyles();

  const methods = useForm({
    defaultValues: {
      title: '',
      description: '',
    },
    resolver: yupResolver(
      yup.object({
        title: yup.string().required().min(5).max(27),
        description: yup.string().max(120),
      }),
    ),
  });
  const { setValue } = methods;

  const onSave = methods.handleSubmit(data => {
    (async () => {
      try {
        if (category.data?.id) {
          await db
            .update(categoriesTable)
            .set({
              id: category.data.id,
              title: data.title,
              description: data.description,
            })
            .where(eq(categoriesTable.id, category.data.id));
        } else {
          await db.insert(categoriesTable).values({ id: uuid.v4(), ...data });
        }
        const popToAction = CommonActions.navigate('CATEGORIES', undefined, {
          pop: true,
        });
        navigation.dispatch(popToAction);
      } catch (e) {
        console.log(e);
      } finally {
      }
    })();
  });

  useEffect(() => {
    if (id) {
      (async () => {
        try {
          const data = await db
            .select()
            .from(categoriesTable)
            .where(eq(categoriesTable.id, id));
          if (data.length > 0) {
            setCategory(prevState => ({
              ...prevState,
              data: data[0],
              found: true,
            }));
            setValue('title', data[0].title);
            setValue('description', data[0].description ?? '');
            navigation.setOptions({
              title: t('SCREEN_EDIT_CATEGORY', { itemName: data[0].title }),
            });
          } else {
            setCategory(prevState => ({ ...prevState, found: false }));
          }
        } catch (e) {
        } finally {
          setCategory(prevState => ({ ...prevState, loading: false }));
        }
      })();
    }
  }, [id, navigation, t, setValue]);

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
              control={methods.control}
              name={'title'}
              render={({ field }) => (
                <View style={styles.counterWrapper}>
                  <ThemedText size={'body2'}>{t('LABEL_TITLE')}</ThemedText>
                  <ThemedInput
                    value={field.value}
                    onChangeText={txt => {
                      field.onChange(txt);
                      methods.trigger('title').finally(() => {});
                    }}
                    placeholder={t('PLACEHOLDER_TITLE_CATEGORY')}
                    maxLength={27}
                  />
                  <ThemedText size={'body1'} style={styles.alignEnd}>
                    {`${field.value.length} / 27`}
                  </ThemedText>
                </View>
              )}
            />
            <Controller
              control={methods.control}
              name={'description'}
              render={({ field }) => (
                <View style={styles.counterWrapper}>
                  <ThemedText>{t('LABEL_DESCRIPTION')}</ThemedText>
                  <ThemedInput
                    value={field.value}
                    onChangeText={txt => {
                      field.onChange(txt);
                      methods.trigger('title').finally(() => {});
                    }}
                    placeholder={t('PLACEHOLDER_DESCRIPTION')}
                    multiline
                    maxLength={120}
                  />
                  <ThemedText size={'body1'} style={styles.alignEnd}>
                    {`${field.value?.length ?? 0} / 120`}
                  </ThemedText>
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
  StyleSheet.create(() => ({
    flex1: {
      flex: 1,
    },
    scrollView__inner: {
      gap: 24,
      paddingTop: 12,
      paddingBottom: 80,
      paddingHorizontal: 16,
    },
    counterWrapper: {
      gap: 4,
    },
    alignEnd: {
      alignSelf: 'flex-end',
    },
    submit: { marginTop: 24 },
  }));

export default AddEditCategory;
