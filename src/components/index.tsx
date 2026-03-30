import React from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { Colors, Typography, Spacing, Radius, Shadows } from '../theme';

// ─── Loading Screen ────────────────────────────────────────────────────────────
export function LoadingScreen({ message = 'Chargement...' }: { message?: string }) {
  return (
    <View style={shared.loadingContainer}>
      <View style={shared.loadingBox}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={shared.loadingText}>{message}</Text>
      </View>
    </View>
  );
}

// ─── Empty State ───────────────────────────────────────────────────────────────
export function EmptyState({ icon, title, subtitle }: { icon: string; title: string; subtitle?: string }) {
  return (
    <View style={shared.emptyContainer}>
      <View style={shared.emptyIconBox}>
        <Text style={shared.emptyIcon}>{icon}</Text>
      </View>
      <Text style={shared.emptyTitle}>{title}</Text>
      {subtitle && <Text style={shared.emptySubtitle}>{subtitle}</Text>}
    </View>
  );
}

// ─── Card ──────────────────────────────────────────────────────────────────────
export function Card({ children, style }: { children: React.ReactNode; style?: any }) {
  return <View style={[shared.card, style]}>{children}</View>;
}

// ─── Glass Card ───────────────────────────────────────────────────────────────
export function GlassCard({ children, style }: { children: React.ReactNode; style?: any }) {
  return <View style={[shared.glassCard, style]}>{children}</View>;
}

// ─── Avatar ───────────────────────────────────────────────────────────────────
export function Avatar({ initials, size = 40, color = Colors.primary }: { initials: string; size?: number; color?: string }) {
  return (
    <View style={[shared.avatar, { width: size, height: size, borderRadius: size / 2, backgroundColor: color }]}>
      <Text style={[shared.avatarText, { fontSize: size * 0.38 }]}>{initials}</Text>
    </View>
  );
}

// ─── Badge ────────────────────────────────────────────────────────────────────
// Matches web: inline-block text-xs bg-black text-white px-3 py-1 rounded font-bold
export function Badge({ label, color = '#fff', bg = Colors.primary }: { label: string; color?: string; bg?: string }) {
  return (
    <View style={[shared.badge, { backgroundColor: bg }]}>
      <Text style={[shared.badgeText, { color }]}>{label}</Text>
    </View>
  );
}

// ─── Light Badge (subtle) ────────────────────────────────────────────────────
export function LightBadge({ label, color = Colors.primary }: { label: string; color?: string }) {
  return (
    <View style={[shared.lightBadge, { backgroundColor: color + '15' }]}>
      <Text style={[shared.lightBadgeText, { color }]}>{label}</Text>
    </View>
  );
}

// ─── Section Header ───────────────────────────────────────────────────────────
export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={shared.sectionHeader}>
      <Text style={shared.sectionTitle}>{title}</Text>
      {action && (
        <TouchableOpacity onPress={onAction}>
          <Text style={shared.sectionAction}>{action}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// ─── Divider ──────────────────────────────────────────────────────────────────
export function Divider() {
  return <View style={shared.divider} />;
}

// ─── Stat Card ────────────────────────────────────────────────────────────────
export function StatCard({
  icon, value, title, accentColor = Colors.primary,
}: {
  icon: string; value: string | number; title: string; accentColor?: string;
}) {
  return (
    <View style={[shared.statCard, { borderLeftColor: accentColor }]}>
      <Text style={shared.statIcon}>{icon}</Text>
      <Text style={shared.statValue}>{value}</Text>
      <Text style={shared.statTitle}>{title}</Text>
    </View>
  );
}

// ─── Shared Styles ────────────────────────────────────────────────────────────
const shared = StyleSheet.create({
  loadingContainer: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    backgroundColor: Colors.background,
  },
  loadingBox: {
    alignItems: 'center',
    backgroundColor: Colors.surface,
    padding: Spacing['2xl'],
    borderRadius: Radius['2xl'],
    ...Shadows.lg,
  },
  loadingText: {
    marginTop: Spacing.md, color: Colors.textSecondary,
    fontSize: Typography.sm, fontWeight: '500',
  },

  emptyContainer: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    padding: Spacing['2xl'],
  },
  emptyIconBox: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  emptyIcon: { fontSize: 40 },
  emptyTitle: {
    fontSize: Typography.lg, fontWeight: '800', color: Colors.text,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: Typography.sm, color: Colors.textSecondary,
    textAlign: 'center', marginTop: Spacing.sm, lineHeight: 20,
  },

  // Card — matches web: bg-white rounded-2xl shadow-lg border border-gray-200
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius['2xl'],
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    ...Shadows.md,
  },

  // Glass Card — matches web: bg-white/80 backdrop-blur-md rounded-2xl shadow-2xl
  glassCard: {
    backgroundColor: Colors.glass,
    borderRadius: Radius['2xl'],
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
    overflow: 'hidden',
    ...Shadows.xl,
  },

  avatar: { alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#fff', fontWeight: '800' },

  // Badge — matches web: bg-black text-white px-3 py-1 rounded font-bold
  badge: {
    paddingHorizontal: Spacing.md, paddingVertical: 4,
    borderRadius: Radius.sm,
  },
  badgeText: { fontSize: Typography.xs, fontWeight: '700' },

  // Light Badge — subtle colored bg
  lightBadge: {
    paddingHorizontal: Spacing.sm, paddingVertical: 3,
    borderRadius: Radius.sm,
  },
  lightBadgeText: { fontSize: Typography.xs, fontWeight: '600' },

  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: Typography.base, fontWeight: '800', color: Colors.text,
    letterSpacing: 0.2,
  },
  sectionAction: {
    fontSize: Typography.sm, color: Colors.primary, fontWeight: '700',
  },

  // Divider — matches web: border-b border-gray-200
  divider: {
    height: 1, backgroundColor: Colors.border,
    marginHorizontal: Spacing.lg,
  },

  // Stat Card — matches web card with left accent border
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
    borderLeftWidth: 4,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.sm,
  },
  statIcon: { fontSize: 24, marginBottom: Spacing.sm },
  statValue: {
    fontSize: Typography['2xl'], fontWeight: '900', color: Colors.text,
  },
  statTitle: {
    fontSize: Typography.xs, color: Colors.textSecondary,
    marginTop: 2, fontWeight: '600',
  },
});
