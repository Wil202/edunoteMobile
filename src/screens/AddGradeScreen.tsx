import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TextInput, TouchableOpacity,
  Alert, ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { API } from '../api/client';
import { Student, Subject, Grade, HydraCollection } from '../types';
import { Colors, Typography, Spacing, Radius, Shadows } from '../theme';

export default function AddGradeScreen() {
  const navigation = useNavigation();
  const route = useRoute<any>();
  const editGrade: Grade | undefined = route.params?.editGrade;
  const isEditMode = !!editGrade;

  const [students, setStudents] = useState<Student[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  // Form state — pre-filled in edit mode
  const [selectedStudent, setSelectedStudent] = useState<number | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<number | null>(null);
  const [value, setValue] = useState('');
  const [examType, setExamType] = useState('Contrôle');
  const [examName, setExamName] = useState('');
  const [examDate, setExamDate] = useState(new Date().toISOString().split('T')[0]);
  const [comment, setComment] = useState('');

  // Dropdown visibility
  const [showStudentPicker, setShowStudentPicker] = useState(false);
  const [showSubjectPicker, setShowSubjectPicker] = useState(false);
  const [studentSearch, setStudentSearch] = useState('');

  useEffect(() => {
    navigation.setOptions({ title: isEditMode ? 'Modifier la note' : 'Nouvelle note' });
    loadData();
  }, []);

  // Pre-fill form in edit mode
  useEffect(() => {
    if (editGrade) {
      setValue(String(editGrade.value || ''));
      setExamType(editGrade.examType || 'Contrôle');
      setExamName(editGrade.examName || '');
      setExamDate(editGrade.examDate ? editGrade.examDate.split('T')[0] : '');
      setComment(editGrade.comment || '');
      // Set student/subject IDs
      const studentObj = typeof editGrade.student === 'object' ? editGrade.student : null;
      const subjectObj = typeof editGrade.subject === 'object' ? editGrade.subject : null;
      if (studentObj?.id) setSelectedStudent(studentObj.id);
      if (subjectObj?.id) setSelectedSubject(subjectObj.id);
    }
  }, [editGrade]);

  async function loadData() {
    try {
      const [studentsRes, subjectsRes] = await Promise.all([
        API.get<HydraCollection<Student>>('/api/students?order%5BlastName%5D=asc&itemsPerPage=200'),
        API.get<HydraCollection<Subject>>('/api/subjects?itemsPerPage=50'),
      ]);
      setStudents(studentsRes['hydra:member'] ?? []);
      setSubjects(subjectsRes['hydra:member'] ?? []);
    } catch {}
    setLoadingData(false);
  }

  const selectedStudentObj = students.find(s => s.id === selectedStudent);
  const selectedSubjectObj = subjects.find(s => s.id === selectedSubject);
  const filteredStudents = studentSearch
    ? students.filter(s => `${s.firstName} ${s.lastName}`.toLowerCase().includes(studentSearch.toLowerCase()))
    : students;

  async function handleSubmit() {
    if (!selectedStudent || !selectedSubject || !value.trim()) {
      Alert.alert('Champs requis', 'Veuillez sélectionner un élève, une matière et saisir une note.');
      return;
    }
    const numValue = parseFloat(value);
    if (isNaN(numValue) || numValue < 0 || numValue > 20) {
      Alert.alert('Note invalide', 'La note doit être comprise entre 0 et 20.');
      return;
    }
    setIsSubmitting(true);
    try {
      const body = {
        student: `/api/students/${selectedStudent}`,
        subject: `/api/subjects/${selectedSubject}`,
        value: numValue.toString(),
        examType,
        examName: examName || null,
        examDate,
        comment: comment || null,
      };

      if (isEditMode) {
        await API.put(`/api/grades/${editGrade!.id}`, body);
        Alert.alert('Succès ✅', 'La note a été modifiée.', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        await API.post('/api/grades', body);
        Alert.alert('Succès ✅', 'La note a été ajoutée.', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      }
    } catch {} finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete() {
    Alert.alert(
      'Supprimer la note',
      'Êtes-vous sûr de vouloir supprimer cette note ? Cette action est irréversible.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer', style: 'destructive',
          onPress: async () => {
            setIsSubmitting(true);
            try {
              await API.delete(`/api/grades/${editGrade!.id}`);
              Alert.alert('Supprimé', 'La note a été supprimée.', [
                { text: 'OK', onPress: () => navigation.goBack() },
              ]);
            } catch {} finally {
              setIsSubmitting(false);
            }
          },
        },
      ],
    );
  }

  if (loadingData) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Chargement des données...</Text>
      </View>
    );
  }

  const examTypes = ['Contrôle', 'Devoir', 'Examen', 'TP', 'Oral', 'Projet'];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      {/* Student Selector */}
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

      {/* Subject Selector */}
      <Text style={styles.label}>Matière *</Text>
      <TouchableOpacity style={styles.selector} onPress={() => setShowSubjectPicker(!showSubjectPicker)}>
        <Text style={selectedSubjectObj ? styles.selectorValue : styles.selectorPlaceholder}>
          {selectedSubjectObj ? selectedSubjectObj.name : 'Sélectionner une matière...'}
        </Text>
        <Text style={styles.selectorArrow}>▾</Text>
      </TouchableOpacity>
      {showSubjectPicker && (
        <View style={styles.dropdown}>
          <ScrollView style={styles.dropdownList} nestedScrollEnabled>
            {subjects.map(s => (
              <TouchableOpacity
                key={s.id}
                style={[styles.dropdownItem, selectedSubject === s.id && styles.dropdownItemActive]}
                onPress={() => { setSelectedSubject(s.id); setShowSubjectPicker(false); }}
              >
                <Text style={[styles.dropdownItemText, selectedSubject === s.id && styles.dropdownItemTextActive]}>
                  {s.name}
                </Text>
                <Text style={styles.dropdownItemMeta}>×{s.coefficient}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Value */}
      <Text style={styles.label}>Note /20 *</Text>
      <TextInput
        style={styles.input}
        placeholder="Ex: 15.50"
        placeholderTextColor={Colors.textLight}
        value={value}
        onChangeText={setValue}
        keyboardType="decimal-pad"
      />

      {/* Exam Type */}
      <Text style={styles.label}>Type d'examen</Text>
      <View style={styles.chipRow}>
        {examTypes.map(t => (
          <TouchableOpacity
            key={t}
            style={[styles.chip, examType === t && styles.chipActive]}
            onPress={() => setExamType(t)}
          >
            <Text style={[styles.chipText, examType === t && styles.chipTextActive]}>{t}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Exam Name */}
      <Text style={styles.label}>Nom de l'examen (optionnel)</Text>
      <TextInput
        style={styles.input}
        placeholder="Ex: Contrôle chapitre 3"
        placeholderTextColor={Colors.textLight}
        value={examName}
        onChangeText={setExamName}
      />

      {/* Date */}
      <Text style={styles.label}>Date de l'examen</Text>
      <TextInput
        style={styles.input}
        placeholder="AAAA-MM-JJ"
        placeholderTextColor={Colors.textLight}
        value={examDate}
        onChangeText={setExamDate}
      />

      {/* Comment */}
      <Text style={styles.label}>Commentaire (optionnel)</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Commentaire sur la note..."
        placeholderTextColor={Colors.textLight}
        value={comment}
        onChangeText={setComment}
        multiline
        numberOfLines={3}
      />

      {/* Submit */}
      <TouchableOpacity
        style={[styles.submitBtn, isSubmitting && styles.submitBtnDisabled]}
        onPress={handleSubmit}
        disabled={isSubmitting}
        activeOpacity={0.85}
      >
        {isSubmitting ? (
          <ActivityIndicator color="#fff" size="small" />
        ) : (
          <Text style={styles.submitBtnText}>
            {isEditMode ? '✏️ Modifier la note' : '✅ Enregistrer la note'}
          </Text>
        )}
      </TouchableOpacity>

      {/* Delete — only in edit mode */}
      {isEditMode && (
        <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete} activeOpacity={0.85}>
          <Text style={styles.deleteBtnText}>🗑️ Supprimer la note</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.lg, paddingBottom: 60 },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.background },
  loadingText: { marginTop: Spacing.md, color: Colors.textSecondary, fontSize: Typography.sm },

  label: {
    fontSize: Typography.sm, fontWeight: '700', color: Colors.text,
    marginBottom: Spacing.sm, marginTop: Spacing.lg,
  },
  input: {
    borderWidth: 1, borderColor: Colors.borderDark, borderRadius: Radius.md,
    paddingHorizontal: Spacing.lg, paddingVertical: 14,
    fontSize: Typography.base, color: Colors.text, backgroundColor: Colors.surface,
  },
  textArea: { minHeight: 80, textAlignVertical: 'top' },

  selector: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    borderWidth: 1, borderColor: Colors.borderDark, borderRadius: Radius.md,
    paddingHorizontal: Spacing.lg, paddingVertical: 14, backgroundColor: Colors.surface,
  },
  selectorValue: { fontSize: Typography.base, color: Colors.text, fontWeight: '600' },
  selectorPlaceholder: { fontSize: Typography.base, color: Colors.textLight },
  selectorArrow: { fontSize: 14, color: Colors.textSecondary },

  dropdown: {
    backgroundColor: Colors.surface, borderRadius: Radius.md,
    borderWidth: 1, borderColor: Colors.border, marginTop: 4,
    ...Shadows.md,
  },
  dropdownSearch: {
    borderBottomWidth: 1, borderBottomColor: Colors.border,
    paddingHorizontal: Spacing.lg, paddingVertical: 10,
    fontSize: Typography.sm, color: Colors.text,
  },
  dropdownList: { maxHeight: 200 },
  dropdownItem: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: Spacing.lg, paddingVertical: 12,
  },
  dropdownItemActive: { backgroundColor: '#000' },
  dropdownItemText: { fontSize: Typography.sm, color: Colors.text, fontWeight: '500' },
  dropdownItemTextActive: { color: '#fff', fontWeight: '700' },
  dropdownItemMeta: { fontSize: Typography.xs, color: Colors.textSecondary },

  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  chip: {
    paddingHorizontal: Spacing.md, paddingVertical: 8,
    borderRadius: Radius.full, backgroundColor: Colors.surface,
    borderWidth: 1.5, borderColor: Colors.border,
  },
  chipActive: { backgroundColor: '#000', borderColor: '#000' },
  chipText: { fontSize: Typography.sm, color: Colors.textSecondary, fontWeight: '600' },
  chipTextActive: { color: '#fff', fontWeight: '700' },

  submitBtn: {
    backgroundColor: '#000', borderRadius: Radius.md,
    paddingVertical: 16, alignItems: 'center', marginTop: Spacing['2xl'],
    ...Shadows.md,
  },
  submitBtnDisabled: { opacity: 0.55 },
  submitBtnText: { color: '#fff', fontSize: Typography.base, fontWeight: '700' },

  deleteBtn: {
    backgroundColor: '#fff', borderRadius: Radius.md,
    paddingVertical: 16, alignItems: 'center', marginTop: Spacing.md,
    borderWidth: 2, borderColor: '#ef4444',
  },
  deleteBtnText: { color: '#ef4444', fontSize: Typography.base, fontWeight: '700' },
});
