import { View } from 'react-native';
import React, { useState } from 'react';
import ThemedButton from './ThemedButton.tsx';
import { StyleSheet } from 'react-native-unistyles';
import { categoriesTable, Category } from '../db/schema.ts';
import { Pencil, TagsIcon, Trash2 } from 'lucide-react-native';
import ThemedText from './ThemedText.tsx';
import { useTranslation } from 'react-i18next';
import { CommonActions, useNavigation } from '@react-navigation/native';
import ModalMessage from './ModalMessage.tsx';
import { db } from '../db';
import { eq } from 'drizzle-orm';

type Props = {
  item: Category;
  editable?: boolean;
  onPress?: () => void;
  deletable?: boolean;
  reload: () => void;
};

const CategoryItem = (props: Readonly<Props>) => {
  const { item, editable = false, onPress, deletable = false, reload } = props;
  const styles = makeStyles();
  const { t } = useTranslation();
  const navigation = useNavigation();
  const [isModalOpen, setModalOpen] = useState(false);
  const toggleModal = () => {
    setModalOpen(prevState => !prevState);
  };

  const onEdit = () => {
    navigation.dispatch(
      CommonActions.navigate('ADD_EDIT_CATEGORY', { id: item.id }),
    );
  };

  const onDelete = async () => {
    toggleModal();
  };

  const removeCategory = async () => {
    try {
      await db.delete(categoriesTable).where(eq(categoriesTable.id, item.id));
      reload();
      toggleModal();
    } catch (e) {
      console.error(e);
    } finally {
    }
  };

  return (
    <ThemedButton
      level={'subtle'}
      size={'subheading'}
      style={styles.root}
      onPress={onPress}
    >
      <View style={styles.listItem}>
        <TagsIcon size={32} color={styles.icon.color} />
        <View style={styles.flexFill}>
          <ThemedText size={'subheading'}>{item.title}</ThemedText>
          <ThemedText style={styles.description} size={'caption'}>
            {item.description || t('LABEL_NO_DESCRIPTION')}
          </ThemedText>
        </View>

        <View style={styles.buttonsContainer}>
          {editable && (
            <ThemedButton
              onPress={onEdit}
              level={'secondary'}
              icon={<Pencil size={16} color={styles.icon.color} />}
              style={styles.buttons}
            />
          )}
          {deletable && (
            <ThemedButton
              onPress={onDelete}
              level={'secondary'}
              icon={<Trash2 size={16} color={styles.destructiveIcon.color} />}
              style={styles.buttons}
            />
          )}
        </View>
      </View>
      <ModalMessage
        isVisible={isModalOpen}
        toggleVisibility={toggleModal}
        message={t('WARNING_DELETING_ITEM', {
          itemName: t('ITEM_NAME_CATEGORY'),
        })}
        okText={t('LABEL_PROCEED')}
        onOk={removeCategory}
        cancelText={t('LABEL_CANCEL')}
        title={t('LABEL_WARNING')}
      />
    </ThemedButton>
  );
};

const makeStyles = () =>
  StyleSheet.create(theme => ({
    root: {
      justifyContent: 'flex-start',
      borderRadius: 0,
    },
    listItem: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 12,
    },
    title: {
      flex: 1,
    },
    icon: {
      color: theme.colors.muted,
    },
    destructiveIcon: {
      color: theme.colors.danger,
    },
    flexFill: {
      flex: 1,
    },
    buttons: {
      borderRadius: 8,
      paddingTop: 0,
      paddingBottom: 0,
      paddingLeft: 0,
      paddingRight: 0,
      height: 36,
      width: 36,
    },
    buttonsContainer: {
      flexDirection: 'row',
      gap: 8,
    },
    description: {
      color: theme.colors.muted,
    },
  }));

export default CategoryItem;
