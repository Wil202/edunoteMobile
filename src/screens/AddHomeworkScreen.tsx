import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TextInput, TouchableOpacity,
  Alert, ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { API } from '../api/client';
import { Subject, School, Homework, HydraCollection } from '../types';
import { Colors, Typography, Spacing, Radius, Shadows } from '../theme';

export default function AddHomeworkScreen() {
  const navigation = useNavigation();
  const route = useRoute<any>();
  const editHomework: Homework | undefined = route.params?.editHomework;
  const isEditMode = !!editHomework;

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [schools, setSchools] = useState<School[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<number | null>(null);
  const [selectedSchool, setSelectedSchool] = useState<number | null>(null);
  const [deadline, setDeadline] = useState('');
  const [showSubjectPicker, setShowSubjectPicker] = useState(false);
  const [showSchoolPicker, setShowSchoolPicker] = useState(false);

  useEffect(() => {
    navigation.setOptions({ title: isEditMode ? 'Modifier le devoir' : 'Nouveau devoir' });
    loadData();
  }, []);

  // Pre-fill in edit mode
  useEffect(() => {
    if (editHomework) {
      setTitle(editHomework.title || '');
      setDescription(editHomework.description || '');
      setDeadline(editHomework.deadline ? editHomework.deadline.split('T')[0] : '');
      const subjectObj = typeof editHomework.subject === 'object' ? editHomework.subject : null;
      const schoolObj = typeof editHomework.schoolClass === 'object' ? editHomework.schoolClass : null;
      if (subjectObj?.id) setSelectedSubject(subjectObj.id);
      if (schoolObj?.id) setSelectedSchool(schoolObj.id);
    }
  }, [editHomework]);

  async function loadData() {
    try {
      const [subjectsRes, schoolsRes] = await Promise.all([
        API.get<HydraCollection<Subject>>('/api/subjects?itemsPerPage=50'),
        API.get<HydraCollection<School>>('/api/schools?itemsPerPage=50'),
      ]);
      setSubjects(subjectsRes['hydra:member'] ?? []);
      setSchools(schoolsRes['hydra:member'] ?? []);
    } catch {}
    setLoadingData(false);
  }

  const selectedSubjectObj = subjects.find(s => s.id === selectedSubject);
  const selectedSchoolObj = schools.find(s => s.id === selectedSchool);

  async function handleSubmit() {
    if (!title.trim() || !description.trim() || !selectedSubject || !selectedSchool || !deadline.trim()) {
      Alert.alert('Champs requis', 'Titre, description, matière, classe et date limite sont obligatoires.');
      return;
    }
    setIsSubmitting(true);
    try {
      const body = {
        title: title.trim(),
        description: description.trim(),
        subject: `/api/subjects/${selectedSubject}`,
        schoolClass: `/api/schools/${selectedSchool}`,
        deadline: `${deadline}T23:59:59`,
        isActive: true,
      };

      if (isEditMode) {
        await API.put(`/api/homeworks/${editHomework!.id}`, body);
        Alert.alert('Succès ✅', 'Le devoir a été modifié.', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        await API.post('/api/homeworks', body);
        Alert.alert('Succès ✅', 'Le devoir a été ajouté.', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      }
    } catch {} finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete() {
    Alert.alert(
      'Supprimer le devoir',
      'Êtes-vous sûr de vouloir supprimer ce devoir ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer', style: 'destructive',
          onPress: async () => {
            setIsSubmitting(true);
            try {
              await API.delete(`/api/homeworks/${editHomework!.id}`);
              Alert.alert('Supprimé', 'Le devoir a été supprimé.', [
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
        <Text style={styles.loadingText}>Chargement...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.label}>Titre *</Text>
      <TextInput style={styles.input} placeholder="Titre du devoir" placeholderTextColor={Colors.textLight} value={title} onChangeText={setTitle} />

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
              <TouchableOpacity key={s.id} style={[styles.dropdownItem, selectedSubject === s.id && styles.dropdownItemActive]}
                onPress={() => { setSelectedSubject(s.id); setShowSubjectPicker(false); }}>
                <Text style={[styles.dropdownItemText, selectedSubject === s.id && styles.dropdownItemTextActive]}>{s.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      <Text style={styles.label}>Classe *</Text>
      <TouchableOpacity style={styles.selector} onPress={() => setShowSchoolPicker(!showSchoolPicker)}>
        <Text style={selectedSchoolObj ? styles.selectorValue : styles.selectorPlaceholder}>
          {selectedSchoolObj ? `${selectedSchoolObj.name} (${selectedSchoolObj.level})` : 'Sélectionner une classe...'}
        </Text>
        <Text style={styles.selectorArrow}>▾</Text>
      </TouchableOpacity>
      {showSchoolPicker && (
        <View style={styles.dropdown}>
          <ScrollView style={styles.dropdownList} nestedScrollEnabled>
            {schools.map(s => (
              <TouchableOpacity key={s.id} style={[styles.dropdownItem, selectedSchool === s.id && styles.dropdownItemActive]}
                onPress={() => { setSelectedSchool(s.id); setShowSchoolPicker(false); }}>
                <Text style={[styles.dropdownItemText, selectedSchool === s.id && styles.dropdownItemTextActive]}>{s.name}</Text>
                <Text style={styles.dropdownItemMeta}>{s.level}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      <Text style={styles.label}>Date limite * (AAAA-MM-JJ)</Text>
      <TextInput style={styles.input} placeholder="2026-04-15" placeholderTextColor={Colors.textLight} value={deadline} onChangeText={setDeadline} />

      <Text style={styles.label}>Description *</Text>
      <TextInput style={[styles.input, styles.textArea]} placeholder="Description détaillée du devoir..." placeholderTextColor={Colors.textLight} value={description} onChangeText={setDescription} multiline numberOfLines={5} />

      <TouchableOpacity style={[styles.submitBtn, isSubmitting && styles.submitBtnDisabled]} onPress={handleSubmit} disabled={isSubmitting} activeOpacity={0.85}>
        {isSubmitting ? <ActivityIndicator color="#fff" size="small" /> : (
          <Text style={styles.submitBtnText}>{isEditMode ? '✏️ Modifier le devoir' : '✅ Enregistrer le devoir'}</Text>
        )}
      </TouchableOpacity>

      {isEditMode && (
        <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete} activeOpacity={0.85}>
          <Text style={styles.deleteBtnText}>🗑️ Supprimer le devoir</Text>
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
  label: { fontSize: Typography.sm, fontWeight: '700', color: Colors.text, marginBottom: Spacing.sm, marginTop: Spacing.lg },
  input: { borderWidth: 1, borderColor: Colors.borderDark, borderRadius: Radius.md, paddingHorizontal: Spacing.lg, paddingVertical: 14, fontSize: Typography.base, color: Colors.text, backgroundColor: Colors.surface },
  textArea: { minHeight: 120, textAlignVertical: 'top' },
  selector: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderColor: Colors.borderDark, borderRadius: Radius.md, paddingHorizontal: Spacing.lg, paddingVertical: 14, backgroundColor: Colors.surface },
  selectorValue: { fontSize: Typography.base, color: Colors.text, fontWeight: '600' },
  selectorPlaceholder: { fontSize: Typography.base, color: Colors.textLight },
  selectorArrow: { fontSize: 14, color: Colors.textSecondary },
  dropdown: { backgroundColor: Colors.surface, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.border, marginTop: 4, ...Shadows.md },
  dropdownList: { maxHeight: 200 },
  dropdownItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: Spacing.lg, paddingVertical: 12 },
  dropdownItemActive: { backgroundColor: '#000' },
  dropdownItemText: { fontSize: Typography.sm, color: Colors.text, fontWeight: '500' },
  dropdownItemTextActive: { color: '#fff', fontWeight: '700' },
  dropdownItemMeta: { fontSize: Typography.xs, color: Colors.textSecondary },
  submitBtn: { backgroundColor: '#000', borderRadius: Radius.md, paddingVertical: 16, alignItems: 'center', marginTop: Spacing['2xl'], ...Shadows.md },
  submitBtnDisabled: { opacity: 0.55 },
  submitBtnText: { color: '#fff', fontSize: Typography.base, fontWeight: '700' },
  deleteBtn: { backgroundColor: '#fff', borderRadius: Radius.md, paddingVertical: 16, alignItems: 'center', marginTop: Spacing.md, borderWidth: 2, borderColor: '#ef4444' },
  deleteBtnText: { color: '#ef4444', fontSize: Typography.base, fontWeight: '700' },
});
