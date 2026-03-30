import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView, Switch } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { Colors, Typography, Spacing, Radius, Shadows } from '../theme';
import { Avatar } from '../components';
import { getInitials } from '../utils/format';
import { Config } from '../config';

function MenuItem({
  icon, label, value, onPress, danger = false,
}: {
  icon: string; label: string; value?: string; onPress?: () => void; danger?: boolean;
}) {
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.menuLeft}>
        <Text style={styles.menuIcon}>{icon}</Text>
        <Text style={[styles.menuLabel, danger && styles.dangerText]}>{label}</Text>
      </View>
      <View style={styles.menuRight}>
        {value && <Text style={styles.menuValue} numberOfLines={1}>{value}</Text>}
        <Text style={styles.menuArrow}>›</Text>
      </View>
    </TouchableOpacity>
  );
}

function MenuSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.menuCard}>{children}</View>
    </View>
  );
}

export default function ProfileScreen() {
  const { user, logout, isAdmin, isTeacher, isStudent, isParent } = useAuth();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const initials = getInitials(user?.firstName, user?.lastName);
  const displayName = (user?.firstName && user?.lastName)
    ? `${user.firstName} ${user.lastName}`
    : user?.email?.split('@')[0] || 'Utilisateur';

  const roleLabel = isAdmin() ? 'Administrateur'
    : isTeacher() ? 'Professeur'
    : isStudent() ? 'Élève'
    : isParent() ? 'Parent'
    : 'Utilisateur';

  const roleEmoji = isAdmin() ? '🛡️' : isTeacher() ? '👨‍🏫' : isStudent() ? '🎓' : isParent() ? '👪' : '👤';
  const roleColors = {
    admin: '#8b5cf6',
    teacher: '#3b82f6',
    student: '#10b981',
    parent: '#f59e0b',
    user: '#6b7280',
  };
  const roleColor = isAdmin() ? roleColors.admin
    : isTeacher() ? roleColors.teacher
    : isStudent() ? roleColors.student
    : isParent() ? roleColors.parent
    : roleColors.user;

  async function handleLogout() {
    Alert.alert(
      'Déconnexion',
      'Êtes-vous sûr de vouloir vous déconnecter ?',
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Déconnexion', style: 'destructive', onPress: logout },
      ]
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Profile Card — enhanced with larger avatar and web-aligned styling */}
      <View style={styles.profileCard}>
        <Avatar initials={initials || '?'} size={80} color={roleColor} />
        <Text style={styles.name}>{displayName}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        {/* Role Badge — matches web: bg-black text-white px-3 py-1 rounded font-bold */}
        <View style={styles.roleBadge}>
          <Text style={styles.roleEmoji}>{roleEmoji}</Text>
          <Text style={styles.roleText}>{roleLabel}</Text>
        </View>
      </View>

      {/* Account info */}
      <MenuSection title="Compte">
        <MenuItem icon="✉️" label="Email" value={user?.email} />
        <View style={styles.divider} />
        <MenuItem icon="🎭" label="Rôle" value={roleLabel} />
        <View style={styles.divider} />
        <MenuItem icon="🔑" label="Modifier le mot de passe" onPress={() => Alert.alert('Info', 'Fonctionnalité disponible sur le web.')} />
      </MenuSection>

      {/* Roles */}
      <MenuSection title="Permissions">
        {user?.roles?.map(role => (
          <View key={role} style={styles.roleRow}>
            <Text style={styles.roleItem}>✓</Text>
            <Text style={styles.roleItemText}>{role.replace('ROLE_', '')}</Text>
          </View>
        ))}
      </MenuSection>

      {/* Settings */}
      <MenuSection title="Préférences">
        <View style={styles.switchRow}>
          <Text style={styles.menuIcon}>🔔</Text>
          <Text style={[styles.menuLabel, { flex: 1 }]}>Notifications</Text>
          <Switch
            value={notificationsEnabled}
            onValueChange={setNotificationsEnabled}
            trackColor={{ false: Colors.border, true: '#000' }}
            thumbColor="#fff"
          />
        </View>
      </MenuSection>

      {/* App info */}
      <MenuSection title="À propos">
        <MenuItem icon="📱" label="Version de l'app" value={Config.APP_VERSION} />
        <View style={styles.divider} />
        <MenuItem icon="🏫" label="Système" value={Config.APP_NAME} />
        <View style={styles.divider} />
        <MenuItem icon="🌐" label="API" value={Config.API_BASE_URL.replace('http://', '')} />
      </MenuSection>

      {/* Logout — matches web: bg-red-500 hover:bg-red-600 text-white rounded-lg */}
      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.85}>
        <Text style={styles.logoutText}>🚪 Se déconnecter</Text>
      </TouchableOpacity>

      <Text style={styles.footer}>© 2026 EDUNOTE — Développé par Wilfried</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.lg, paddingBottom: 50 },

  profileCard: {
    backgroundColor: Colors.surface, borderRadius: Radius['2xl'],
    alignItems: 'center', padding: Spacing['2xl'],
    marginBottom: Spacing.xl,
    borderWidth: 1, borderColor: Colors.border,
    ...Shadows.md,
  },
  name: { fontSize: Typography.xl, fontWeight: '900', color: Colors.text, marginTop: Spacing.md },
  email: { fontSize: Typography.sm, color: Colors.textSecondary, marginTop: 4, fontWeight: '500' },
  // Role badge — matches web: bg-black text-white px-3 py-1 rounded font-bold
  roleBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: Spacing.md, paddingVertical: 6,
    borderRadius: Radius.sm, marginTop: Spacing.md,
    backgroundColor: '#000',
  },
  roleEmoji: { fontSize: 14 },
  roleText: { fontSize: Typography.sm, fontWeight: '700', color: '#fff' },

  section: { marginBottom: Spacing.lg },
  sectionTitle: {
    fontSize: Typography.xs, fontWeight: '800', color: Colors.textSecondary,
    textTransform: 'uppercase', letterSpacing: 1, marginBottom: Spacing.sm, paddingHorizontal: 4,
  },
  menuCard: {
    backgroundColor: Colors.surface, borderRadius: Radius.xl,
    overflow: 'hidden',
    borderWidth: 1, borderColor: Colors.border,
    ...Shadows.sm,
  },
  menuItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: Spacing.lg },
  menuLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, flex: 1 },
  menuIcon: { fontSize: 18 },
  menuLabel: { fontSize: Typography.sm, color: Colors.text, fontWeight: '600' },
  menuRight: { flexDirection: 'row', alignItems: 'center', gap: 4, maxWidth: '50%' },
  menuValue: { fontSize: Typography.sm, color: Colors.textSecondary, flexShrink: 1 },
  menuArrow: { fontSize: Typography.lg, color: Colors.textLight },
  dangerText: { color: Colors.error },
  divider: { height: 1, backgroundColor: Colors.border, marginHorizontal: Spacing.lg },

  roleRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, padding: Spacing.md, paddingHorizontal: Spacing.lg },
  roleItem: { fontSize: Typography.sm, color: Colors.success, fontWeight: '700' },
  roleItemText: { fontSize: Typography.sm, color: Colors.text, fontWeight: '600' },

  switchRow: { flexDirection: 'row', alignItems: 'center', padding: Spacing.lg, gap: Spacing.md },

  // Logout — matches web: bg-red-500 text-white rounded-lg shadow-lg
  logoutBtn: {
    backgroundColor: '#ef4444', borderRadius: Radius.xl,
    paddingVertical: Spacing.lg, alignItems: 'center',
    marginBottom: Spacing.lg,
    ...Shadows.md,
  },
  logoutText: { fontSize: Typography.base, color: '#fff', fontWeight: '800' },

  footer: {
    textAlign: 'center', fontSize: Typography.xs, color: Colors.textLight, fontWeight: '500',
  },
});
