import { StatusBar, View } from 'react-native';
import React from 'react';
import ThemedText from './ThemedText.tsx';
import { StyleSheet } from 'react-native-unistyles';
import { Menu } from 'lucide-react-native';
import { darkTheme } from '../themes/dark.ts';
import ThemedButton from './ThemedButton.tsx';
import { DrawerHeaderProps } from '@react-navigation/drawer';
import { BottomTabHeaderProps } from '@react-navigation/bottom-tabs';

const DrawerHeader = (
  props: Readonly<BottomTabHeaderProps | DrawerHeaderProps>,
) => {
  const { navigation, options } = props;
  const styles = makeStyles();

  return (
    <View style={styles.root}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={styles.statusBar.backgroundColor}
      />

      <ThemedButton
        onPress={() =>
          (navigation as DrawerHeaderProps['navigation']).openDrawer()
        }
        icon={<Menu color={darkTheme.colors.body} />}
        level={'ghost'}
        style={styles.button}
      />

      <ThemedText size={'title'} style={styles.title}>
        {options.title}
      </ThemedText>
    </View>
  );
};

const makeStyles = () =>
  StyleSheet.create(theme => ({
    root: {
      backgroundColor: theme.colors.primary,
      paddingBottom: 10,
      paddingTop: 10,
      flexDirection: 'row',
      alignItems: 'center',
      boxSizing: 'border-box',
      gap: 4,
    },
    title: {
      flex: 1,
      textAlign: 'left',
      color: theme.colors.primaryContrast,
    },
    button: {
      borderRadius: 0,
      paddingTop: 12,
      paddingBottom: 12,
      paddingRight: 12,
      paddingLeft: 12,
    },
    statusBar: {
      backgroundColor: theme.colors.primary,
    },
  }));

export default DrawerHeader;
