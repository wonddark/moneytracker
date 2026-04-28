import { StatusBar, View } from 'react-native';
import React from 'react';
import ThemedText from './ThemedText.tsx';
import { StyleSheet } from 'react-native-unistyles';
import { ArrowLeft } from 'lucide-react-native';
import { darkTheme } from '../themes/dark.ts';
import ThemedButton from './ThemedButton.tsx';
import { StackHeaderProps } from '@react-navigation/stack';

const ThemedHeader = (props: Readonly<StackHeaderProps>) => {
  const { back, navigation, options } = props;
  const styles = makeStyles();

  return (
    <View style={styles.root}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={styles.statusBar.backgroundColor}
      />
      {back && (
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

export default ThemedHeader;
