import { FlatList, StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '../components/PrimaryButton';
import { colors, spacing } from '../theme';

const graves = [
  { id: '1', cemetery: 'Alanya Belediye Mezarlığı', detail: 'Bölüm 4, sıra 12' },
  { id: '2', cemetery: 'Oba Mezarlığı', detail: 'Kapı girişinden sol yol' },
];

export function GravesScreen() {
  return (
    <FlatList
      contentContainerStyle={styles.container}
      data={graves}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={
        <View style={styles.header}>
          <Text style={styles.title}>Mezarlarım</Text>
          <PrimaryButton>Mezar Ekle</PrimaryButton>
        </View>
      }
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.name}>{item.cemetery}</Text>
          <Text style={styles.detail}>{item.detail}</Text>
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
  header: {
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  title: {
    color: colors.ink,
    fontSize: 26,
    fontWeight: '800',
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
  detail: {
    color: colors.muted,
    marginTop: spacing.xs,
  },
});
