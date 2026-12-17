import React from 'react';
import { View } from 'react-native';
import { AppBrand } from '@wod/ui';
import { styles } from './styles';

export function ScreenHeader() {
  return (
    <View style={styles.header}>
      <AppBrand name="WOD CAM" />
    </View>
  );
}
