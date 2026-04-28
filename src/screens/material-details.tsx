import React, { useCallback, useState } from 'react';
import RootLayout from '../layouts/root.layout.tsx';
import { useFocusEffect, useRoute } from '@react-navigation/native';
import { db } from '../db';
import { Material, materialsTable } from '../db/schema.ts';
import { eq } from 'drizzle-orm';
import ThemedText from '../components/ThemedText.tsx';
import ThemedButton from '../components/ThemedButton.tsx';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';
import { SquarePen, Trash2 } from 'lucide-react-native';

const MaterialDetails = () => {
  const [material, setMaterial] = useState<{
    data: Material | undefined;
    loading: boolean;
    found: boolean;
  }>({ data: undefined, loading: true, found: false });
  const { t } = useTranslation();
  const { params } = useRoute();
  const { materialId } = (params as { materialId: string } | undefined) ?? {
    materialId: undefined,
  };
  const styles = makeStyles();

  useFocusEffect(
    useCallback(() => {
      if (materialId) {
        (async () => {
          try {
            const response = await db
              .select()
              .from(materialsTable)
              .where(eq(materialsTable.id, materialId));
            if (response.length > 0) {
              setMaterial(prevState => ({ ...prevState, data: response[0] }));
            } else {
              setMaterial(prevState => ({ ...prevState, found: false }));
            }
          } catch (e) {
            console.error(e);
          } finally {
            setMaterial(prevState => ({ ...prevState, loading: false }));
          }
        })();
      }
    }, [materialId]),
  );
  return (
    <RootLayout style={styles.root}>
      <ThemedText size={'title'}>{material.data?.name}</ThemedText>

      <View style={styles.btnContainer}>
        <ThemedButton
          level={'secondary'}
          style={[styles.flexFill]}
          icon={<SquarePen size={14} color={styles.icon.color} />}
        >
          {t('LABEL_EDIT')}
        </ThemedButton>
        <ThemedButton
          level={'destructive'}
          style={[styles.flexFill]}
          icon={<Trash2 size={14} color={styles.destructiveIcon.color} />}
        >
          {t('LABEL_DELETE')}
        </ThemedButton>
      </View>
    </RootLayout>
  );
};

const makeStyles = () =>
  StyleSheet.create(theme => ({
    root: {
      paddingHorizontal: 16,
      paddingVertical: 24,
    },
    btnContainer: {
      flexDirection: 'row',
      gap: 12,
    },
    flexFill: {
      flex: 1,
    },
    icon: {
      color: theme.colors.body,
    },
    destructiveIcon: {
      color: theme.colors.dangerContrast,
    },
  }));

export default MaterialDetails;
