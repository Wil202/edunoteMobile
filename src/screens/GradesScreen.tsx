import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet, TextInput,
  RefreshControl, TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { API } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Grade, HydraCollection } from '../types';
import { Colors, Typography, Spacing, Radius, Shadows } from '../theme';
import { LoadingScreen, EmptyState } from '../components';
import { formatDate, getGradeColor, getAppreciation } from '../utils/format';

function GradeCard({ grade }: { grade: Grade }) {
  const navigation = useNavigation<any>();
  const value = Number(grade.value);
  const color = getGradeColor(value);
  const subject = typeof grade.subject === 'object' ? grade.subject : null;
  const student = typeof grade.student === 'object' ? grade.student : null;
  const appreciation = getAppreciation(value);

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.7}
      onPress={() => navigation.navigate('GradeDetail', { grade })}
    >
      <View style={styles.cardHeader}>
        <View style={styles.subjectTag}>
          <View style={styles.subjectBadge}>
            <Text style={styles.subjectName}>{subject?.name || '—'}</Text>
          </View>
          {subject?.coefficient && (
            <Text style={styles.coeff}>×{subject.coefficient}</Text>
          )}
        </View>
        <View style={styles.gradePill}>
          <Text style={[styles.gradeNumber, { color }]}>{value.toFixed(2)}</Text>
          <Text style={styles.gradeMax}>/20</Text>
        </View>
      </View>

      <Text style={styles.studentName}>
        {student ? `${student.firstName} ${student.lastName}` : '—'}
      </Text>

      <View style={styles.cardFooter}>
        <View style={styles.appreciationBadge}>
          <Text style={styles.appreciationText}>{appreciation}</Text>
        </View>
        <View style={styles.footerRight}>
          <Text style={styles.examType}>{grade.examType}</Text>
          <Text style={styles.examDate}>{formatDate(grade.examDate, true)}</Text>
        </View>
      </View>

      {grade.comment ? (
        <Text style={styles.comment} numberOfLines={2}>💬 {grade.comment}</Text>
      ) : null}
    </TouchableOpacity>
  );
}

export default function GradesScreen() {
  const navigation = useNavigation<any>();
  const [grades, setGrades] = useState<Grade[]>([]);
  const [filtered, setFiltered] = useState<Grade[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const PER_PAGE = 20;

  const load = useCallback(async (p = 1, reset = true) => {
    try {
      const res = await API.get<HydraCollection<Grade>>(
        `/api/grades?order%5BcreatedAt%5D=desc&page=${p}&itemsPerPage=${PER_PAGE}`
      );
      const members = res['hydra:member'] ?? [];
      setTotal(res['hydra:totalItems']);
      if (reset) {
        setGrades(members);
        setFiltered(members);
      } else {
        setGrades(prev => [...prev, ...members]);
        setFiltered(prev => [...prev, ...members]);
      }
    } catch {}
    setIsLoading(false);
    setRefreshing(false);
    setLoadingMore(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (!search.trim()) {
      setFiltered(grades);
      return;
    }
    const q = search.toLowerCase();
    setFiltered(
      grades.filter(g => {
        const s = typeof g.student === 'object' ? `${g.student.firstName} ${g.student.lastName}`.toLowerCase() : '';
        const sub = typeof g.subject === 'object' ? g.subject.name.toLowerCase() : '';
        return s.includes(q) || sub.includes(q);
      })
    );
  }, [search, grades]);

  const onRefresh = () => { setRefreshing(true); setPage(1); load(1, true); };

  const loadMore = () => {
    if (loadingMore || grades.length >= total) return;
    const next = page + 1;
    setPage(next);
    setLoadingMore(true);
    load(next, false);
  };

  if (isLoading) return <LoadingScreen />;

  return (
    <View style={styles.container}>
      {/* Search */}
      <View style={styles.searchBar}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Rechercher par élève ou matière..."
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

      {/* Count */}
      <View style={styles.countRow}>
        <Text style={styles.countText}>
          {search ? `${filtered.length} résultat${filtered.length > 1 ? 's' : ''}` : `${total} note${total > 1 ? 's' : ''} au total`}
        </Text>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => String(item.id)}
        renderItem={({ item }) => <GradeCard grade={item} />}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        onEndReached={loadMore}
        onEndReachedThreshold={0.3}
        ListEmptyComponent={
          <EmptyState icon="📊" title="Aucune note" subtitle="Les notes apparaîtront ici une fois ajoutées." />
        }
        ListFooterComponent={
          loadingMore ? (
            <View style={styles.loadMore}>
              <Text style={styles.loadMoreText}>Chargement...</Text>
            </View>
          ) : null
        }
      />

      {/* FAB — only for Teacher/Admin */}
      {(useAuth().isTeacher() || useAuth().isAdmin()) && (
        <TouchableOpacity
          style={styles.fab}
          activeOpacity={0.85}
          onPress={() => navigation.navigate('AddGrade' as never)}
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
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl, padding: Spacing.lg,
    marginBottom: Spacing.sm,
    borderWidth: 1, borderColor: Colors.border,
    ...Shadows.sm,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  subjectTag: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 },
  subjectBadge: { backgroundColor: '#000', paddingHorizontal: 10, paddingVertical: 4, borderRadius: Radius.full },
  subjectName: { fontSize: Typography.xs, fontWeight: '700', color: '#fff' },
  coeff: { fontSize: Typography.xs, color: Colors.textSecondary, fontWeight: '500' },
  gradePill: { flexDirection: 'row', alignItems: 'baseline', paddingHorizontal: 12, paddingVertical: 5, borderRadius: Radius.md, backgroundColor: '#f3f4f6' },
  gradeNumber: { fontSize: Typography.lg, fontWeight: '900' },
  gradeMax: { fontSize: Typography.xs, color: Colors.textSecondary, marginLeft: 2 },

  studentName: { fontSize: Typography.base, fontWeight: '500', color: Colors.textSecondary, marginBottom: Spacing.sm },

  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  appreciationBadge: { backgroundColor: '#000', paddingHorizontal: Spacing.sm, paddingVertical: 4, borderRadius: Radius.sm },
  appreciationText: { fontSize: Typography.xs, fontWeight: '700', color: '#fff' },
  footerRight: { alignItems: 'flex-end' },
  examType: { fontSize: Typography.xs, color: Colors.textSecondary, fontWeight: '600' },
  examDate: { fontSize: Typography.xs, color: Colors.textLight },

  comment: { fontSize: Typography.xs, color: Colors.textSecondary, marginTop: Spacing.sm, lineHeight: 17 },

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
