import { View } from 'react-native';
import React from 'react';
import { StyleSheet } from 'react-native-unistyles';
import ThemedText, { ThemedTextProps } from './ThemedText.tsx';
import { Material, Unit } from '../db/schema.ts';
import { DotIcon } from 'lucide-react-native';
import { formatMoney } from '../utils/formatMoney.ts';

type Props = {
  material: Material;
  unit: Unit;
  quantity: number;
  textSize?: ThemedTextProps['size'];
};

const RequirementItem = (props: Readonly<Props>) => {
  const { material, unit, quantity, textSize = 'caption' } = props;
  const styles = makeStyles();

  return (
    <View style={styles.root}>
      <DotIcon color={styles.icon.color} size={14} />
      <ThemedText size={textSize} weight={'medium'} style={styles.flexFill}>
        {material.name}
      </ThemedText>
      <ThemedText size={textSize}>
        {quantity} {unit.representation}
      </ThemedText>
      <ThemedText size={textSize} style={styles.textHighlighted}>
        ({formatMoney(quantity * material.minimalPrice * unit.toMinimum)})
      </ThemedText>
    </View>
  );
};

const makeStyles = () =>
  StyleSheet.create(theme => ({
    root: {
      flexDirection: 'row',
      justifyContent: 'flex-start',
      flex: 1,
      gap: 4,
      paddingVertical: 1,
    },
    muted: {
      color: theme.colors.muted,
    },
    icon: {
      color: theme.colors.body,
    },
    flexFill: {
      flex: 1,
    },
    textHighlighted: {
      color: theme.colors.danger,
      opacity: 0.85,
    },
  }));

export default RequirementItem;
