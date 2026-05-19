import { FlatList, StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '../components/PrimaryButton';
import { colors, spacing } from '../theme';

const jobs = [
  { id: '1', cemetery: 'Alanya Belediye Mezarlığı', service: 'Temizlik, çiçek, Fatiha' },
  { id: '2', cemetery: 'Cikcilli Mezarlığı', service: 'Fotoğraf/Video belgeleme' },
];

export function ProviderJobsScreen() {
  return (
    <FlatList
      contentContainerStyle={styles.container}
      data={jobs}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={<Text style={styles.title}>Yakın İşler</Text>}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.name}>{item.cemetery}</Text>
          <Text style={styles.detail}>{item.service}</Text>
          <PrimaryButton>Kabul Et</PrimaryButton>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    gap: spacing.md,
    padding: spacing.lg,
  },
  title: {
    color: colors.ink,
    fontSize: 26,
    fontWeight: '800',
    marginBottom: spacing.sm,
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 8,
    borderWidth: 1,
    gap: spacing.md,
    padding: spacing.md,
  },
  name: {
    color: colors.ink,
    fontSize: 17,
    fontWeight: '800',
  },
  detail: {
    color: colors.muted,
  },
});
