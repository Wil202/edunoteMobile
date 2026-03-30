import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ActivityIndicator, KeyboardAvoidingView, Platform, Alert, ScrollView,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { Colors, Typography, Spacing, Radius, Shadows } from '../theme';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();

  async function handleLogin() {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Champs requis', 'Veuillez remplir l\'email et le mot de passe.');
      return;
    }
    setIsLoading(true);
    try {
      await login(email.trim().toLowerCase(), password);
    } catch (error: any) {
      const msg = error?.message?.includes('401') || error?.message?.includes('Invalid')
        ? 'Email ou mot de passe incorrect.'
        : 'Impossible de se connecter. Vérifiez votre connexion réseau.';
      Alert.alert('Connexion échouée', msg);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* Background gradient overlay */}
        <View style={styles.bgOverlay} />

        {/* Header — matches web: text-4xl font-bold EDUNOTE */}
        <View style={styles.header}>
          <View style={styles.logoBox}>
            <Text style={styles.logoLetter}>E</Text>
          </View>
          <Text style={styles.appName}>EDUNOTE</Text>
          <Text style={styles.tagline}>Système de Gestion Scolaire</Text>
        </View>

        {/* Form Card — matches web: bg-white/80 backdrop-blur-md rounded-2xl shadow-2xl p-8 */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Connexion</Text>
          <Text style={styles.cardSubtitle}>Connectez-vous à votre compte</Text>

          <View style={styles.field}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="votre.email@example.com"
              placeholderTextColor={Colors.textLight}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!isLoading}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Mot de passe</Text>
            <View style={styles.passwordRow}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="••••••••"
                placeholderTextColor={Colors.textLight}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                editable={!isLoading}
              />
              <TouchableOpacity style={styles.eyeBtn} onPress={() => setShowPassword(!showPassword)}>
                <Text style={styles.eyeIcon}>{showPassword ? '🙈' : '👁️'}</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Submit — matches web: bg-black text-white font-semibold rounded */}
          <TouchableOpacity
            style={[styles.btn, isLoading && styles.btnDisabled]}
            onPress={handleLogin}
            disabled={isLoading}
            activeOpacity={0.85}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.btnText}>Se connecter</Text>
            )}
          </TouchableOpacity>

          {/* Links — matches web login links */}
          <View style={styles.linksSection}>
            <TouchableOpacity>
              <Text style={styles.linkText}>Mot de passe oublié ?</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.roleRow}>
            {['Admin', 'Professeur', 'Élève', 'Parent'].map((role) => (
              <View key={role} style={styles.roleTag}>
                <Text style={styles.roleTagText}>{role}</Text>
              </View>
            ))}
          </View>
          <Text style={styles.version}>
            © 2026 EDUNOTE — Développé par Wilfried
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111827' },
  scroll: {
    flexGrow: 1, justifyContent: 'center',
    padding: Spacing.xl, paddingVertical: 60,
  },

  bgOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
  },

  // Header — matches web: text-4xl font-bold, centered
  header: { alignItems: 'center', marginBottom: 40 },
  logoBox: {
    width: 80, height: 80, borderRadius: Radius['2xl'],
    backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center',
    marginBottom: Spacing.lg,
    ...Shadows.xl,
  },
  logoLetter: {
    fontSize: Typography['4xl'], fontWeight: '900', color: '#000',
  },
  appName: {
    fontSize: Typography['3xl'], fontWeight: '900', color: '#fff',
    marginBottom: 6, letterSpacing: 2,
  },
  tagline: {
    fontSize: Typography.sm, color: '#9ca3af',
    letterSpacing: 0.5, fontWeight: '500',
  },

  // Card — matches web: bg-white/80 backdrop-blur-md border border-white/50
  // rounded-2xl shadow-2xl p-8
  card: {
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: Radius['2xl'],
    padding: Spacing['2xl'],
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
    ...Shadows.xl,
  },
  cardTitle: {
    fontSize: Typography.xl, fontWeight: '800', color: Colors.text,
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: Typography.sm, color: Colors.textSecondary,
    marginBottom: Spacing.xl, fontWeight: '500',
  },

  // Fields — matches web: border border-gray-300 rounded focus:ring-2 focus:ring-black
  field: { marginBottom: Spacing.lg },
  label: {
    fontSize: Typography.sm, fontWeight: '600', color: Colors.text,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1, borderColor: Colors.borderDark,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.lg, paddingVertical: 14,
    fontSize: Typography.base, color: Colors.text,
    backgroundColor: Colors.surfaceAlt,
  },
  passwordRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  eyeBtn: { padding: Spacing.sm },
  eyeIcon: { fontSize: 20 },

  // Button — matches web: bg-black text-white font-semibold rounded
  btn: {
    backgroundColor: '#000', borderRadius: Radius.md,
    paddingVertical: 16, alignItems: 'center',
    marginTop: Spacing.md,
    ...Shadows.md,
  },
  btnDisabled: { opacity: 0.55 },
  btnText: {
    color: '#fff', fontSize: Typography.base,
    fontWeight: '700', letterSpacing: 0.3,
  },

  // Links — matches web: text-black font-semibold hover:underline
  linksSection: {
    alignItems: 'center', marginTop: Spacing.xl,
  },
  linkText: {
    fontSize: Typography.sm, color: Colors.text,
    fontWeight: '600',
  },

  // Footer
  footer: { alignItems: 'center', marginTop: Spacing['2xl'] },
  roleRow: {
    flexDirection: 'row', gap: Spacing.sm,
    marginBottom: Spacing.md, flexWrap: 'wrap', justifyContent: 'center',
  },
  roleTag: {
    paddingHorizontal: Spacing.md, paddingVertical: 5,
    backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: Radius.full,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
  },
  roleTagText: {
    fontSize: Typography.xs, color: '#d1d5db',
    fontWeight: '600',
  },
  version: {
    fontSize: Typography.xs, color: '#6b7280', fontWeight: '500',
  },
});
