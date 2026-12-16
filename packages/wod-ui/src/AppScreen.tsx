import React, { ReactNode } from 'react';
import { Linking, Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslations } from './LocaleProvider';
import { AppBrand } from './AppBrand';
import { COLORS } from './tokens';

type AppScreenProps = {
  brand: string;
  version: string;
  action: ReactNode;
  footerNote?: ReactNode;
  children: ReactNode;
  bodyStyle?: StyleProp<ViewStyle>;
  compact?: boolean;
  hideActionSlot?: boolean;
};

export function AppScreen({ brand, version, action, footerNote, children, bodyStyle, compact = false, hideActionSlot = false }: AppScreenProps) {
  const t = useTranslations();
  return (
    <SafeAreaView style={styles.root}>
      <View style={[styles.header, compact && styles.headerCompact]}>
        <AppBrand name={brand} />
      </View>
      <View style={[styles.body, bodyStyle]}>{children}</View>
      {!hideActionSlot && <View style={[styles.actionSlot, compact && styles.actionSlotCompact]}>{action}</View>}
      <View style={[styles.noteSlot, compact && styles.noteSlotCompact]}>{footerNote}</View>
      <View style={[styles.footer, compact && styles.footerCompact]}>
        <View style={styles.footerContent}>
          <Text style={styles.version}>{t('common.version', { version })}</Text>
          <Text style={styles.footerSeparator}>·</Text>
          <Pressable
            accessibilityRole="link"
            accessibilityLabel={t('common.privacy')}
            onPress={() => { void Linking.openURL('https://wod-applications.github.io/wod-apps-privacy/privacy-policy.html').catch(() => undefined); }}
          >
            <Text style={styles.privacyLink}>{t('common.privacy')}</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  header: { height: 92, alignItems: 'center', justifyContent: 'center' },
  headerCompact: { height: 54 },
  body: { flex: 1, paddingHorizontal: 24 },
  actionSlot: { height: 70, paddingHorizontal: 24, justifyContent: 'center' },
  actionSlotCompact: { height: 60 },
  noteSlot: { height: 22, alignItems: 'center', justifyContent: 'center' },
  noteSlotCompact: { height: 0 },
  footer: { height: 48, alignItems: 'center', justifyContent: 'center', paddingBottom: 2 },
  footerCompact: { height: 30 },
  footerContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
  footerSeparator: { color: COLORS.muted, fontSize: 12 },
  privacyLink: { color: COLORS.blue, fontSize: 12, textAlign: 'center', letterSpacing: 0.2 },
  version: { color: COLORS.muted, fontSize: 12, textAlign: 'center', letterSpacing: 0.4 },
});
