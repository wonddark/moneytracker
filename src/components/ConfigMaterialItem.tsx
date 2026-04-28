import { View } from 'react-native';
import React, { useState } from 'react';
import ThemedButton from './ThemedButton.tsx';
import ThemedText from './ThemedText.tsx';
import { Material } from '../db/schema.ts';
import { StyleSheet } from 'react-native-unistyles';
import ThemedInput from './ThemedInput.tsx';
import { MaterialConfig } from '../types/data.ts';
import { Controller, useForm } from 'react-hook-form';
import { CheckIcon } from 'lucide-react-native';
import Animated from 'react-native-reanimated';

type Props = {
  item: Material;
  onSave: (config: MaterialConfig) => void;
};

const ConfigMaterialItem = (props: Readonly<Props>) => {
  const { item, onSave } = props;
  const [showConfig, setShowConfig] = useState(false);
  const styles = makeStyles();

  const methods = useForm({
    defaultValues: {
      quantity: '',
      unit: '',
    },
  });
  const { control, handleSubmit, watch } = methods;
  const quantity = watch('quantity');
  const unit = watch('unit');

  const saveConfig = handleSubmit(data => {
    const payload = {
      material: item,
      quantity: Number(data.quantity),
      cost: Number(data.quantity) * item.minimalPrice,
    };
    onSave(payload);
  });

  return (
    <Animated.View>
      <ThemedButton
        onPress={() => setShowConfig(prevState => !prevState)}
        level={'subtle'}
        style={styles.button}
      >
        <View>
          <ThemedText size={'body2'} style={styles.title}>
            {item.name}
          </ThemedText>
          <ThemedText size={'caption'} style={styles.caption}>
            Package size: {`${item.pkgSize} ${item.unit}`}
          </ThemedText>
          {Number(quantity) > 0 && (
            <ThemedText size={'caption'} style={styles.caption}>
              Quantity: {`${quantity} ${unit}`}
            </ThemedText>
          )}
        </View>
        <ThemedText size={'body2'} style={styles.title}>
          {item.price}
        </ThemedText>
      </ThemedButton>
    </Animated.View>
  );
};

const makeStyles = () =>
  StyleSheet.create(theme => ({
    root: {},
    button: {
      borderRadius: 0,
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      paddingHorizontal: 16,
      paddingVertical: 12,
    },
    title: { fontWeight: 700 },
    caption: { color: theme.colors.muted },
    configView: (visible: boolean) => ({
      height: !visible ? 0 : 'auto',
      opacity: !visible ? 0 : 1,
      flexDirection: 'row',
      paddingHorizontal: 16,
      paddingVertical: 12,
      gap: 12,
    }),
    leftInput: {
      borderTopRightRadius: 0,
      borderBottomRightRadius: 0,
      borderRightWidth: 0,
      flex: 1,
      textAlign: 'right',
    },
    rightInput: {
      borderTopLeftRadius: 0,
      borderBottomLeftRadius: 0,
      width: 100,
    },
    flexRow: {
      flexDirection: 'row',
      flex: 1,
    },
    save: {
      borderRadius: 12,
      alignSelf: 'center',
    },
    icon: {
      color: theme.colors.body,
    },
  }));

export default ConfigMaterialItem;
