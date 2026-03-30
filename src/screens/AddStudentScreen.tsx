import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TextInput, TouchableOpacity,
  Alert, ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { API } from '../api/client';
import { Student, School, HydraCollection } from '../types';
import { Colors, Typography, Spacing, Radius, Shadows } from '../theme';

export default function AddStudentScreen() {
  const navigation = useNavigation();
  const route = useRoute<any>();
  const editStudent: Student | undefined = route.params?.editStudent;
  const isEditMode = !!editStudent;

  const [schools, setSchools] = useState<School[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [gender, setGender] = useState<'M' | 'F'>('M');
  const [birthDate, setBirthDate] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [selectedSchool, setSelectedSchool] = useState<number | null>(null);
  const [showSchoolPicker, setShowSchoolPicker] = useState(false);

  useEffect(() => {
    navigation.setOptions({ title: isEditMode ? "Modifier l'élève" : 'Nouvel élève' });
    loadData();
  }, []);

  // Pre-fill in edit mode
  useEffect(() => {
    if (editStudent) {
      setFirstName(editStudent.firstName || '');
      setLastName(editStudent.lastName || '');
      setGender((editStudent.gender as 'M' | 'F') || 'M');
      setBirthDate(editStudent.birthDate ? editStudent.birthDate.split('T')[0] : '');
      setEmail(editStudent.email || '');
      setPhone(editStudent.phone || '');
      setAddress(editStudent.address || '');
      const schoolObj = typeof editStudent.schoolClass === 'object' ? editStudent.schoolClass : null;
      if (schoolObj?.id) setSelectedSchool(schoolObj.id);
    }
  }, [editStudent]);

  async function loadData() {
    try {
      const res = await API.get<HydraCollection<School>>('/api/schools?itemsPerPage=50');
      setSchools(res['hydra:member'] ?? []);
    } catch {}
    setLoadingData(false);
  }

  const selectedSchoolObj = schools.find(s => s.id === selectedSchool);

  async function handleSubmit() {
    if (!firstName.trim() || !lastName.trim() || !birthDate.trim() || !selectedSchool) {
      Alert.alert('Champs requis', 'Prénom, nom, date de naissance et classe sont obligatoires.');
      return;
    }
    setIsSubmitting(true);
    try {
      const body = {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        gender,
        birthDate,
        email: email || null,
        phone: phone || null,
        address: address || null,
        schoolClass: `/api/schools/${selectedSchool}`,
        isActive: true,
      };

      if (isEditMode) {
        await API.put(`/api/students/${editStudent!.id}`, body);
        Alert.alert('Succès ✅', "L'élève a été modifié.", [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        await API.post('/api/students', body);
        Alert.alert('Succès ✅', "L'élève a été ajouté.", [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      }
    } catch {} finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete() {
    Alert.alert(
      "Supprimer l'élève",
      "Êtes-vous sûr ? Toutes les notes et présences associées seront affectées.",
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer', style: 'destructive',
          onPress: async () => {
            setIsSubmitting(true);
            try {
              await API.delete(`/api/students/${editStudent!.id}`);
              Alert.alert('Supprimé', "L'élève a été supprimé.", [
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
      <Text style={styles.label}>Prénom *</Text>
      <TextInput style={styles.input} placeholder="Prénom" placeholderTextColor={Colors.textLight} value={firstName} onChangeText={setFirstName} />

      <Text style={styles.label}>Nom *</Text>
      <TextInput style={styles.input} placeholder="Nom" placeholderTextColor={Colors.textLight} value={lastName} onChangeText={setLastName} />

      <Text style={styles.label}>Genre *</Text>
      <View style={styles.chipRow}>
        {(['M', 'F'] as const).map(g => (
          <TouchableOpacity key={g} style={[styles.chip, gender === g && styles.chipActive]} onPress={() => setGender(g)}>
            <Text style={[styles.chipText, gender === g && styles.chipTextActive]}>
              {g === 'M' ? '👨 Masculin' : '👩 Féminin'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.label}>Date de naissance * (AAAA-MM-JJ)</Text>
      <TextInput style={styles.input} placeholder="2010-05-15" placeholderTextColor={Colors.textLight} value={birthDate} onChangeText={setBirthDate} />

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
              <TouchableOpacity
                key={s.id}
                style={[styles.dropdownItem, selectedSchool === s.id && styles.dropdownItemActive]}
                onPress={() => { setSelectedSchool(s.id); setShowSchoolPicker(false); }}
              >
                <Text style={[styles.dropdownItemText, selectedSchool === s.id && styles.dropdownItemTextActive]}>
                  {s.name}
                </Text>
                <Text style={styles.dropdownItemMeta}>{s.level}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      <Text style={styles.label}>Email (optionnel)</Text>
      <TextInput style={styles.input} placeholder="email@example.com" placeholderTextColor={Colors.textLight} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />

      <Text style={styles.label}>Téléphone (optionnel)</Text>
      <TextInput style={styles.input} placeholder="06 12 34 56 78" placeholderTextColor={Colors.textLight} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />

      <Text style={styles.label}>Adresse (optionnel)</Text>
      <TextInput style={[styles.input, styles.textArea]} placeholder="Adresse complète..." placeholderTextColor={Colors.textLight} value={address} onChangeText={setAddress} multiline numberOfLines={3} />

      <TouchableOpacity style={[styles.submitBtn, isSubmitting && styles.submitBtnDisabled]} onPress={handleSubmit} disabled={isSubmitting} activeOpacity={0.85}>
        {isSubmitting ? <ActivityIndicator color="#fff" size="small" /> : (
          <Text style={styles.submitBtnText}>{isEditMode ? "✏️ Modifier l'élève" : "✅ Enregistrer l'élève"}</Text>
        )}
      </TouchableOpacity>

      {isEditMode && (
        <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete} activeOpacity={0.85}>
          <Text style={styles.deleteBtnText}>🗑️ Supprimer l'élève</Text>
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
  textArea: { minHeight: 80, textAlignVertical: 'top' },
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
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  chip: { paddingHorizontal: Spacing.lg, paddingVertical: 10, borderRadius: Radius.full, backgroundColor: Colors.surface, borderWidth: 1.5, borderColor: Colors.border },
  chipActive: { backgroundColor: '#000', borderColor: '#000' },
  chipText: { fontSize: Typography.sm, color: Colors.textSecondary, fontWeight: '600' },
  chipTextActive: { color: '#fff', fontWeight: '700' },
  submitBtn: { backgroundColor: '#000', borderRadius: Radius.md, paddingVertical: 16, alignItems: 'center', marginTop: Spacing['2xl'], ...Shadows.md },
  submitBtnDisabled: { opacity: 0.55 },
  submitBtnText: { color: '#fff', fontSize: Typography.base, fontWeight: '700' },
  deleteBtn: { backgroundColor: '#fff', borderRadius: Radius.md, paddingVertical: 16, alignItems: 'center', marginTop: Spacing.md, borderWidth: 2, borderColor: '#ef4444' },
  deleteBtnText: { color: '#ef4444', fontSize: Typography.base, fontWeight: '700' },
});
