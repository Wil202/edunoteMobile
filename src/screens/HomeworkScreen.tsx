import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { API } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Homework, HydraCollection } from '../types';
import { Colors, Typography, Spacing, Radius, Shadows } from '../theme';
import { LoadingScreen, EmptyState } from '../components';
import { formatDateTime } from '../utils/format';

function isOverdue(deadline: string): boolean {
  return new Date(deadline) < new Date();
}

function getDaysLeft(deadline: string): string {
  const diff = new Date(deadline).getTime() - Date.now();
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
  if (days < 0) return 'Expiré';
  if (days === 0) return "Aujourd'hui";
  if (days === 1) return 'Demain';
  return `Dans ${days} jours`;
}

function HomeworkCard({ item }: { item: Homework }) {
  const navigation = useNavigation<any>();
  const overdue = isOverdue(item.deadline);
  const subject = typeof item.subject === 'object' ? item.subject : null;
  const daysLeft = getDaysLeft(item.deadline);

  return (
    <TouchableOpacity
      style={[styles.card, overdue && styles.cardOverdue]}
      activeOpacity={0.7}
      onPress={() => navigation.navigate('HomeworkDetail', { homework: item })}
    >
      <View style={styles.cardHeader}>
        <View style={styles.subjectBadge}>
          <Text style={styles.subjectText}>{subject?.name || '—'}</Text>
        </View>
        <View style={[styles.deadlineBadge, overdue && styles.deadlineBadgeOverdue]}>
          <Text style={[styles.deadlineText, overdue && styles.deadlineTextOverdue]}>
            {overdue ? '⚠️ ' : '📅 '}{daysLeft}
          </Text>
        </View>
      </View>

      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.classInfo}>
        Classe: {item.schoolClass?.name || '—'}
      </Text>
      <Text style={styles.description} numberOfLines={3}>{item.description}</Text>

      <View style={styles.footer}>
        <Text style={styles.deadlineDate}>🗓 {formatDateTime(item.deadline)}</Text>
      </View>
    </TouchableOpacity>
  );
}

type TabFilter = 'all' | 'active' | 'overdue';

export default function HomeworkScreen() {
  const navigation = useNavigation<any>();
  const [homeworks, setHomeworks] = useState<Homework[]>([]);
  const [filtered, setFiltered] = useState<Homework[]>([]);
  const [tab, setTab] = useState<TabFilter>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await API.get<HydraCollection<Homework>>(
        '/api/homeworks?order%5BcreatedAt%5D=desc&itemsPerPage=30'
      );
      const members = res['hydra:member'] ?? [];
      setHomeworks(members);
      applyTab(members, tab);
    } catch {}
    setIsLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  function applyTab(data: Homework[], t: TabFilter) {
    switch (t) {
      case 'active': setFiltered(data.filter(h => !isOverdue(h.deadline))); break;
      case 'overdue': setFiltered(data.filter(h => isOverdue(h.deadline))); break;
      default: setFiltered(data);
    }
  }

  function onTabChange(t: TabFilter) {
    setTab(t);
    applyTab(homeworks, t);
  }

  const onRefresh = () => { setRefreshing(true); load(); };

  const activeCount = homeworks.filter(h => !isOverdue(h.deadline)).length;
  const overdueCount = homeworks.filter(h => isOverdue(h.deadline)).length;

  if (isLoading) return <LoadingScreen />;

  const tabs: { key: TabFilter; label: string; count?: number }[] = [
    { key: 'all', label: 'Tous', count: homeworks.length },
    { key: 'active', label: 'En cours', count: activeCount },
    { key: 'overdue', label: 'Expirés', count: overdueCount },
  ];

  return (
    <View style={styles.container}>
      {/* Tabs */}
      <View style={styles.tabRow}>
        {tabs.map(t => (
          <TouchableOpacity
            key={t.key}
            style={[styles.tab, tab === t.key && styles.tabActive]}
            onPress={() => onTabChange(t.key)}
          >
            <Text style={[styles.tabText, tab === t.key && styles.tabTextActive]}>
              {t.label}
              {t.count !== undefined ? ` (${t.count})` : ''}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => String(item.id)}
        renderItem={({ item }) => <HomeworkCard item={item} />}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        ListEmptyComponent={
          <EmptyState
            icon="📚"
            title="Aucun devoir"
            subtitle={tab === 'active' ? 'Aucun devoir en cours.' : tab === 'overdue' ? 'Aucun devoir expiré.' : 'Les devoirs apparaîtront ici.'}
          />
        }
      />

      {/* FAB — only for Teacher/Admin */}
      {(useAuth().isTeacher() || useAuth().isAdmin()) && (
        <TouchableOpacity
          style={styles.fab}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('AddHomework' as never)}
        >
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },

  tabRow: {
    flexDirection: 'row', backgroundColor: Colors.surface,
    borderBottomWidth: 2, borderBottomColor: Colors.border,
  },
  tab: { flex: 1, paddingVertical: Spacing.md, alignItems: 'center' },
  tabActive: { borderBottomWidth: 3, borderBottomColor: '#000' },
  tabText: { fontSize: Typography.sm, color: Colors.textSecondary, fontWeight: '600' },
  tabTextActive: { color: '#000', fontWeight: '800' },

  list: { padding: Spacing.lg, paddingBottom: 40 },

  card: {
    backgroundColor: Colors.surface, borderRadius: Radius.xl,
    padding: Spacing.lg, marginBottom: Spacing.md,
    borderTopWidth: 6, borderTopColor: '#000',
    borderWidth: 1, borderColor: Colors.border,
    ...Shadows.sm,
  },
  cardOverdue: { borderTopColor: '#ef4444' },

  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md },
  subjectBadge: { backgroundColor: '#000', paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.full },
  subjectText: { fontSize: Typography.xs, fontWeight: '700', color: '#fff' },
  deadlineBadge: { backgroundColor: '#f3f4f6', paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.full },
  deadlineBadgeOverdue: { backgroundColor: '#fef2f2' },
  deadlineText: { fontSize: Typography.xs, fontWeight: '700', color: '#111827' },
  deadlineTextOverdue: { color: '#ef4444' },

  title: { fontSize: Typography.base, fontWeight: '800', color: Colors.text, marginBottom: 4 },
  classInfo: { fontSize: Typography.xs, color: Colors.textSecondary, marginBottom: Spacing.sm, fontWeight: '500' },
  description: { fontSize: Typography.sm, color: Colors.textSecondary, lineHeight: 20 },

  footer: { marginTop: Spacing.sm, paddingTop: Spacing.sm, borderTopWidth: 1, borderTopColor: Colors.border },
  deadlineDate: { fontSize: Typography.xs, color: Colors.textLight, fontWeight: '500' },

  fab: {
    position: 'absolute', bottom: 20, right: 20,
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: '#000', alignItems: 'center', justifyContent: 'center',
    ...Shadows.lg,
  },
  fabText: { color: '#fff', fontSize: 28, fontWeight: '600', marginTop: -2 },
});
