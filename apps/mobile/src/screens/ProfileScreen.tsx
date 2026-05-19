import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing } from '../theme';

export function ProfileScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Profil</Text>
      <View style={styles.card}>
        <Text style={styles.name}>Telefon doğrulama, KVKK rızası, IBAN ve kimlik doğrulama alanları burada tamamlanacak.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    flex: 1,
    padding: spacing.lg,
  },
  title: {
    color: colors.ink,
    fontSize: 26,
    fontWeight: '800',
    marginBottom: spacing.md,
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.line,
    borderRadius: 8,
    borderWidth: 1,
    padding: spacing.md,
  },
  name: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
  },
});
