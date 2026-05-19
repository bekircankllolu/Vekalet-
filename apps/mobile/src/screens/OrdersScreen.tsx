import { FlatList, StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../theme';

const sampleOrders = [
  { id: '1', title: 'Alanya Belediye Mezarlığı', status: 'Kanıt bekleniyor', date: '21 Mayıs 2026' },
  { id: '2', title: 'Cikcilli Mezarlığı', status: 'Tamamlandı', date: '12 Mayıs 2026' },
];

export function OrdersScreen() {
  return (
    <FlatList
      contentContainerStyle={styles.container}
      data={sampleOrders}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={<Text style={styles.title}>Taleplerim</Text>}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.name}>{item.title}</Text>
          <Text style={styles.meta}>{item.date}</Text>
          <Text style={styles.status}>{item.status}</Text>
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
    padding: spacing.md,
  },
  name: {
    color: colors.ink,
    fontSize: 17,
    fontWeight: '800',
  },
  meta: {
    color: colors.muted,
    marginTop: spacing.xs,
  },
  status: {
    color: colors.primary,
    fontWeight: '700',
    marginTop: spacing.md,
  },
});
