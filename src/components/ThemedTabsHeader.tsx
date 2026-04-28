import { StatusBar, useColorScheme, View } from 'react-native';
import React from 'react';
import ThemedText from './ThemedText.tsx';
import { StyleSheet } from 'react-native-unistyles';
import { darkTheme } from '../themes/dark.ts';
import { lightTheme } from '../themes/light.ts';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomTabHeaderProps } from '@react-navigation/bottom-tabs';
import ThemedButton from './ThemedButton.tsx';
import { ArrowLeft } from 'lucide-react-native';

const ThemedTabsHeader = (props: Readonly<BottomTabHeaderProps>) => {
  const { navigation, options } = props;
  const isDark = useColorScheme() === 'dark';
  const insets = useSafeAreaInsets();

  const styles = makeStyles();

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={
          isDark ? darkTheme.colors.primary : lightTheme.colors.primary
        }
      />

      {navigation.canGoBack() && (
        <ThemedButton
          onPress={() => navigation.goBack()}
          icon={<ArrowLeft color={darkTheme.colors.body} />}
          level={'ghost'}
          style={styles.button}
        />
      )}

      <ThemedText size={'title'} style={styles.title}>
        {options.title}
      </ThemedText>

      {options.headerRight &&
        options.headerRight({
          tintColor: options.headerTintColor,
          canGoBack: navigation.canGoBack(),
        })}
    </View>
  );
};

const makeStyles = () =>
  StyleSheet.create(theme => ({
    root: {
      backgroundColor: theme.colors.primary,
      paddingBottom: 8,
      flexDirection: 'row',
      alignItems: 'center',
      boxSizing: 'border-box',
    },
    title: {
      flex: 1,
      textAlign: 'left',
      marginLeft: 16,
      color: theme.colors.primaryContrast,
    },
    button: {
      borderRadius: 0,
    },
  }));

export default ThemedTabsHeader;
