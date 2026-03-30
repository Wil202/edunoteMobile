import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, RefreshControl, TouchableOpacity,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { API } from '../api/client';
import { Grade, Student, Notification, HydraCollection } from '../types';
import { Colors, Typography, Spacing, Radius, Shadows } from '../theme';
import { LoadingScreen, Card, StatCard, Divider } from '../components';
import { formatDate, getGradeColor, getInitials, getNotifIcon } from '../utils/format';

function GradeRow({ grade }: { grade: Grade }) {
  const value = Number(grade.value);
  const subject = typeof grade.subject === 'object' ? grade.subject.name : '—';
  const student = typeof grade.student === 'object'
    ? `${grade.student.firstName} ${grade.student.lastName}` : '—';

  return (
    <View style={styles.gradeRow}>
      <View style={styles.gradeBadge}>
        <Text style={styles.gradeVal}>{value.toFixed(2)}</Text>
      </View>
      <View style={styles.gradeInfo}>
        <Text style={styles.gradeStudent} numberOfLines={1}>{student}</Text>
        <Text style={styles.gradeSubject} numberOfLines={1}>{subject} · {grade.examType}</Text>
      </View>
      <Text style={styles.gradeDate}>{formatDate(grade.examDate, true)}</Text>
    </View>
  );
}

function NotifRow({ notif }: { notif: Notification }) {
  return (
    <View style={styles.notifRow}>
      <View style={[styles.notifDot, { backgroundColor: notif.isRead ? Colors.border : '#000' }]} />
      <View style={styles.notifContent}>
        <View style={styles.notifHeader}>
          <Text style={styles.notifIcon}>{getNotifIcon(notif.type)}</Text>
          <Text style={styles.notifTitle} numberOfLines={1}>{notif.title}</Text>
        </View>
        <Text style={styles.notifMsg} numberOfLines={2}>{notif.message}</Text>
      </View>
    </View>
  );
}

export default function DashboardScreen() {
  const { user, isAdmin, isTeacher, isStudent } = useAuth();
  const [stats, setStats] = useState({ totalStudents: 0, totalGrades: 0, unread: 0 });
  const [recentGrades, setRecentGrades] = useState<Grade[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [gradesRes, studentsRes, notifRes] = await Promise.allSettled([
        API.get<HydraCollection<Grade>>('/api/grades?order%5BcreatedAt%5D=desc&itemsPerPage=5'),
        API.get<HydraCollection<Student>>('/api/students?itemsPerPage=1'),
        API.get<HydraCollection<Notification>>('/api/notifications?itemsPerPage=4&order%5BcreatedAt%5D=desc'),
      ]);

      if (gradesRes.status === 'fulfilled') {
        setRecentGrades(gradesRes.value['hydra:member'] ?? []);
        setStats(s => ({ ...s, totalGrades: gradesRes.value['hydra:totalItems'] }));
      }
      if (studentsRes.status === 'fulfilled') {
        setStats(s => ({ ...s, totalStudents: studentsRes.value['hydra:totalItems'] }));
      }
      if (notifRes.status === 'fulfilled') {
        const members = notifRes.value['hydra:member'] ?? [];
        setNotifications(members);
        setStats(s => ({ ...s, unread: members.filter((n: Notification) => !n.isRead).length }));
      }
    } catch {}
    setIsLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const onRefresh = () => { setRefreshing(true); load(); };

  const firstName = user?.firstName || user?.email?.split('@')[0] || 'Utilisateur';
  const roleLabel = isAdmin() ? 'Administrateur' : isTeacher() ? 'Professeur' : isStudent() ? 'Élève' : 'Utilisateur';
  const roleEmoji = isAdmin() ? '🛡️' : isTeacher() ? '👨‍🏫' : isStudent() ? '🎓' : '👤';

  if (isLoading) return <LoadingScreen />;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
    >
      {/* Welcome Banner — matches web sidebar header style */}
      <View style={styles.welcomeCard}>
        <View style={styles.welcomeAvatar}>
          <Text style={styles.welcomeAvatarText}>
            {getInitials(user?.firstName, user?.lastName) || firstName[0]?.toUpperCase()}
          </Text>
        </View>
        <View style={styles.welcomeInfo}>
          <Text style={styles.welcomeGreeting}>Bonjour, {firstName} 👋</Text>
          <View style={styles.rolePill}>
            <Text style={styles.roleEmoji}>{roleEmoji}</Text>
            <Text style={styles.roleLabel}>{roleLabel}</Text>
          </View>
        </View>
      </View>

      {/* Stats — enhanced with borders */}
      <Text style={styles.sectionTitle}>Vue d'ensemble</Text>
      <View style={styles.statsGrid}>
        {(isAdmin() || isTeacher()) && (
          <StatCard icon="👥" value={stats.totalStudents} title="Élèves" accentColor="#000" />
        )}
        <StatCard icon="📊" value={stats.totalGrades} title="Notes" accentColor="#000" />
        <StatCard
          icon="🔔"
          value={stats.unread > 0 ? `${stats.unread} non lu` : '0'}
          title="Notifications"
          accentColor="#000"
        />
        {isStudent() && (
          <StatCard icon="📅" value="—" title="Absences" accentColor="#000" />
        )}
      </View>

      {/* Recent Grades */}
      {recentGrades.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notes récentes</Text>
          <Card>
            {recentGrades.map((g, i) => (
              <View key={g.id}>
                <GradeRow grade={g} />
                {i < recentGrades.length - 1 && <Divider />}
              </View>
            ))}
          </Card>
        </View>
      )}

      {/* Notifications */}
      {notifications.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notifications récentes</Text>
          <Card>
            {notifications.map((n, i) => (
              <View key={n.id}>
                <NotifRow notif={n} />
                {i < notifications.length - 1 && <Divider />}
              </View>
            ))}
          </Card>
        </View>
      )}

      {recentGrades.length === 0 && notifications.length === 0 && (
        <View style={styles.emptyHint}>
          <Text style={styles.emptyHintIcon}>📋</Text>
          <Text style={styles.emptyHintText}>Aucune donnée récente</Text>
          <Text style={styles.emptyHintSub}>Tirez vers le bas pour actualiser</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.lg, paddingBottom: 40 },

  // Welcome — matches web's sidebar header: bg-black, white text, rounded
  welcomeCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#000', borderRadius: Radius['2xl'],
    padding: Spacing.xl, marginBottom: Spacing.xl,
    borderWidth: 2, borderColor: '#1f2937',
    ...Shadows.lg,
  },
  welcomeAvatar: {
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center',
    marginRight: Spacing.lg,
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.2)',
  },
  welcomeAvatarText: { color: '#fff', fontSize: Typography.xl, fontWeight: '800' },
  welcomeInfo: { flex: 1 },
  welcomeGreeting: { fontSize: Typography.lg, fontWeight: '800', color: '#fff', marginBottom: 6 },
  rolePill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.12)', paddingHorizontal: Spacing.md, paddingVertical: 4,
    borderRadius: Radius.full,
  },
  roleEmoji: { fontSize: 13 },
  roleLabel: { fontSize: Typography.xs, color: 'rgba(255,255,255,0.85)', fontWeight: '700' },

  sectionTitle: {
    fontSize: Typography.base, fontWeight: '800', color: Colors.text,
    marginBottom: Spacing.md, marginTop: 2, letterSpacing: 0.2,
  },
  statsGrid: {
    flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  section: { marginBottom: Spacing.xl },

  gradeRow: { flexDirection: 'row', alignItems: 'center', padding: Spacing.lg },
  gradeBadge: {
    width: 48, height: 48, borderRadius: Radius.full,
    backgroundColor: '#000',
    alignItems: 'center', justifyContent: 'center', marginRight: Spacing.md,
  },
  gradeVal: { fontSize: Typography.base, fontWeight: '800', color: '#fff' },
  gradeInfo: { flex: 1 },
  gradeStudent: { fontSize: Typography.sm, fontWeight: '700', color: Colors.text },
  gradeSubject: { fontSize: Typography.xs, color: Colors.textSecondary, marginTop: 3 },
  gradeDate: { fontSize: Typography.xs, color: Colors.textLight, fontWeight: '500' },

  notifRow: { flexDirection: 'row', alignItems: 'flex-start', padding: Spacing.lg },
  notifDot: {
    width: 8, height: 8, borderRadius: 4,
    marginRight: Spacing.md, marginTop: 5, flexShrink: 0,
  },
  notifContent: { flex: 1 },
  notifHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 3 },
  notifIcon: { fontSize: 15 },
  notifTitle: { fontSize: Typography.sm, fontWeight: '700', color: Colors.text, flex: 1 },
  notifMsg: { fontSize: Typography.xs, color: Colors.textSecondary, lineHeight: 17 },

  emptyHint: { alignItems: 'center', paddingVertical: 40 },
  emptyHintIcon: { fontSize: 42, marginBottom: Spacing.md },
  emptyHintText: { fontSize: Typography.base, fontWeight: '700', color: Colors.textSecondary },
  emptyHintSub: { fontSize: Typography.sm, color: Colors.textLight, marginTop: 4 },
});
