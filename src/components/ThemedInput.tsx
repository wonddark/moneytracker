import {
  TextInput,
  TextInputProps,
  StyleSheet as BaseStyleSheet,
} from "react-native";
import React from "react";
import { StyleSheet } from "react-native-unistyles";
import { material } from "react-native-typography";

type ThemedInputProps = TextInputProps & {};

const ThemedInput = (props: Readonly<ThemedInputProps>) => {
  const { style, multiline, ...inherited } = props;
  const styles = makeStyles(multiline);
  const combinedStyles = BaseStyleSheet.compose(material.body2, styles.root);
  return (
    <TextInput
      style={[combinedStyles, style]}
      multiline={multiline}
      placeholderTextColor={styles.placeholder.color}
      {...inherited}
    />
  );
};

const makeStyles = (multiline: boolean | undefined) =>
  StyleSheet.create((theme) => ({
    root: {
      borderWidth: 1,
      borderStyle: "solid",
      borderColor: theme.colors.border,
      borderRadius: 16,
      backgroundColor: theme.colors.background,
      color: theme.colors.body,
      padding: 12,
      height: multiline ? 152 : 56,
      textAlignVertical: multiline ? "top" : "center",
      fontFamily: "ManropeMedium",
    },
    placeholder: {
      color: theme.colors.muted,
    },
  }));

export default ThemedInput;
