import React, { ReactNode } from 'react';
import { SafeAreaView, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { AppBrand } from './AppBrand';
import { COLORS } from './tokens';

type AppScreenProps = {
  brand: string;
  version: string;
  action: ReactNode;
  footerNote?: ReactNode;
  children: ReactNode;
  bodyStyle?: StyleProp<ViewStyle>;
};

export function AppScreen({ brand, version, action, footerNote, children, bodyStyle }: AppScreenProps) {
  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.header}>
        <AppBrand name={brand} />
      </View>
      <View style={[styles.body, bodyStyle]}>{children}</View>
      <View style={styles.actionSlot}>{action}</View>
      <View style={styles.noteSlot}>{footerNote}</View>
      <View style={styles.footer}>
        <Text style={styles.version}>Version {version}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  header: { height: 92, alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, paddingHorizontal: 24 },
  actionSlot: { height: 70, paddingHorizontal: 24, justifyContent: 'center' },
  noteSlot: { height: 22, alignItems: 'center', justifyContent: 'center' },
  footer: { height: 48, alignItems: 'center', justifyContent: 'center', paddingBottom: 2 },
  version: { color: COLORS.muted, fontSize: 12, textAlign: 'center', letterSpacing: 0.4 },
});
