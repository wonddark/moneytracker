import React from 'react';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import ThemedView from './ThemedView.tsx';
import { StyleSheet } from 'react-native-unistyles';
import { EdgeInsets } from 'react-native-safe-area-context';
import ThemedButton from './ThemedButton.tsx';
import ThemedText from './ThemedText.tsx';

const ThemedTabsBar = (props: Readonly<BottomTabBarProps>) => {
  const { state, descriptors, navigation, insets } = props;
  const styles = makeStyles();
  return (
    <ThemedView style={styles.root(insets)}>
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const label =
          options.tabBarLabel !== undefined
            ? options.tabBarLabel
            : options.title !== undefined
              ? options.title
              : route.name;

        const isFocused = state.index === index;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate({ name: route.name, params: route.params });
          }
        };

        return (
          <ThemedButton
            key={route.key}
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={options.tabBarAccessibilityLabel}
            testID={options.tabBarButtonTestID}
            onPress={onPress}
            level={'subtle'}
            style={styles.button}
            icon={descriptors[route.key]?.options?.tabBarIcon?.({
              color: isFocused ? styles.labelActive.color : styles.label.color,
              size: 24,
              focused: false,
            })}
          >
            <ThemedText
              size={'caption'}
              style={{
                color: isFocused
                  ? styles.labelActive.color
                  : styles.label.color,
              }}
            >
              {label as string}
            </ThemedText>
          </ThemedButton>
        );
      })}
    </ThemedView>
  );
};

const makeStyles = () =>
  StyleSheet.create(theme => ({
    root: (insets: EdgeInsets) => ({
      paddingLeft: insets.left,
      paddingBottom: insets.bottom,
      paddingTop: 0,
      paddingRight: insets.right,
      flexDirection: 'row',
      height: 'auto',
      backgroundColor: theme.colors.background,
    }),
    label: {
      color: theme.colors.body,
    },
    labelActive: {
      color: theme.colors.link,
    },
    button: {
      flexDirection: 'column',
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 16,
    },
  }));

export default ThemedTabsBar;
