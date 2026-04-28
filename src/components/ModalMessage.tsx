import React, { ReactNode, useEffect } from 'react';
import { StyleSheet } from 'react-native-unistyles';
import RootModal from './RootModal.tsx';
import ThemedText from './ThemedText.tsx';

type Props = {
  isVisible: boolean;
  toggleVisibility: () => void;
  message: string;
  children?: ReactNode;
  autoHide?: boolean;
  okText?: string;
  onOk?: () => void;
  cancelText?: string;
  title?: string;
};

const ModalMessage = (props: Readonly<Props>) => {
  const {
    isVisible,
    toggleVisibility,
    message,
    children,
    autoHide,
    okText,
    onOk,
    cancelText,
    title,
  } = props;

  if (autoHide) {
    setTimeout(() => {
      toggleVisibility();
    }, 2500);
  }

  return (
    <RootModal
      isVisible={isVisible}
      toggleVisibility={toggleVisibility}
      okText={okText}
      okCallback={onOk}
      dismissText={cancelText}
      position={'center'}
      title={title}
    >
      <ThemedText>{message}</ThemedText>
      {children}
    </RootModal>
  );
};

const makeStyles = () => StyleSheet.create(theme => ({}));

export default ModalMessage;
