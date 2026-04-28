import { PressableProps, ViewStyle } from 'react-native';
import React from 'react';
import { Plus } from 'lucide-react-native';
import ThemedButton from './ThemedButton.tsx';
import { StyleSheet } from 'react-native-unistyles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = PressableProps;

const FloatingButton = (props: Readonly<Props>) => {
  const insets = useSafeAreaInsets();
  const styles = makeStyles();
  const bottomRightPos = {
    right: insets.right + 28,
    bottom: insets.bottom + 12,
  };
  const { onPress, style } = props;
  return (
    <ThemedButton
      icon={<Plus color={styles.icon.color} size={32} />}
      style={[styles.floating, bottomRightPos, style as ViewStyle]}
      onPress={onPress}
    />
  );
};

const makeStyles = () =>
  StyleSheet.create(theme => ({
    floating: {
      position: 'absolute',
      height: 56,
      aspectRatio: 1,
      padding: 0,
    },
    icon: {
      color: theme.colors.primaryContrast,
    },
  }));

export default FloatingButton;
