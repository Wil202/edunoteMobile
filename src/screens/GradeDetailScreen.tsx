import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { API } from '../api/client';
import { Grade } from '../types';
import { Colors, Typography, Spacing, Radius, Shadows } from '../theme';
import { Card, Divider } from '../components';
import { formatDate, getGradeColor, getAppreciation } from '../utils/format';

export default function GradeDetailScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const { isTeacher, isAdmin } = useAuth();
  const { grade } = route.params as { grade: Grade };

  const value = Number(grade.value);
  const color = getGradeColor(value);
  const appreciation = getAppreciation(value);
  const subject = typeof grade.subject === 'object' ? grade.subject : null;
  const student = typeof grade.student === 'object' ? grade.student : null;
  const canEdit = isTeacher() || isAdmin();
  const canDelete = isAdmin();

  function handleEdit() {
    navigation.navigate('AddGrade', { editGrade: grade });
  }

  function handleDelete() {
    Alert.alert(
      'Supprimer la note',
      'Êtes-vous sûr de vouloir supprimer cette note ? Cette action est irréversible.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer', style: 'destructive',
          onPress: async () => {
            try {
              await API.delete(`/api/grades/${grade.id}`);
              Alert.alert('Supprimé', 'La note a été supprimée.', [
                { text: 'OK', onPress: () => navigation.goBack() },
              ]);
            } catch {}
          },
        },
      ],
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Score Header */}
      <View style={styles.scoreCard}>
        <View style={styles.scoreCircle}>
          <Text style={[styles.scoreValue, { color }]}>{value.toFixed(2)}</Text>
          <Text style={styles.scoreMax}>/20</Text>
        </View>
        <View style={styles.appreciationBadge}>
          <Text style={styles.appreciationText}>{appreciation}</Text>
        </View>
        {subject?.coefficient && (
          <Text style={styles.coeffText}>Coefficient ×{subject.coefficient}</Text>
        )}
      </View>

      {/* Details */}
      <Card>
        <DetailRow icon="📚" label="Matière" value={subject?.name || '—'} />
        <Divider />
        <TouchableOpacity
          onPress={() => {
            if (student?.id) {
              navigation.push('StudentDetail', { studentId: student.id });
            }
          }}
        >
          <DetailRow
            icon="👤"
            label="Élève"
            value={student ? `${student.firstName} ${student.lastName}` : '—'}
            link={!!student?.id}
          />
        </TouchableOpacity>
        <Divider />
        <DetailRow icon="📝" label="Type d'examen" value={grade.examType} />
        <Divider />
        {grade.examName && (
          <>
            <DetailRow icon="🏷️" label="Nom de l'examen" value={grade.examName} />
            <Divider />
          </>
        )}
        <DetailRow icon="📅" label="Date" value={formatDate(grade.examDate)} />
      </Card>

      {/* Comment */}
      {grade.comment && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Commentaire</Text>
          <Card>
            <View style={styles.commentBox}>
              <Text style={styles.commentText}>{grade.comment}</Text>
            </View>
          </Card>
        </View>
      )}

      {/* Appreciation */}
      {grade.appreciation && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Appréciation officielle</Text>
          <Card>
            <View style={styles.commentBox}>
              <Text style={styles.commentText}>{grade.appreciation}</Text>
            </View>
          </Card>
        </View>
      )}

      {/* Action Buttons */}
      {(canEdit || canDelete) && (
        <View style={styles.actionRow}>
          {canEdit && (
            <TouchableOpacity style={styles.editBtn} onPress={handleEdit} activeOpacity={0.85}>
              <Text style={styles.editBtnText}>✏️ Modifier</Text>
            </TouchableOpacity>
          )}
          {canDelete && (
            <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete} activeOpacity={0.85}>
              <Text style={styles.deleteBtnText}>🗑️ Supprimer</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </ScrollView>
  );
}

function DetailRow({ icon, label, value, link = false }: { icon: string; label: string; value: string; link?: boolean }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailIcon}>{icon}</Text>
      <View style={styles.detailContent}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={[styles.detailValue, link && styles.detailLink]}>{value} {link ? '→' : ''}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.lg, paddingBottom: 50 },

  scoreCard: {
    backgroundColor: Colors.surface, borderRadius: Radius['2xl'],
    alignItems: 'center', padding: Spacing['2xl'], marginBottom: Spacing.lg,
    borderWidth: 1, borderColor: Colors.border, ...Shadows.md,
  },
  scoreCircle: {
    width: 120, height: 120, borderRadius: 60,
    backgroundColor: '#f3f4f6', alignItems: 'center', justifyContent: 'center',
    borderWidth: 4, borderColor: Colors.border, marginBottom: Spacing.md,
  },
  scoreValue: { fontSize: Typography['3xl'], fontWeight: '900' },
  scoreMax: { fontSize: Typography.sm, color: Colors.textSecondary, fontWeight: '600' },
  appreciationBadge: {
    backgroundColor: '#000', paddingHorizontal: Spacing.lg, paddingVertical: 6,
    borderRadius: Radius.full,
  },
  appreciationText: { fontSize: Typography.sm, fontWeight: '700', color: '#fff' },
  coeffText: { fontSize: Typography.xs, color: Colors.textSecondary, marginTop: Spacing.sm, fontWeight: '600' },

  detailRow: { flexDirection: 'row', alignItems: 'center', padding: Spacing.lg },
  detailIcon: { fontSize: 18, marginRight: Spacing.md },
  detailContent: { flex: 1 },
  detailLabel: { fontSize: Typography.xs, color: Colors.textSecondary, fontWeight: '600' },
  detailValue: { fontSize: Typography.sm, color: Colors.text, fontWeight: '600', marginTop: 2 },
  detailLink: { color: '#3b82f6' },

  section: { marginTop: Spacing.lg },
  sectionTitle: {
    fontSize: Typography.xs, fontWeight: '800', color: Colors.textSecondary,
    textTransform: 'uppercase', letterSpacing: 1, marginBottom: Spacing.sm, paddingHorizontal: 4,
  },
  commentBox: { padding: Spacing.lg },
  commentText: { fontSize: Typography.sm, color: Colors.text, lineHeight: 20 },

  actionRow: {
    flexDirection: 'row', gap: Spacing.md, marginTop: Spacing['2xl'],
  },
  editBtn: {
    flex: 1, backgroundColor: '#000', borderRadius: Radius.md,
    paddingVertical: 14, alignItems: 'center', ...Shadows.sm,
  },
  editBtnText: { color: '#fff', fontSize: Typography.sm, fontWeight: '700' },
  deleteBtn: {
    flex: 1, backgroundColor: '#fff', borderRadius: Radius.md,
    paddingVertical: 14, alignItems: 'center',
    borderWidth: 2, borderColor: '#ef4444',
  },
  deleteBtnText: { color: '#ef4444', fontSize: Typography.sm, fontWeight: '700' },
});
