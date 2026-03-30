import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet, RefreshControl, TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { API } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Attendance, HydraCollection } from '../types';
import { Colors, Typography, Spacing, Radius, Shadows } from '../theme';
import { LoadingScreen, EmptyState } from '../components';
import { formatDate, getStatusLabel, getStatusColor, getInitials } from '../utils/format';

type FilterStatus = 'all' | 'present' | 'absent' | 'late' | 'excused';

function AttendanceCard({ item }: { item: Attendance }) {
  const color = getStatusColor(item.status);
  const label = getStatusLabel(item.status);
  const student = typeof item.student === 'object' ? item.student : null;
  const initials = student ? getInitials(student.firstName, student.lastName) : '?';

  return (
    <View style={styles.card}>
      <View style={[styles.statusStripe, { backgroundColor: color }]} />
      <View style={[styles.avatar, { backgroundColor: '#1f2937' }]}>
        <Text style={[styles.avatarText, { color: '#fff' }]}>{initials}</Text>
      </View>
      <View style={styles.info}>
        <Text style={styles.studentName}>
          {student ? `${student.firstName} ${student.lastName}` : '—'}
        </Text>
        <Text style={styles.date}>{formatDate(item.date)}</Text>
        {item.reason ? (
          <Text style={styles.reason} numberOfLines={1}>📝 {item.reason}</Text>
        ) : null}
      </View>
      <View style={[styles.statusBadge, { backgroundColor: color }]}>
        <Text style={[styles.statusText, { color: '#fff' }]}>{label}</Text>
      </View>
    </View>
  );
}

const FILTERS: { key: FilterStatus; label: string; icon: string }[] = [
  { key: 'all', label: 'Tout', icon: '📋' },
  { key: 'absent', label: 'Absences', icon: '❌' },
  { key: 'late', label: 'Retards', icon: '⏰' },
  { key: 'present', label: 'Présents', icon: '✅' },
  { key: 'excused', label: 'Excusés', icon: '📄' },
];

export default function AttendanceScreen() {
  const navigation = useNavigation<any>();
  const [records, setRecords] = useState<Attendance[]>([]);
  const [filtered, setFiltered] = useState<Attendance[]>([]);
  const [activeFilter, setActiveFilter] = useState<FilterStatus>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [total, setTotal] = useState(0);

  const load = useCallback(async () => {
    try {
      const res = await API.get<HydraCollection<Attendance>>(
        '/api/attendances?order%5Bdate%5D=desc&itemsPerPage=50'
      );
      const members = res['hydra:member'] ?? [];
      setRecords(members);
      setTotal(res['hydra:totalItems']);
      applyFilter(members, activeFilter);
    } catch {}
    setIsLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  function applyFilter(data: Attendance[], filter: FilterStatus) {
    setFiltered(filter === 'all' ? data : data.filter(r => r.status === filter));
  }

  function onFilterChange(f: FilterStatus) {
    setActiveFilter(f);
    applyFilter(records, f);
  }

  const onRefresh = () => { setRefreshing(true); load(); };

  const stats = {
    present: records.filter(r => r.status === 'present').length,
    absent: records.filter(r => r.status === 'absent').length,
    late: records.filter(r => r.status === 'late').length,
    excused: records.filter(r => r.status === 'excused').length,
  };

  if (isLoading) return <LoadingScreen />;

  return (
    <View style={styles.container}>
      {/* Stats row */}
      <View style={styles.statsRow}>
        <View style={[styles.statItem, { borderColor: '#10b981' }]}>
          <Text style={[styles.statNum, { color: '#10b981' }]}>{stats.present}</Text>
          <Text style={styles.statLbl}>Présents</Text>
        </View>
        <View style={[styles.statItem, { borderColor: '#ef4444' }]}>
          <Text style={[styles.statNum, { color: '#ef4444' }]}>{stats.absent}</Text>
          <Text style={styles.statLbl}>Absents</Text>
        </View>
        <View style={[styles.statItem, { borderColor: '#f59e0b' }]}>
          <Text style={[styles.statNum, { color: '#f59e0b' }]}>{stats.late}</Text>
          <Text style={styles.statLbl}>Retards</Text>
        </View>
        <View style={[styles.statItem, { borderColor: '#6b7280' }]}>
          <Text style={[styles.statNum, { color: '#6b7280' }]}>{stats.excused}</Text>
          <Text style={styles.statLbl}>Excusés</Text>
        </View>
      </View>

      {/* Filters */}
      <View style={styles.filterRow}>
        {FILTERS.map(f => (
          <TouchableOpacity
            key={f.key}
            style={[styles.filterBtn, activeFilter === f.key && styles.filterBtnActive]}
            onPress={() => onFilterChange(f.key)}
          >
            <Text style={[styles.filterText, activeFilter === f.key && styles.filterTextActive]}>
              {f.icon} {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.resultCount}>{filtered.length} enregistrement{filtered.length > 1 ? 's' : ''}</Text>

      <FlatList
        data={filtered}
        keyExtractor={item => String(item.id)}
        renderItem={({ item }) => <AttendanceCard item={item} />}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        ListEmptyComponent={
          <EmptyState icon="📅" title="Aucun enregistrement" subtitle="Les présences apparaîtront ici." />
        }
      />

      {/* FAB — only for Teacher/Admin */}
      {(useAuth().isTeacher() || useAuth().isAdmin()) && (
        <TouchableOpacity
          style={styles.fab}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('AddAttendance' as never)}
        >
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },

  statsRow: {
    flexDirection: 'row', gap: Spacing.sm,
    padding: Spacing.lg, paddingBottom: Spacing.md,
  },
  statItem: {
    flex: 1, borderRadius: Radius.lg, borderWidth: 2,
    padding: Spacing.sm, alignItems: 'center',
    backgroundColor: Colors.surface,
    ...Shadows.sm,
  },
  statNum: { fontSize: Typography.lg, fontWeight: '900' },
  statLbl: { fontSize: Typography.xs, color: Colors.textSecondary, marginTop: 2, fontWeight: '500' },

  filterRow: {
    flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs,
    paddingHorizontal: Spacing.lg, paddingBottom: Spacing.sm,
  },
  filterBtn: {
    paddingHorizontal: Spacing.md, paddingVertical: 7,
    borderRadius: Radius.full, backgroundColor: Colors.surface,
    borderWidth: 1.5, borderColor: Colors.border,
  },
  filterBtnActive: { backgroundColor: '#000', borderColor: '#000' },
  filterText: { fontSize: Typography.xs, color: Colors.textSecondary, fontWeight: '600' },
  filterTextActive: { color: '#fff', fontWeight: '700' },

  resultCount: { fontSize: Typography.xs, color: Colors.textSecondary, paddingHorizontal: Spacing.lg, marginBottom: Spacing.sm, fontWeight: '600' },
  list: { paddingHorizontal: Spacing.lg, paddingBottom: 40 },

  card: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.surface, borderRadius: Radius.xl,
    marginBottom: Spacing.sm, overflow: 'hidden',
    borderWidth: 1, borderColor: Colors.border,
    ...Shadows.sm,
  },
  statusStripe: { width: 4, alignSelf: 'stretch' },
  avatar: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', margin: Spacing.md },
  avatarText: { fontSize: Typography.sm, fontWeight: '800' },
  info: { flex: 1, paddingVertical: Spacing.md },
  studentName: { fontSize: Typography.sm, fontWeight: '700', color: Colors.text },
  date: { fontSize: Typography.xs, color: Colors.textSecondary, marginTop: 3 },
  reason: { fontSize: Typography.xs, color: Colors.textLight, marginTop: 2 },
  statusBadge: { paddingHorizontal: Spacing.sm, paddingVertical: 4, borderRadius: Radius.sm, marginRight: Spacing.md },
  statusText: { fontSize: Typography.xs, fontWeight: '700' },

  fab: {
    position: 'absolute', bottom: 20, right: 20,
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: '#000', alignItems: 'center', justifyContent: 'center',
    ...Shadows.lg,
  },
  fabText: { color: '#fff', fontSize: 28, fontWeight: '600', marginTop: -2 },
});
