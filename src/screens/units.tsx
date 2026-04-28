import { FlatList, View } from 'react-native';
import React, { useCallback, useState } from 'react';
import {
  CommonActions,
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import { db } from '../db';
import { Unit, unitTable } from '../db/schema.ts';
import RootLayout from '../layouts/root.layout.tsx';
import ThemedText from '../components/ThemedText.tsx';
import ThemedButton from '../components/ThemedButton.tsx';
import { StyleSheet } from 'react-native-unistyles';
import BouncyCheckbox from 'react-native-bouncy-checkbox';
import { useTranslation } from 'react-i18next';

const Units = () => {
  const [units, setUnits] = useState<{ data: Unit[]; loading: boolean }>({
    data: [],
    loading: true,
  });
  const [selected, setSelected] = useState<string>();
  const { params } = useRoute();
  const { selectable, returnTo } = (params as
    | { selectable: boolean; returnTo: string }
    | undefined) ?? {
    selectable: false,
    returnTo: 'CONFIG_MATERIAL',
  };
  const navigation = useNavigation();
  const styles = makeStyles();
  const { t, i18n } = useTranslation();

  const getData = useCallback(() => {
    (async () => {
      try {
        const res = await db.select().from(unitTable);
        setUnits(prevState => ({ ...prevState, data: res }));
      } catch (e) {
      } finally {
        setUnits(prevState => ({ ...prevState, loading: false }));
      }
    })();
  }, []);

  useFocusEffect(getData);

  const renderItem = ({ item }: Readonly<{ item: Unit }>) => {
    const onPress = () => {
      if (selectable) {
        setSelected(prevState => {
          if (!prevState || (prevState && prevState !== item.id)) {
            return item.id;
          } else {
            return undefined;
          }
        });
      }
    };

    const onCheck = (isChecked: boolean) => {
      setSelected(isChecked ? item.id : undefined);
    };

    return (
      <ThemedButton level={'subtle'} style={styles.itemRoot} onPress={onPress}>
        {selectable && (
          <BouncyCheckbox
            isChecked={selected === item.id}
            onPress={onCheck}
            size={25}
            fillColor={styles.fill.color}
            unFillColor={styles.unFill.color}
            iconStyle={styles.icon}
            innerIconStyle={styles.innerIcon}
            style={styles.checkbox}
            textContainerStyle={styles.textContainerStyle}
          />
        )}
        <View style={styles.itemWrapper}>
          <ThemedText size={'body2'}>
            {
              item.title[
                i18n.resolvedLanguage &&
                Object.keys(item.title).includes(
                  i18n.resolvedLanguage.toLowerCase(),
                )
                  ? i18n.resolvedLanguage.toLowerCase()
                  : 'en'
              ]
            }
          </ThemedText>
          <ThemedText size={'body2'}>{item.representation}</ThemedText>
        </View>
      </ThemedButton>
    );
  };

  const applySelection = () => {
    const popToAction = CommonActions.navigate(
      returnTo,
      { unitId: selected },
      { pop: true },
    );
    navigation.dispatch(popToAction);
  };

  return (
    <RootLayout>
      <FlatList
        data={units.data}
        renderItem={renderItem}
        refreshing={units.loading}
        onRefresh={getData}
        keyExtractor={item => item.id}
        extraData={selectable}
      />
      {selectable && (
        <ThemedButton style={styles.submit} onPress={applySelection}>
          {t('LABEL_APPLY_SELECTION')}
        </ThemedButton>
      )}
    </RootLayout>
  );
};

const makeStyles = () =>
  StyleSheet.create(theme => ({
    itemRoot: {
      flexDirection: 'row',
      justifyContent: 'flex-start',
      alignItems: 'center',
      gap: 8,
      borderRadius: 0,
    },
    itemWrapper: {
      flex: 1,
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    icon: {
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
    submit: { marginHorizontal: 16, marginTop: 24, marginBottom: 36 },
  }));

export default Units;
