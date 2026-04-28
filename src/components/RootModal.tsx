import { Modal, TouchableOpacity, View } from 'react-native';
import React, { ReactNode } from 'react';
import ThemedView from './ThemedView.tsx';
import ThemedButton from './ThemedButton.tsx';
import { StyleSheet } from 'react-native-unistyles';
import ThemedText from './ThemedText.tsx';

type PositionValues = 'top' | 'center' | 'bottom';
type Props = {
  children: ReactNode;
  isVisible: boolean;
  toggleVisibility: () => void;
  title?: string;
  okText?: string;
  dismissText?: string;
  okCallback?: () => void;
  position?: PositionValues;
};

const RootModal = (props: Readonly<Props>) => {
  const {
    children,
    isVisible,
    toggleVisibility,
    title,
    okText,
    dismissText,
    okCallback,
    position = 'center',
  } = props;
  const styles = makeStyles();
  return (
    <Modal
      animationType="fade"
      visible={isVisible}
      transparent={true}
      onRequestClose={toggleVisibility}
    >
      <TouchableOpacity
        activeOpacity={1}
        onPressOut={toggleVisibility}
        style={styles.wrapper(position)}
      >
        <ThemedView style={styles.rootContent}>
          {title && (
            <View style={styles.titleWrapper}>
              <ThemedText size={'title'}>{title}</ThemedText>
            </View>
          )}
          <View style={styles.children}>{children}</View>
          {(dismissText || okText) && (
            <View style={styles.buttonsContainer}>
              {dismissText && (
                <ThemedButton
                  level={'secondary'}
                  style={styles.buttons}
                  onPress={toggleVisibility}
                >
                  {dismissText}
                </ThemedButton>
              )}
              {okText && (
                <ThemedButton onPress={okCallback} style={styles.buttons}>
                  {okText}
                </ThemedButton>
              )}
            </View>
          )}
        </ThemedView>
      </TouchableOpacity>
    </Modal>
  );
};

const makeStyles = () =>
  StyleSheet.create(theme => ({
    wrapper: (position: PositionValues) => ({
      backgroundColor: theme.colors.overlay,
      flex: 1,
      paddingHorizontal: 16,
      paddingVertical: 24,
      justifyContent:
        position === 'top'
          ? 'flex-start'
          : position === 'center'
            ? 'center'
            : 'flex-end',
    }),
    rootContent: {
      padding: 16,
      gap: 8,
      backgroundColor: theme.colors.card,
      borderRadius: 16,
    },
    titleWrapper: {
      paddingBottom: 8,
      marginBottom: 16,
      borderBottomWidth: 1,
      borderColor: theme.colors.border,
    },
    children: {
      marginBottom: 16,
    },
    buttonsContainer: {
      flexDirection: 'row',
      gap: 12,
    },
    buttons: {
      flex: 1,
    },
  }));

export default RootModal;
