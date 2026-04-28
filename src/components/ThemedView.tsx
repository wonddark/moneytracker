import { View, ViewProps } from "react-native";
import React from "react";
import { StyleSheet } from "react-native-unistyles";

type Props = ViewProps;

const ThemedView = (props: Readonly<Props>) => {
  const { children, style } = props;
  const styles = makeStyles();
  return <View style={[styles.root, style]}>{children}</View>;
};

const makeStyles = () =>
  StyleSheet.create((theme) => ({
    root: {
      backgroundColor: theme.colors.background,
    },
  }));

export default ThemedView;
