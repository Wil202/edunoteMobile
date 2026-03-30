import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet, TextInput,
  RefreshControl, TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { API } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Student, HydraCollection } from '../types';
import { Colors, Typography, Spacing, Radius, Shadows } from '../theme';
import { LoadingScreen, EmptyState, Avatar } from '../components';
import { formatDate, getInitials } from '../utils/format';

function StudentCard({ student }: { student: Student }) {
  const navigation = useNavigation<any>();
  const initials = getInitials(student.firstName, student.lastName);
  const color = '#1f2937';

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.7}
      onPress={() => navigation.navigate('StudentDetail', { studentId: student.id })}
    >
      <Avatar initials={initials} size={50} color={color} />
      <View style={styles.info}>
        <Text style={styles.name}>{student.firstName} {student.lastName}</Text>
        <Text style={styles.meta}>
          {student.schoolClass?.name || 'Classe non définie'}
          {student.gender ? ` · ${student.gender === 'M' ? 'Masculin' : 'Féminin'}` : ''}
        </Text>
        {student.email && <Text style={styles.email} numberOfLines={1}>{student.email}</Text>}
      </View>
      <View style={styles.rightCol}>
        {student.birthDate && (
          <Text style={styles.birthDate}>{formatDate(student.birthDate, true)}</Text>
        )}
        <View style={[styles.statusBadge, { backgroundColor: student.isActive ? '#10b981' : '#ef4444' }]}>
          <Text style={styles.statusText}>
            {student.isActive ? 'Actif' : 'Inactif'}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function StudentsScreen() {
  const navigation = useNavigation<any>();
  const [students, setStudents] = useState<Student[]>([]);
  const [filtered, setFiltered] = useState<Student[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);

  const load = useCallback(async (p = 1, reset = true) => {
    try {
      const res = await API.get<HydraCollection<Student>>(
        `/api/students?order%5BlastName%5D=asc&page=${p}&itemsPerPage=20`
      );
      const members = res['hydra:member'] ?? [];
      setTotal(res['hydra:totalItems']);
      if (reset) {
        setStudents(members);
        setFiltered(members);
      } else {
        setStudents(prev => [...prev, ...members]);
        setFiltered(prev => [...prev, ...members]);
      }
    } catch {}
    setIsLoading(false);
    setRefreshing(false);
    setLoadingMore(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (!search.trim()) { setFiltered(students); return; }
    const q = search.toLowerCase();
    setFiltered(students.filter(s =>
      `${s.firstName} ${s.lastName}`.toLowerCase().includes(q) ||
      s.email?.toLowerCase().includes(q) ||
      s.schoolClass?.name?.toLowerCase().includes(q)
    ));
  }, [search, students]);

  const onRefresh = () => { setRefreshing(true); setPage(1); load(1); };
  const loadMore = () => {
    if (loadingMore || students.length >= total) return;
    const next = page + 1; setPage(next); setLoadingMore(true); load(next, false);
  };

  if (isLoading) return <LoadingScreen />;

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Rechercher un élève..."
          placeholderTextColor={Colors.textLight}
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Text style={styles.clearBtn}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.countRow}>
        <Text style={styles.countText}>
          {search ? `${filtered.length} résultat(s)` : `${total} élève${total > 1 ? 's' : ''}`}
        </Text>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => String(item.id)}
        renderItem={({ item }) => <StudentCard student={item} />}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        onEndReached={loadMore}
        onEndReachedThreshold={0.3}
        ListEmptyComponent={
          <EmptyState icon="👥" title="Aucun élève" subtitle="La liste des élèves apparaîtra ici." />
        }
        ListFooterComponent={loadingMore ? (
          <View style={styles.loadMore}><Text style={styles.loadMoreText}>Chargement...</Text></View>
        ) : null}
      />

      {/* FAB — only for Admin */}
      {useAuth().isAdmin() && (
        <TouchableOpacity
          style={styles.fab}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('AddStudent' as never)}
        >
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.sm,
    backgroundColor: Colors.surface, margin: Spacing.lg,
    borderRadius: Radius.xl, paddingHorizontal: Spacing.lg,
    borderWidth: 1.5, borderColor: Colors.border,
    ...Shadows.sm,
  },
  searchIcon: { fontSize: 15 },
  searchInput: { flex: 1, fontSize: Typography.sm, color: Colors.text, paddingVertical: 13 },
  clearBtn: { fontSize: 14, color: Colors.textSecondary, padding: 4 },
  countRow: { paddingHorizontal: Spacing.lg, marginBottom: Spacing.sm },
  countText: { fontSize: Typography.xs, color: Colors.textSecondary, fontWeight: '600' },
  list: { paddingHorizontal: Spacing.lg, paddingBottom: 40 },

  card: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.surface, borderRadius: Radius.xl,
    padding: Spacing.lg, marginBottom: Spacing.sm,
    borderWidth: 1, borderColor: Colors.border,
    borderTopWidth: 4, borderTopColor: '#1f2937',
    ...Shadows.sm,
  },
  info: { flex: 1, marginLeft: Spacing.md },
  name: { fontSize: Typography.sm, fontWeight: '800', color: Colors.text },
  meta: { fontSize: Typography.xs, color: Colors.textSecondary, marginTop: 3 },
  email: { fontSize: Typography.xs, color: Colors.textLight, marginTop: 2 },
  rightCol: { alignItems: 'flex-end', gap: 4 },
  birthDate: { fontSize: Typography.xs, color: Colors.textLight },
  statusBadge: { paddingHorizontal: Spacing.sm, paddingVertical: 4, borderRadius: Radius.sm },
  statusText: { fontSize: Typography.xs, fontWeight: '700', color: '#fff' },

  loadMore: { padding: Spacing.lg, alignItems: 'center' },
  loadMoreText: { fontSize: Typography.sm, color: Colors.textSecondary },

  fab: {
    position: 'absolute', bottom: 20, right: 20,
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: '#000', alignItems: 'center', justifyContent: 'center',
    ...Shadows.lg,
  },
  fabText: { color: '#fff', fontSize: 28, fontWeight: '600', marginTop: -2 },
});
