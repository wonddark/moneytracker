import React from 'react';
import {
  DrawerContentComponentProps,
  DrawerItem,
} from '@react-navigation/drawer';
import { StyleSheet, UnistylesRuntime } from 'react-native-unistyles';
import 'react-native-gesture-handler';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Image, ScrollView, View } from 'react-native';
import { EdgeInsets, useSafeAreaInsets } from 'react-native-safe-area-context';
import ThemedText from './ThemedText.tsx';
import {
  BoxesIcon,
  ComponentIcon,
  HistoryIcon,
  HomeIcon,
  MoonIcon,
  PlusIcon,
  RulerDimensionLineIcon,
  Sun,
  Tags,
} from 'lucide-react-native';
import RNRestart from 'react-native-restart';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTranslation } from 'react-i18next';

const HomeDrawer = (props: Readonly<DrawerContentComponentProps>) => {
  const { t } = useTranslation();
  const styles = makeStyles();
  const insets = useSafeAreaInsets();
  const { navigation } = props;

  const renderHomeIcon = ({ size, color }: { size: number; color: string }) => (
    <HomeIcon size={size} color={color} />
  );
  const renderPlusIcon = ({ size, color }: { size: number; color: string }) => (
    <PlusIcon size={size} color={color} />
  );
  const renderHistoryIcon = ({
    size,
    color,
  }: {
    size: number;
    color: string;
  }) => <HistoryIcon size={size} color={color} />;
  const renderTagsIcon = ({ size, color }: { size: number; color: string }) => (
    <Tags size={size} color={color} />
  );
  const renderBoxesIcon = ({
    size,
    color,
  }: {
    size: number;
    color: string;
  }) => <BoxesIcon size={size} color={color} />;
  const renderComponentIcon = ({
    size,
    color,
  }: {
    size: number;
    color: string;
  }) => <ComponentIcon size={size} color={color} />;
  const renderRulerDimensionIcon = ({
    size,
    color,
  }: {
    size: number;
    color: string;
  }) => <RulerDimensionLineIcon size={size} color={color} />;
  const renderThemeSwitchIcon = ({
    color,
    size,
  }: {
    color: string;
    size: number;
  }) =>
    UnistylesRuntime.themeName === 'light' ? (
      <MoonIcon size={size} color={color} />
    ) : (
      <Sun size={size} color={color} />
    );

  const nextThemeOption =
    UnistylesRuntime.themeName === 'light' ? 'dark' : 'light';

  return (
    <GestureHandlerRootView style={styles.root}>
      <View style={styles.header(insets)}>
        <Image source={require('../assets/logo.png')} style={styles.image} />
        <View style={styles.headerContent}>
          <ThemedText size={'caption'} style={styles.headerText}>
            Money
          </ThemedText>
          <ThemedText size={'title'} style={styles.headerText}>
            Tracker
          </ThemedText>
          <ThemedText>{t('LABEL_APP_SLOGAN')}</ThemedText>
        </View>
      </View>
      <ScrollView contentContainerStyle={styles.wrapper(insets.bottom)}>
        <DrawerItem
          label={t('SCREEN_OVERVIEW')}
          icon={renderHomeIcon}
          onPress={() => {
            navigation.closeDrawer();
            navigation.navigate('TABS', { screen: 'HOME' });
          }}
          style={styles.customItem}
          inactiveTintColor={styles.customItem.color}
        />
        <DrawerItem
          label={t('SCREEN_ADD_TRANSACTION')}
          icon={renderPlusIcon}
          onPress={() => {
            navigation.closeDrawer();
            navigation.navigate('TABS', { screen: 'ADD_EDIT_TRANSACTION' });
          }}
          style={styles.customItem}
          inactiveTintColor={styles.customItem.color}
        />
        <DrawerItem
          label={t('SCREEN_HISTORY')}
          icon={renderHistoryIcon}
          onPress={() => {
            navigation.closeDrawer();
            navigation.navigate('TABS', { screen: 'HISTORY' });
          }}
          style={styles.customItem}
          inactiveTintColor={styles.customItem.color}
        />
        <View style={styles.separator} />
        <DrawerItem
          label={t('SCREEN_CATEGORIES')}
          icon={renderTagsIcon}
          onPress={() => {
            navigation.closeDrawer();
            navigation.navigate({
              name: 'CATEGORIES',
              params: { action: 'LIST' },
            });
          }}
          style={styles.customItem}
          inactiveTintColor={styles.customItem.color}
        />
        <DrawerItem
          label={t('SCREEN_PRODUCTS')}
          icon={renderBoxesIcon}
          onPress={() => {
            navigation.closeDrawer();
            navigation.navigate({
              name: 'PRODUCTS',
              params: {},
            });
          }}
          style={styles.customItem}
          inactiveTintColor={styles.customItem.color}
        />
        <DrawerItem
          label={t('SCREEN_MATERIALS')}
          icon={renderComponentIcon}
          onPress={() => {
            navigation.closeDrawer();
            navigation.navigate({
              name: 'MATERIALS',
              params: {},
            });
          }}
          style={styles.customItem}
          inactiveTintColor={styles.customItem.color}
        />
        <DrawerItem
          label={t('SCREEN_UNITS')}
          icon={renderRulerDimensionIcon}
          onPress={() => {
            navigation.closeDrawer();
            navigation.navigate({
              name: 'UNITS',
              params: {},
            });
          }}
          style={styles.customItem}
          inactiveTintColor={styles.customItem.color}
        />
        <View style={styles.separator} />
        <DrawerItem
          label={t('LABEL_USE_THEME', { theme: t(nextThemeOption) })}
          onPress={() => {
            (async () => {
              try {
                await AsyncStorage.setItem('theme', nextThemeOption);
                RNRestart.restart();
              } catch (e) {
                // saving error
              }
            })();
          }}
          icon={renderThemeSwitchIcon}
          style={styles.customItem}
          activeTintColor={styles.customItem.color}
          inactiveTintColor={styles.customItem.color}
        />
      </ScrollView>
    </GestureHandlerRootView>
  );
};

const makeStyles = () =>
  StyleSheet.create(theme => ({
    root: { flex: 1, backgroundColor: theme.colors.surface },
    header: (insets: EdgeInsets) => ({
      height: 'auto',
      flexDirection: 'row',
      padding: 24,
      paddingTop: insets.top + 24,
      paddingLeft: insets.left + 16,
      backgroundColor: theme.colors.primary,
      gap: 8,
      alignItems: 'center',
    }),
    image: { width: 72, height: 72, objectFit: 'cover' },
    headerContent: {
      flex: 1,
    },
    wrapper: (insetBottom: number) => ({
      paddingBottom: insetBottom,
    }),
    customItem: {
      backgroundColor: 'transparent',
      color: theme.colors.body,
      borderRadius: 0,
    },
    separator: {
      height: 1,
      backgroundColor: theme.colors.border,
      flex: 1,
      marginVertical: 4,
    },
    headerText: {
      color: theme.colors.primaryContrast,
    },
  }));

export default HomeDrawer;
