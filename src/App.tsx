import { createStaticNavigation } from '@react-navigation/native';
import Home from './screens/home.tsx';
import AddEditTransaction from './screens/add-edit-transaction.tsx';
import Categories from './screens/categories.tsx';
import History from './screens/history.tsx';
import { useMigrations } from 'drizzle-orm/op-sqlite/migrator';
import { db } from './db';
import migrations from './db/migrations/migrations';
import BootSplash from 'react-native-bootsplash';
import React, { useEffect, useState } from 'react';
import TransactionDetails from './screens/transaction-details.tsx';
import {
  StyleSheet,
  UnistylesRuntime,
  UnistylesThemes,
} from 'react-native-unistyles';
import { createStackNavigator } from '@react-navigation/stack';
import { createDrawerNavigator } from '@react-navigation/drawer';
import HomeDrawer from './components/HomeDrawer.tsx';
import { HistoryIcon, HomeIcon, MenuIcon, PlusIcon } from 'lucide-react-native';
import AddEditCategory from './screens/add-edit-category.tsx';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import ThemedTabsBar from './components/ThemedTabsBar.tsx';
import AddEditProduct from './screens/add-edit-product.tsx';
import Products from './screens/products.tsx';
import Materials from './screens/materials.tsx';
import AddEditMaterial from './screens/add-edit-material.tsx';
import Units from './screens/units.tsx';
import {
  categoriesTable,
  materialsTable,
  transactionsTable,
  unitTable,
} from './db/schema.ts';
import {
  preloadedUnits,
  sampleCategories,
  sampleMaterials,
  sampleTransactions,
} from './db/preload.ts';
import ConfigMaterial from './screens/config-material.tsx';
import ProductDetails from './screens/product-details.tsx';
import AsyncStorage from '@react-native-async-storage/async-storage';
import i18next from '../i18next.ts';
import MaterialDetails from './screens/material-details.tsx';

const makeStyles = () =>
  StyleSheet.create(theme => ({
    root: {
      backgroundColor: theme.colors.background,
    },
    header: {
      backgroundColor: theme.colors.primaryPressed,
      color: theme.colors.body,
    },
  }));

const TabRoutes = () => {
  const styles = makeStyles();
  return createBottomTabNavigator({
    screenOptions: {
      headerTintColor: styles.header.color,
      headerStyle: { backgroundColor: styles.header.backgroundColor },
      headerShown: false,
    },
    screens: {
      HOME: {
        screen: Home,
        options: {
          title: i18next.t('SCREEN_OVERVIEW'),
          tabBarLabel: i18next.t('TAB_OVERVIEW'),
          tabBarIcon: ({ color, size }) => (
            <HomeIcon color={color} size={size} />
          ),
        },
      },
      ADD_EDIT_TRANSACTION: {
        screen: AddEditTransaction,
        options: {
          title: i18next.t('SCREEN_ADD_TRANSACTION'),
          tabBarLabel: i18next.t('TAB_ADD_TRANSACTION'),
          tabBarIcon: ({ color, size }) => (
            <PlusIcon color={color} size={size} />
          ),
        },
      },
      HISTORY: {
        screen: History,
        options: {
          title: i18next.t('SCREEN_HISTORY'),
          tabBarLabel: i18next.t('TAB_HISTORY'),
          tabBarIcon: ({ color, size }) => (
            <HistoryIcon color={color} size={size} />
          ),
        },
      },
    },
    tabBar: ThemedTabsBar,
    initialRouteName: 'HOME',
  });
};

const HomeRoutes = () => {
  const styles = makeStyles();
  return createDrawerNavigator({
    screenOptions: {
      drawerType: 'slide',
      drawerIcon: ({ color, size }) => <MenuIcon color={color} size={size} />,
      headerTintColor: styles.header.color,
      headerStyle: { backgroundColor: styles.header.backgroundColor },
    },
    screens: {
      TABS: {
        screen: TabRoutes(),
        options: {
          title: 'Overview',
          headerShown: true,
          drawerIcon: ({ color, size }) => (
            <HomeIcon color={color} size={size} />
          ),
        },
      },
    },
    initialRouteName: 'TABS',
    drawerContent: HomeDrawer,
  });
};

const RootStack = () => {
  const styles = makeStyles();
  return createStackNavigator({
    screenOptions: {
      headerTintColor: styles.header.color,
      headerStyle: { backgroundColor: styles.header.backgroundColor },
    },
    screens: {
      DRAWER: {
        screen: HomeRoutes(),
        options: { headerShown: false },
      },
      CATEGORIES: {
        screen: Categories,
        options: {
          title: i18next.t('SCREEN_CATEGORIES'),
        },
        initialParams: { action: 'LIST' },
      },
      ADD_EDIT_CATEGORY: {
        screen: AddEditCategory,
        options: {
          title: i18next.t('SCREEN_ADD_CATEGORY'),
        },
        initialParams: { id: undefined },
      },
      TRANSACTION_DETAILS: {
        screen: TransactionDetails,
        options: {
          title: i18next.t('SCREEN_TRANSACTION_DETAILS'),
        },
        initialParams: { transactionId: undefined },
      },
      PRODUCTS: {
        screen: Products,
        options: {
          title: i18next.t('SCREEN_PRODUCTS'),
        },
      },
      ADD_EDIT_PRODUCT: {
        screen: AddEditProduct,
        initialParams: { materials: [] },
        options: {
          title: i18next.t('SCREEN_ADD_PRODUCT'),
        },
      },
      MATERIALS: {
        screen: Materials,
        options: {
          title: i18next.t('SCREEN_MATERIALS'),
        },
      },
      ADD_EDIT_MATERIAL: {
        screen: AddEditMaterial,
        options: {
          title: i18next.t('SCREEN_ADD_MATERIAL'),
        },
        initialParams: { unitId: undefined },
      },
      CONFIG_MATERIAL: {
        screen: ConfigMaterial,
        options: {
          title: i18next.t('SCREEN_CONFIG_MATERIAL'),
        },
        initialParams: { id: undefined },
      },
      UNITS: {
        screen: Units,
        options: {
          title: i18next.t('SCREEN_UNITS'),
        },
      },
      PRODUCT_DETAILS: {
        screen: ProductDetails,
        options: ({ route }) => ({
          title:
            (route.params as { title: string } | undefined)?.title ??
            i18next.t('SCREEN_PRODUCT_DETAILS'),
        }),
      },
      MATERIAL_DETAILS: {
        screen: MaterialDetails,
        options: {
          title: i18next.t('SCREEN_MATERIAL_DETAILS'),
        },
        initialParams: { materialId: undefined },
      },
    },
    initialRouteName: 'DRAWER',
  });
};

const Navigation = createStaticNavigation(RootStack());

function App() {
  const { success } = useMigrations(db, migrations);
  const styles = makeStyles();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (success) {
      (async () => {
        try {
          const preferredTheme = await AsyncStorage.getItem('theme');
          if (preferredTheme !== null) {
            UnistylesRuntime.setAdaptiveThemes(false);
            UnistylesRuntime.setTheme(preferredTheme as keyof UnistylesThemes);
          }
          UnistylesRuntime.setRootViewBackgroundColor(
            styles.root.backgroundColor,
          );
          await db
            .insert(unitTable)
            .values(preloadedUnits)
            .onConflictDoNothing();
          const firstTime = await AsyncStorage.getItem('first-time');
          if (!firstTime) {
            await db
              .insert(categoriesTable)
              .values(sampleCategories)
              .onConflictDoNothing()
              .returning();
            await db
              .insert(transactionsTable)
              .values(sampleTransactions)
              .onConflictDoNothing();
            await db
              .insert(materialsTable)
              .values(sampleMaterials)
              .onConflictDoNothing();
            await AsyncStorage.setItem('first-time', 'N');
          }
          setReady(true);
        } catch (e) {
          console.error(e);
        }
      })();
    }
  }, [success, styles]);

  useEffect(() => {
    if (ready) {
      (async () => {
        try {
          await BootSplash.hide({ fade: true });
        } catch (e) {
          console.error(e);
        }
      })();
    }
  }, [ready]);

  if (ready) {
    return <Navigation />;
  }
  return null;
}

export default App;
