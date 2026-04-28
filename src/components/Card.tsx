import { View, ViewProps } from 'react-native';
import React from 'react';
import { StyleSheet } from 'react-native-unistyles';

type CardProps = ViewProps & {};

const Card = (props: Readonly<CardProps>) => {
  const { children, style, ...inherited } = props;
  const styles = makeStyles();

  return (
    <View style={[styles.container, style]} {...inherited}>
      {children}
    </View>
  );
};

const makeStyles = () =>
  StyleSheet.create(theme => ({
    container: {
      padding: 20,
      borderRadius: 16,
      backgroundColor: theme.colors.card,
      gap: 4,
    },
  }));

export default Card;
