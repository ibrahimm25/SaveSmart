import type { PropsWithChildren, ReactNode } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export const theme = {
  ink: '#18352A',
  green: '#24744D',
  greenDark: '#1C5D3D',
  mint: '#E8F4EC',
  canvas: '#F6F8F5',
  white: '#FFFFFF',
  muted: '#718078',
  line: '#E5EBE6',
  amber: '#A96618',
  amberBg: '#FFF3DE',
  red: '#A94038',
};

interface PageProps extends PropsWithChildren {
  title: string;
  eyebrow?: string;
  subtitle?: string;
  action?: ReactNode;
}

export function Page({ title, eyebrow, subtitle, action, children }: PageProps) {
  const { width } = useWindowDimensions();
  const wide = width >= 760;
  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={[
          styles.pageContent,
          { paddingHorizontal: wide ? 36 : 20, paddingTop: wide ? 34 : 24 },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={[styles.pageHeader, { flexDirection: wide ? 'row' : 'column' }]}>
          <View style={styles.headerCopy}>
            {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
            <Text style={styles.pageTitle}>{title}</Text>
            {subtitle ? <Text style={styles.pageSubtitle}>{subtitle}</Text> : null}
          </View>
          {action ? <View style={styles.headerAction}>{action}</View> : null}
        </View>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

interface ButtonProps extends PropsWithChildren {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'quiet';
  disabled?: boolean;
}

export function Button({ label, onPress, variant = 'primary', disabled = false }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        variant === 'primary' && styles.buttonPrimary,
        variant === 'secondary' && styles.buttonSecondary,
        variant === 'quiet' && styles.buttonQuiet,
        disabled && styles.buttonDisabled,
        pressed && !disabled && styles.pressed,
      ]}
    >
      <Text style={[
        styles.buttonText,
        variant === 'secondary' && styles.buttonSecondaryText,
        variant === 'quiet' && styles.buttonQuietText,
      ]}>{label}</Text>
    </Pressable>
  );
}

interface CardProps extends PropsWithChildren {
  style?: object;
  onPress?: () => void;
}

export function Card({ children, style, onPress }: CardProps) {
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [styles.card, style, pressed && styles.pressed]}>
        {children}
      </Pressable>
    );
  }
  return <View style={[styles.card, style]}>{children}</View>;
}

export function SectionHeading({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <View style={styles.sectionHeading}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action}
    </View>
  );
}

export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  autoCapitalize = 'sentences',
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  keyboardType?: 'default' | 'numeric' | 'decimal-pad';
  autoCapitalize?: 'none' | 'sentences' | 'words';
}) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#9AA69F"
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        style={styles.input}
      />
    </View>
  );
}

export function StatusBadge({ status }: { status: 'confirmed' | 'unconfirmed' | 'outdated' }) {
  const label = status === 'confirmed' ? 'Confirmed' : status === 'outdated' ? 'Outdated' : 'Needs confirmation';
  return (
    <View style={[
      styles.badge,
      status === 'confirmed' && styles.confirmedBadge,
      status === 'unconfirmed' && styles.unconfirmedBadge,
      status === 'outdated' && styles.outdatedBadge,
    ]}>
      <Text style={[
        styles.badgeText,
        status === 'confirmed' && styles.confirmedText,
        status === 'unconfirmed' && styles.unconfirmedText,
        status === 'outdated' && styles.outdatedText,
      ]}>{label}</Text>
    </View>
  );
}

export function EmptyState({ title, message }: { title: string; message: string }) {
  return (
    <Card style={styles.emptyCard}>
      <Text style={styles.emptyIcon}>⌕</Text>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyMessage}>{message}</Text>
    </Card>
  );
}

export function LoadingState({ message = 'Loading…' }: { message?: string }) {
  return (
    <View style={styles.stateWrap}>
      <ActivityIndicator color={theme.green} />
      <Text style={styles.stateText}>{message}</Text>
    </View>
  );
}

export function ErrorState({ message }: { message: string }) {
  return (
    <View style={styles.errorWrap}>
      <Text style={styles.errorTitle}>Something went wrong</Text>
      <Text style={styles.errorText}>{message}</Text>
    </View>
  );
}

export function Divider() {
  return <View style={styles.divider} />;
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: theme.canvas },
  pageContent: {
    width: '100%',
    maxWidth: 1220,
    alignSelf: 'center',
    paddingBottom: 42,
    gap: 24,
  },
  pageHeader: { alignItems: 'flex-start', justifyContent: 'space-between', gap: 14, marginBottom: 2 },
  headerCopy: { flex: 1, gap: 5 },
  headerAction: { alignSelf: 'flex-start' },
  eyebrow: { color: theme.green, fontWeight: '700', fontSize: 12, letterSpacing: 1.2, textTransform: 'uppercase' },
  pageTitle: { color: theme.ink, fontSize: 30, lineHeight: 36, fontWeight: '800', letterSpacing: -0.5 },
  pageSubtitle: { color: theme.muted, fontSize: 15, lineHeight: 22 },
  button: { minHeight: 44, borderRadius: 12, paddingHorizontal: 17, alignItems: 'center', justifyContent: 'center' },
  buttonPrimary: { backgroundColor: theme.green },
  buttonSecondary: { backgroundColor: theme.mint, borderWidth: 1, borderColor: '#D5E7DA' },
  buttonQuiet: { backgroundColor: 'transparent' },
  buttonDisabled: { opacity: 0.5 },
  buttonText: { color: theme.white, fontSize: 14, fontWeight: '700' },
  buttonSecondaryText: { color: theme.greenDark },
  buttonQuietText: { color: theme.green, fontWeight: '700' },
  pressed: { opacity: 0.8 },
  card: {
    backgroundColor: theme.white,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: theme.line,
    padding: 18,
  },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  sectionTitle: { color: theme.ink, fontSize: 18, fontWeight: '700' },
  fieldWrap: { gap: 7 },
  fieldLabel: { color: theme.ink, fontWeight: '600', fontSize: 13 },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: theme.line,
    borderRadius: 12,
    backgroundColor: theme.white,
    paddingHorizontal: 13,
    color: theme.ink,
    fontSize: 15,
    outlineStyle: 'none',
  } as object,
  badge: { alignSelf: 'flex-start', paddingHorizontal: 9, paddingVertical: 5, borderRadius: 20 },
  confirmedBadge: { backgroundColor: theme.mint },
  unconfirmedBadge: { backgroundColor: theme.amberBg },
  outdatedBadge: { backgroundColor: '#F0F1EF' },
  badgeText: { fontSize: 11, fontWeight: '700' },
  confirmedText: { color: theme.greenDark },
  unconfirmedText: { color: theme.amber },
  outdatedText: { color: theme.muted },
  emptyCard: { alignItems: 'center', paddingVertical: 34 },
  emptyIcon: { fontSize: 30, color: theme.green, marginBottom: 8 },
  emptyTitle: { color: theme.ink, fontSize: 17, fontWeight: '700', marginBottom: 5 },
  emptyMessage: { color: theme.muted, lineHeight: 21, textAlign: 'center', maxWidth: 360 },
  stateWrap: { alignItems: 'center', padding: 30, gap: 12 },
  stateText: { color: theme.muted, fontSize: 14 },
  errorWrap: { backgroundColor: '#FFF1EF', borderColor: '#F0D4CF', borderWidth: 1, borderRadius: 14, padding: 16 },
  errorTitle: { color: theme.red, fontSize: 15, fontWeight: '700', marginBottom: 4 },
  errorText: { color: '#78463F', lineHeight: 20 },
  divider: { height: 1, backgroundColor: theme.line, marginVertical: 14 },
});

export const uiStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  spread: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  muted: { color: theme.muted },
  ink: { color: theme.ink },
  green: { color: theme.green },
  card: styles.card,
});
