import React from 'react';
import { View, ViewProps } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import '../unistyles.ts';

type Props = ViewProps;

const RootLayout = (props: Readonly<Props>) => {
  const { children, style, ...inherited } = props;
  const styles = makeStyles();

  return (
    <View style={[styles.root, style]} {...inherited}>
      {children}
    </View>
  );
};

const makeStyles = () =>
  StyleSheet.create(theme => ({
    root: {
      backgroundColor: theme.colors.background,
      flex: 1,
    },
  }));

export default RootLayout;
