import React, { ReactNode } from 'react';
import { Pressable, PressableProps, ViewProps } from 'react-native';
import { StyleSheet, UnistylesVariants } from 'react-native-unistyles';
import ThemedText, { ThemedTextProps } from './ThemedText.tsx';

type ThemedButtonProps = Omit<
  PressableProps,
  'children' | 'style' | 'disabled'
> &
  UnistylesVariants<typeof styles> & {
    children?: string | ReactNode;
    style?: ViewProps['style'];
    icon?: ReactNode;
    size?: ThemedTextProps['size'];
  };

const ThemedButton = (props: Readonly<ThemedButtonProps>) => {
  const {
    children,
    icon,
    disabled = false,
    style,
    level = 'primary',
    toggled = false,
    size = 'button',
    ...inherited
  } = props;

  styles.useVariants({ level, disabled, toggled });

  return (
    <Pressable
      style={({ pressed }) => [styles.root(pressed), style]}
      {...inherited}
    >
      {({ pressed }) => (
        <>
          {icon ?? null}
          {children && typeof children === 'string' ? (
            <ThemedText size={size} style={styles.content(pressed)}>
              {children}
            </ThemedText>
          ) : (
            children
          )}
        </>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create(theme => ({
  root: (pressed: boolean) => ({
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 99999,
    borderWidth: 1,
    borderStyle: 'solid',
    borderColor: 'transparent',
    paddingHorizontal: 16,
    paddingVertical: 12,
    variants: {
      level: {
        primary: {
          backgroundColor: !pressed
            ? theme.colors.primary
            : theme.colors.primaryPressed,
          borderColor: !pressed
            ? theme.colors.primary
            : theme.colors.primaryPressed,
        },
        secondary: {
          backgroundColor: !pressed
            ? theme.colors.secondary
            : theme.colors.secondaryPressed,
          borderColor: !pressed
            ? theme.colors.secondary
            : theme.colors.secondaryPressed,
        },
        outlined: {
          backgroundColor: !pressed
            ? 'transparent'
            : theme.colors.primaryPressed,
          borderColor: !pressed
            ? theme.colors.primary
            : theme.colors.primaryPressed,
        },
        subtle: {
          backgroundColor: !pressed
            ? 'transparent'
            : theme.colors.secondaryPressed,
        },
        destructive: {
          backgroundColor: !pressed
            ? theme.colors.danger
            : theme.colors.dangerPressed,
        },
        link: {
          backgroundColor: 'transparent',
          borderColor: 'transparent',
        },
        ghost: {
          backgroundColor: !pressed ? 'trasparent' : theme.colors.overlay,
        },
      },
      disabled: {
        true: {
          backgroundColor: theme.colors.muted,
          borderColor: theme.colors.muted,
        },
      },
      toggled: {
        true: {
          backgroundColor: theme.colors.surface,
        },
      },
    },
  }),
  content: (pressed: boolean) => ({
    color: theme.colors.body,
    variants: {
      level: {
        primary: {
          color: theme.colors.primaryContrast,
        },
        secondary: {},
        outlined: {
          color: theme.colors.primary,
        },
        subtle: {},
        destructive: {
          color: theme.colors.dangerContrast,
        },
        link: {
          color: !pressed ? theme.colors.link : theme.colors.linkPressed,
        },
        ghost: {
          color: !pressed ? theme.colors.body : theme.colors.link,
        },
      },
      disabled: {
        true: {},
      },
      toggled: {
        true: {
          color: theme.colors.body,
        },
      },
    },
  }),
}));

export default ThemedButton;
