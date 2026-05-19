import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '../components/PrimaryButton';
import { colors, spacing } from '../theme';

export function HomeScreen() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.kicker}>Vefa</Text>
      <Text style={styles.title}>Uzakta olsanız da ziyaret ve bakım talebiniz özenle yerine gelsin.</Text>
      <View style={styles.panel}>
        <Text style={styles.panelTitle}>Yeni Talep</Text>
        <Text style={styles.copy}>Mezar seçimi, hizmetler, tarih aralığı ve ödeme adımlarını tek akışta başlatın.</Text>
        <PrimaryButton>Talep Oluştur</PrimaryButton>
      </View>
      <View style={styles.row}>
        <View style={styles.metric}>
          <Text style={styles.metricValue}>%20</Text>
          <Text style={styles.metricLabel}>Platform hizmet bedeli</Text>
        </View>
        <View style={styles.metric}>
          <Text style={styles.metricValue}>72s</Text>
          <Text style={styles.metricLabel}>Otomatik onay süresi</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    gap: spacing.lg,
    padding: spacing.lg,
  },
  kicker: {
    color: colors.accent,
    fontSize: 15,
    fontWeight: '800',
  },
  title: {
    color: colors.ink,
    fontSize: 30,
    fontWeight: '800',
    lineHeight: 38,
  },
  panel: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 8,
    borderWidth: 1,
    gap: spacing.md,
    padding: spacing.lg,
  },
  panelTitle: {
    color: colors.ink,
    fontSize: 20,
    fontWeight: '800',
  },
  copy: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  metric: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 8,
    borderWidth: 1,
    flex: 1,
    padding: spacing.md,
  },
  metricValue: {
    color: colors.primaryDark,
    fontSize: 24,
    fontWeight: '800',
  },
  metricLabel: {
    color: colors.muted,
    fontSize: 13,
    marginTop: spacing.xs,
  },
});
