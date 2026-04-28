import React from 'react';
import { BarChart, barDataItem } from 'react-native-gifted-charts';
import { StyleSheet } from 'react-native-unistyles';

const HomeChart = ({ data }: Readonly<{ data: barDataItem[] }>) => {
  const styles = makeStyles();
  return (
    <BarChart
      data={data}
      xAxisLabelTextStyle={styles.label}
      yAxisTextStyle={styles.label}
      hideOrigin
      hideYAxisText
      hideAxesAndRules
      xAxisThickness={0}
      yAxisThickness={0}
      adjustToWidth
      noOfSections={5}
      barWidth={20}
      frontColor={styles.bar.color}
      barBorderRadius={4}
      barBorderWidth={0}
    />
  );
};

const makeStyles = () =>
  StyleSheet.create(theme => ({
    axis: {
      color: theme.colors.border,
    },
    label: {
      color: theme.colors.body,
    },
    bar: {
      color: theme.colors.primary,
    },
  }));
export default HomeChart;
