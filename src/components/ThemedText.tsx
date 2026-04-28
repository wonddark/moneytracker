import { StyleSheet as BaseStyleSheet, Text, TextProps } from "react-native";
import React from "react";
import { StyleSheet } from "react-native-unistyles";
import { material } from "react-native-typography";

export type ThemedTextProps = TextProps & {
  size?: keyof typeof material;
  weight?: "light" | "regular" | "medium";
  link?: boolean;
};

const ThemedText = (props: Readonly<ThemedTextProps>) => {
  const { children, style, size, weight = "regular", ...inherited } = props;

  const styles = makeStyles();
  let combinedStyles;

  switch (size) {
    case "display4":
      styles.useVariants({ weight: weight ?? "light" });
      combinedStyles = BaseStyleSheet.compose(material.display4, styles.root);
      break;
    case "display3":
      styles.useVariants({ weight: weight ?? "regular" });
      combinedStyles = BaseStyleSheet.compose(material.display3, styles.root);
      break;
    case "display2":
      styles.useVariants({ weight: weight ?? "regular" });
      combinedStyles = BaseStyleSheet.compose(material.display2, styles.root);
      break;
    case "display1":
      styles.useVariants({ weight: weight ?? "regular" });
      combinedStyles = BaseStyleSheet.compose(material.display1, styles.root);
      break;
    case "headline":
      styles.useVariants({ weight: weight ?? "regular" });
      combinedStyles = BaseStyleSheet.compose(material.headline, styles.root);
      break;
    case "title":
      styles.useVariants({ weight: weight ?? "medium" });
      combinedStyles = BaseStyleSheet.compose(material.title, styles.root);
      break;
    case "subheading":
      styles.useVariants({ weight: weight ?? "regular" });
      combinedStyles = BaseStyleSheet.compose(material.subheading, styles.root);
      break;
    case "body2":
      styles.useVariants({ weight: weight ?? "medium" });
      combinedStyles = BaseStyleSheet.compose(material.body2, styles.root);
      break;
    case "caption":
      styles.useVariants({ weight: weight ?? "regular" });
      combinedStyles = BaseStyleSheet.compose(material.caption, styles.root);
      break;
    case "button":
      styles.useVariants({ weight: weight ?? "medium" });
      combinedStyles = BaseStyleSheet.compose(material.button, styles.root);
      break;
    default:
      styles.useVariants({ weight: weight ?? "regular" });
      combinedStyles = BaseStyleSheet.compose(material.body1, styles.root);
      break;
  }

  return (
    <Text style={[combinedStyles, style]} {...inherited}>
      {children}
    </Text>
  );
};

const makeStyles = () =>
  StyleSheet.create((theme) => ({
    root: {
      color: theme.colors.body,
      variants: {
        weight: {
          light: {
            fontFamily: "ManropeLight",
          },
          regular: {
            fontFamily: "ManropeRegular",
          },
          medium: {
            fontFamily: "ManropeMedium",
          },
        },
      },
    },
  }));

export default ThemedText;
