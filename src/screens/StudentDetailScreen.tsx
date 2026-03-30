import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, RefreshControl, TouchableOpacity,
} from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { API } from '../api/client';
import { Student, Grade, Attendance, HydraCollection } from '../types';
import { Colors, Typography, Spacing, Radius, Shadows } from '../theme';
import { LoadingScreen, Avatar, Card, Divider, Badge } from '../components';
import { formatDate, getInitials, getGradeColor, getStatusLabel, getStatusColor } from '../utils/format';

export default function StudentDetailScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation();
  const { studentId } = route.params as { studentId: number };

  const [student, setStudent] = useState<Student | null>(null);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [attendances, setAttendances] = useState<Attendance[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'info' | 'grades' | 'attendance'>('info');

  const load = useCallback(async () => {
    try {
      const [studentRes, gradesRes, attendancesRes] = await Promise.allSettled([
        API.get<Student>(`/api/students/${studentId}`),
        API.get<HydraCollection<Grade>>(`/api/grades?student=${studentId}&order%5BcreatedAt%5D=desc&itemsPerPage=50`),
        API.get<HydraCollection<Attendance>>(`/api/attendances?student=${studentId}&order%5Bdate%5D=desc&itemsPerPage=50`),
      ]);
      if (studentRes.status === 'fulfilled') setStudent(studentRes.value);
      if (gradesRes.status === 'fulfilled') setGrades(gradesRes.value['hydra:member'] ?? []);
      if (attendancesRes.status === 'fulfilled') setAttendances(attendancesRes.value['hydra:member'] ?? []);
    } catch {}
    setIsLoading(false);
    setRefreshing(false);
  }, [studentId]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (student) {
      navigation.setOptions({ title: `${student.firstName} ${student.lastName}` });
    }
  }, [student, navigation]);

  const onRefresh = () => { setRefreshing(true); load(); };

  if (isLoading) return <LoadingScreen />;
  if (!student) return <LoadingScreen message="Élève introuvable" />;

  const initials = getInitials(student.firstName, student.lastName);
  const average = grades.length > 0
    ? (grades.reduce((sum, g) => sum + Number(g.value), 0) / grades.length).toFixed(2)
    : '—';

  const tabs: { key: typeof activeTab; label: string }[] = [
    { key: 'info', label: 'Infos' },
    { key: 'grades', label: `Notes (${grades.length})` },
    { key: 'attendance', label: `Présences (${attendances.length})` },
  ];

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
    >
      {/* Header Card */}
      <View style={styles.headerCard}>
        <Avatar initials={initials} size={72} color="#1f2937" />
        <Text style={styles.fullName}>{student.firstName} {student.lastName}</Text>
        <Text style={styles.classLabel}>
          {student.schoolClass?.name || 'Classe non définie'}
          {student.gender ? ` · ${student.gender === 'M' ? 'Masculin' : 'Féminin'}` : ''}
        </Text>
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{average}</Text>
            <Text style={styles.statLabel}>Moyenne</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{grades.length}</Text>
            <Text style={styles.statLabel}>Notes</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>
              {attendances.filter(a => a.status === 'absent').length}
            </Text>
            <Text style={styles.statLabel}>Absences</Text>
          </View>
        </View>
        <View style={[styles.statusPill, { backgroundColor: student.isActive ? '#10b981' : '#ef4444' }]}>
          <Text style={styles.statusPillText}>{student.isActive ? 'Actif' : 'Inactif'}</Text>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabRow}>
        {tabs.map(t => (
          <TouchableOpacity
            key={t.key}
            style={[styles.tab, activeTab === t.key && styles.tabActive]}
            onPress={() => setActiveTab(t.key)}
          >
            <Text style={[styles.tabText, activeTab === t.key && styles.tabTextActive]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Tab Content */}
      {activeTab === 'info' && (
        <Card>
          <InfoRow icon="✉️" label="Email" value={student.email || '—'} />
          <Divider />
          <InfoRow icon="📞" label="Téléphone" value={student.phone || '—'} />
          <Divider />
          <InfoRow icon="🎂" label="Date de naissance" value={student.birthDate ? formatDate(student.birthDate) : '—'} />
          <Divider />
          <InfoRow icon="📍" label="Adresse" value={student.address || '—'} />
          <Divider />
          <InfoRow icon="📅" label="Inscrit le" value={student.createdAt ? formatDate(student.createdAt) : '—'} />
        </Card>
      )}

      {activeTab === 'grades' && (
        <Card>
          {grades.length === 0 ? (
            <View style={styles.emptyTab}>
              <Text style={styles.emptyText}>Aucune note pour cet élève</Text>
            </View>
          ) : grades.map((g, i) => (
            <View key={g.id}>
              <View style={styles.gradeRow}>
                <View style={styles.gradeBadge}>
                  <Text style={[styles.gradeVal, { color: getGradeColor(Number(g.value)) }]}>
                    {Number(g.value).toFixed(2)}
                  </Text>
                  <Text style={styles.gradeMax}>/20</Text>
                </View>
                <View style={styles.gradeInfo}>
                  <Text style={styles.gradeSubject}>
                    {typeof g.subject === 'object' ? g.subject.name : '—'}
                  </Text>
                  <Text style={styles.gradeMeta}>{g.examType} · {formatDate(g.examDate, true)}</Text>
                </View>
              </View>
              {i < grades.length - 1 && <Divider />}
            </View>
          ))}
        </Card>
      )}

      {activeTab === 'attendance' && (
        <Card>
          {attendances.length === 0 ? (
            <View style={styles.emptyTab}>
              <Text style={styles.emptyText}>Aucune présence enregistrée</Text>
            </View>
          ) : attendances.map((a, i) => (
            <View key={a.id}>
              <View style={styles.attendanceRow}>
                <View style={[styles.attendanceDot, { backgroundColor: getStatusColor(a.status) }]} />
                <View style={styles.attendanceInfo}>
                  <Text style={styles.attendanceDate}>{formatDate(a.date)}</Text>
                  {a.reason ? <Text style={styles.attendanceReason} numberOfLines={1}>{a.reason}</Text> : null}
                </View>
                <View style={[styles.attendanceBadge, { backgroundColor: getStatusColor(a.status) }]}>
                  <Text style={styles.attendanceBadgeText}>{getStatusLabel(a.status)}</Text>
                </View>
              </View>
              {i < attendances.length - 1 && <Divider />}
            </View>
          ))}
        </Card>
      )}
    </ScrollView>
  );
}

function InfoRow({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoIcon}>{icon}</Text>
      <View style={styles.infoContent}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.lg, paddingBottom: 50 },

  headerCard: {
    backgroundColor: Colors.surface, borderRadius: Radius['2xl'],
    alignItems: 'center', padding: Spacing['2xl'], marginBottom: Spacing.lg,
    borderWidth: 1, borderColor: Colors.border, ...Shadows.md,
  },
  fullName: { fontSize: Typography.xl, fontWeight: '900', color: Colors.text, marginTop: Spacing.md },
  classLabel: { fontSize: Typography.sm, color: Colors.textSecondary, marginTop: 4, fontWeight: '500' },
  statsRow: {
    flexDirection: 'row', gap: Spacing.xl, marginTop: Spacing.xl,
  },
  statBox: { alignItems: 'center' },
  statValue: { fontSize: Typography['2xl'], fontWeight: '900', color: Colors.text },
  statLabel: { fontSize: Typography.xs, color: Colors.textSecondary, marginTop: 2, fontWeight: '600' },
  statusPill: {
    paddingHorizontal: Spacing.md, paddingVertical: 5, borderRadius: Radius.full, marginTop: Spacing.lg,
  },
  statusPillText: { fontSize: Typography.xs, fontWeight: '700', color: '#fff' },

  tabRow: {
    flexDirection: 'row', backgroundColor: Colors.surface, borderRadius: Radius.xl,
    marginBottom: Spacing.lg, borderWidth: 1, borderColor: Colors.border, overflow: 'hidden',
  },
  tab: { flex: 1, paddingVertical: Spacing.md, alignItems: 'center' },
  tabActive: { backgroundColor: '#000' },
  tabText: { fontSize: Typography.sm, color: Colors.textSecondary, fontWeight: '600' },
  tabTextActive: { color: '#fff', fontWeight: '800' },

  infoRow: {
    flexDirection: 'row', alignItems: 'center', padding: Spacing.lg,
  },
  infoIcon: { fontSize: 18, marginRight: Spacing.md },
  infoContent: { flex: 1 },
  infoLabel: { fontSize: Typography.xs, color: Colors.textSecondary, fontWeight: '600' },
  infoValue: { fontSize: Typography.sm, color: Colors.text, fontWeight: '600', marginTop: 2 },

  gradeRow: { flexDirection: 'row', alignItems: 'center', padding: Spacing.lg },
  gradeBadge: { flexDirection: 'row', alignItems: 'baseline', marginRight: Spacing.md },
  gradeVal: { fontSize: Typography.lg, fontWeight: '900' },
  gradeMax: { fontSize: Typography.xs, color: Colors.textSecondary, marginLeft: 2 },
  gradeInfo: { flex: 1 },
  gradeSubject: { fontSize: Typography.sm, fontWeight: '700', color: Colors.text },
  gradeMeta: { fontSize: Typography.xs, color: Colors.textSecondary, marginTop: 3 },

  attendanceRow: { flexDirection: 'row', alignItems: 'center', padding: Spacing.lg },
  attendanceDot: { width: 10, height: 10, borderRadius: 5, marginRight: Spacing.md },
  attendanceInfo: { flex: 1 },
  attendanceDate: { fontSize: Typography.sm, fontWeight: '600', color: Colors.text },
  attendanceReason: { fontSize: Typography.xs, color: Colors.textSecondary, marginTop: 2 },
  attendanceBadge: { paddingHorizontal: Spacing.sm, paddingVertical: 4, borderRadius: Radius.sm },
  attendanceBadgeText: { fontSize: Typography.xs, fontWeight: '700', color: '#fff' },

  emptyTab: { padding: Spacing['2xl'], alignItems: 'center' },
  emptyText: { fontSize: Typography.sm, color: Colors.textSecondary, fontWeight: '500' },
});
