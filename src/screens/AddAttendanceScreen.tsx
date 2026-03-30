import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TextInput, TouchableOpacity,
  Alert, ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { API } from '../api/client';
import { Student, HydraCollection } from '../types';
import { Colors, Typography, Spacing, Radius, Shadows } from '../theme';

type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';

const STATUS_OPTIONS: { key: AttendanceStatus; label: string; icon: string; color: string }[] = [
  { key: 'present', label: 'Présent', icon: '✅', color: '#10b981' },
  { key: 'absent', label: 'Absent', icon: '❌', color: '#ef4444' },
  { key: 'late', label: 'Retard', icon: '⏰', color: '#f59e0b' },
  { key: 'excused', label: 'Excusé', icon: '📄', color: '#6b7280' },
];

export default function AddAttendanceScreen() {
  const navigation = useNavigation();
  const [students, setStudents] = useState<Student[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  const [selectedStudent, setSelectedStudent] = useState<number | null>(null);
  const [status, setStatus] = useState<AttendanceStatus>('present');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [reason, setReason] = useState('');
  const [showStudentPicker, setShowStudentPicker] = useState(false);
  const [studentSearch, setStudentSearch] = useState('');

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    try {
      const res = await API.get<HydraCollection<Student>>('/api/students?order%5BlastName%5D=asc&itemsPerPage=200');
      setStudents(res['hydra:member'] ?? []);
    } catch {}
    setLoadingData(false);
  }

  const selectedStudentObj = students.find(s => s.id === selectedStudent);
  const filteredStudents = studentSearch
    ? students.filter(s => `${s.firstName} ${s.lastName}`.toLowerCase().includes(studentSearch.toLowerCase()))
    : students;

  async function handleSubmit() {
    if (!selectedStudent || !date.trim()) {
      Alert.alert('Champs requis', 'Veuillez sélectionner un élève et une date.');
      return;
    }
    setIsSubmitting(true);
    try {
      await API.post('/api/attendances', {
        student: `/api/students/${selectedStudent}`,
        date,
        status,
        reason: reason || null,
      });
      Alert.alert('Succès ✅', 'La présence a été enregistrée.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch {} finally {
      setIsSubmitting(false);
    }
  }

  if (loadingData) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Chargement...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      {/* Student */}
      <Text style={styles.label}>Élève *</Text>
      <TouchableOpacity style={styles.selector} onPress={() => setShowStudentPicker(!showStudentPicker)}>
        <Text style={selectedStudentObj ? styles.selectorValue : styles.selectorPlaceholder}>
          {selectedStudentObj ? `${selectedStudentObj.firstName} ${selectedStudentObj.lastName}` : 'Sélectionner un élève...'}
        </Text>
        <Text style={styles.selectorArrow}>▾</Text>
      </TouchableOpacity>
      {showStudentPicker && (
        <View style={styles.dropdown}>
          <TextInput
            style={styles.dropdownSearch}
            placeholder="Rechercher..."
            placeholderTextColor={Colors.textLight}
            value={studentSearch}
            onChangeText={setStudentSearch}
          />
          <ScrollView style={styles.dropdownList} nestedScrollEnabled>
            {filteredStudents.map(s => (
              <TouchableOpacity
                key={s.id}
                style={[styles.dropdownItem, selectedStudent === s.id && styles.dropdownItemActive]}
                onPress={() => { setSelectedStudent(s.id); setShowStudentPicker(false); setStudentSearch(''); }}
              >
                <Text style={[styles.dropdownItemText, selectedStudent === s.id && styles.dropdownItemTextActive]}>
                  {s.firstName} {s.lastName}
                </Text>
                <Text style={styles.dropdownItemMeta}>{s.schoolClass?.name || ''}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Date */}
      <Text style={styles.label}>Date *</Text>
      <TextInput style={styles.input} placeholder="AAAA-MM-JJ" placeholderTextColor={Colors.textLight} value={date} onChangeText={setDate} />

      {/* Status */}
      <Text style={styles.label}>Statut *</Text>
      <View style={styles.statusGrid}>
        {STATUS_OPTIONS.map(opt => (
          <TouchableOpacity
            key={opt.key}
            style={[styles.statusCard, status === opt.key && { borderColor: opt.color, borderWidth: 3 }]}
            onPress={() => setStatus(opt.key)}
          >
            <Text style={styles.statusIcon}>{opt.icon}</Text>
            <Text style={[styles.statusLabel, status === opt.key && { color: opt.color, fontWeight: '800' }]}>
              {opt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Reason (only for non-present) */}
      {status !== 'present' && (
        <>
          <Text style={styles.label}>Motif {status === 'excused' ? '*' : '(optionnel)'}</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Raison de l'absence / retard..."
            placeholderTextColor={Colors.textLight}
            value={reason}
            onChangeText={setReason}
            multiline
            numberOfLines={3}
          />
        </>
      )}

      <TouchableOpacity style={[styles.submitBtn, isSubmitting && styles.submitBtnDisabled]} onPress={handleSubmit} disabled={isSubmitting} activeOpacity={0.85}>
        {isSubmitting ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.submitBtnText}>✅ Enregistrer la présence</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.lg, paddingBottom: 60 },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.background },
  loadingText: { marginTop: Spacing.md, color: Colors.textSecondary, fontSize: Typography.sm },
  label: { fontSize: Typography.sm, fontWeight: '700', color: Colors.text, marginBottom: Spacing.sm, marginTop: Spacing.lg },
  input: { borderWidth: 1, borderColor: Colors.borderDark, borderRadius: Radius.md, paddingHorizontal: Spacing.lg, paddingVertical: 14, fontSize: Typography.base, color: Colors.text, backgroundColor: Colors.surface },
  textArea: { minHeight: 80, textAlignVertical: 'top' },
  selector: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderColor: Colors.borderDark, borderRadius: Radius.md, paddingHorizontal: Spacing.lg, paddingVertical: 14, backgroundColor: Colors.surface },
  selectorValue: { fontSize: Typography.base, color: Colors.text, fontWeight: '600' },
  selectorPlaceholder: { fontSize: Typography.base, color: Colors.textLight },
  selectorArrow: { fontSize: 14, color: Colors.textSecondary },
  dropdown: { backgroundColor: Colors.surface, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.border, marginTop: 4, ...Shadows.md },
  dropdownSearch: { borderBottomWidth: 1, borderBottomColor: Colors.border, paddingHorizontal: Spacing.lg, paddingVertical: 10, fontSize: Typography.sm, color: Colors.text },
  dropdownList: { maxHeight: 200 },
  dropdownItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingVertical: 12 },
  dropdownItemActive: { backgroundColor: '#000' },
  dropdownItemText: { fontSize: Typography.sm, color: Colors.text, fontWeight: '500' },
  dropdownItemTextActive: { color: '#fff', fontWeight: '700' },
  dropdownItemMeta: { fontSize: Typography.xs, color: Colors.textSecondary },
  statusGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  statusCard: {
    flex: 1, minWidth: '45%', alignItems: 'center', padding: Spacing.lg,
    backgroundColor: Colors.surface, borderRadius: Radius.xl,
    borderWidth: 1.5, borderColor: Colors.border, ...Shadows.sm,
  },
  statusIcon: { fontSize: 28, marginBottom: Spacing.sm },
  statusLabel: { fontSize: Typography.sm, color: Colors.textSecondary, fontWeight: '600' },
  submitBtn: { backgroundColor: '#000', borderRadius: Radius.md, paddingVertical: 16, alignItems: 'center', marginTop: Spacing['2xl'], ...Shadows.md },
  submitBtnDisabled: { opacity: 0.55 },
  submitBtnText: { color: '#fff', fontSize: Typography.base, fontWeight: '700' },
});
