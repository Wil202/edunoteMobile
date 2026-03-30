import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { Homework } from '../types';
import { Colors, Typography, Spacing, Radius, Shadows } from '../theme';
import { Card, Divider } from '../components';
import { formatDateTime } from '../utils/format';

function isOverdue(deadline: string): boolean {
  return new Date(deadline) < new Date();
}

function getDaysLeft(deadline: string): string {
  const diff = new Date(deadline).getTime() - Date.now();
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
  if (days < 0) return `Expiré depuis ${Math.abs(days)} jour${Math.abs(days) > 1 ? 's' : ''}`;
  if (days === 0) return "Aujourd'hui";
  if (days === 1) return 'Demain';
  return `Dans ${days} jours`;
}

export default function HomeworkDetailScreen() {
  const route = useRoute<any>();
  const { homework } = route.params as { homework: Homework };

  const overdue = isOverdue(homework.deadline);
  const subject = typeof homework.subject === 'object' ? homework.subject : null;
  const daysLeft = getDaysLeft(homework.deadline);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Status Header */}
      <View style={[styles.statusCard, overdue && styles.statusCardOverdue]}>
        <Text style={styles.statusEmoji}>{overdue ? '⚠️' : '📚'}</Text>
        <Text style={[styles.statusText, overdue && styles.statusTextOverdue]}>{daysLeft}</Text>
        <View style={[styles.statusPill, overdue ? styles.pillOverdue : styles.pillActive]}>
          <Text style={styles.pillText}>{overdue ? 'Expiré' : 'En cours'}</Text>
        </View>
      </View>

      {/* Title & Subject */}
      <View style={styles.titleCard}>
        {subject && (
          <View style={styles.subjectBadge}>
            <Text style={styles.subjectText}>{subject.name}</Text>
          </View>
        )}
        <Text style={styles.title}>{homework.title}</Text>
        <Text style={styles.classInfo}>
          Classe: {homework.schoolClass?.name || '—'}
        </Text>
      </View>

      {/* Details */}
      <Card>
        <DetailRow icon="🗓" label="Date limite" value={formatDateTime(homework.deadline)} />
        <Divider />
        <DetailRow icon="📚" label="Matière" value={subject?.name || '—'} />
        <Divider />
        <DetailRow icon="🏫" label="Classe" value={homework.schoolClass?.name || '—'} />
        <Divider />
        <DetailRow icon="📋" label="Statut" value={homework.isActive ? 'Actif' : 'Inactif'} />
      </Card>

      {/* Description */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Description</Text>
        <Card>
          <View style={styles.descriptionBox}>
            <Text style={styles.descriptionText}>{homework.description}</Text>
          </View>
        </Card>
      </View>
    </ScrollView>
  );
}

function DetailRow({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailIcon}>{icon}</Text>
      <View style={styles.detailContent}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={styles.detailValue}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.lg, paddingBottom: 50 },

  statusCard: {
    backgroundColor: Colors.surface, borderRadius: Radius['2xl'],
    alignItems: 'center', padding: Spacing['2xl'], marginBottom: Spacing.lg,
    borderTopWidth: 6, borderTopColor: '#000',
    borderWidth: 1, borderColor: Colors.border, ...Shadows.md,
  },
  statusCardOverdue: { borderTopColor: '#ef4444' },
  statusEmoji: { fontSize: 40, marginBottom: Spacing.sm },
  statusText: { fontSize: Typography.lg, fontWeight: '800', color: Colors.text, marginBottom: Spacing.sm },
  statusTextOverdue: { color: '#ef4444' },
  statusPill: { paddingHorizontal: Spacing.md, paddingVertical: 5, borderRadius: Radius.full },
  pillActive: { backgroundColor: '#10b981' },
  pillOverdue: { backgroundColor: '#ef4444' },
  pillText: { fontSize: Typography.xs, fontWeight: '700', color: '#fff' },

  titleCard: {
    backgroundColor: Colors.surface, borderRadius: Radius['2xl'],
    padding: Spacing.xl, marginBottom: Spacing.lg,
    borderWidth: 1, borderColor: Colors.border, ...Shadows.sm,
  },
  subjectBadge: {
    backgroundColor: '#000', paddingHorizontal: Spacing.md, paddingVertical: 5,
    borderRadius: Radius.full, alignSelf: 'flex-start', marginBottom: Spacing.md,
  },
  subjectText: { fontSize: Typography.xs, fontWeight: '700', color: '#fff' },
  title: { fontSize: Typography.xl, fontWeight: '900', color: Colors.text, marginBottom: 6 },
  classInfo: { fontSize: Typography.sm, color: Colors.textSecondary, fontWeight: '500' },

  detailRow: { flexDirection: 'row', alignItems: 'center', padding: Spacing.lg },
  detailIcon: { fontSize: 18, marginRight: Spacing.md },
  detailContent: { flex: 1 },
  detailLabel: { fontSize: Typography.xs, color: Colors.textSecondary, fontWeight: '600' },
  detailValue: { fontSize: Typography.sm, color: Colors.text, fontWeight: '600', marginTop: 2 },

  section: { marginTop: Spacing.lg },
  sectionTitle: {
    fontSize: Typography.xs, fontWeight: '800', color: Colors.textSecondary,
    textTransform: 'uppercase', letterSpacing: 1, marginBottom: Spacing.sm, paddingHorizontal: 4,
  },
  descriptionBox: { padding: Spacing.lg },
  descriptionText: { fontSize: Typography.sm, color: Colors.text, lineHeight: 22 },
});
