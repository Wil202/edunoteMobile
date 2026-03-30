# 📱 EDUNOTE Mobile

> **Application mobile officielle du Système de Gestion Scolaire EDUNOTE**
> Développée avec React Native & Expo — Wilfried © 2026

---

## 🎯 Présentation

**EDUNOTE Mobile** est l'application mobile compagnon de la plateforme web EDUNOTE, un système de gestion scolaire complet permettant aux établissements d'enseignement de gérer élèves, notes, présences, devoirs et notifications — le tout depuis un smartphone.

L'application est construite avec **React Native** et **Expo**, connectée au backend **Symfony/API Platform** via une API REST sécurisée par **JWT**. Elle reproduit fidèlement l'expérience web sur iOS et Android.

---

## ✨ Fonctionnalités

### 🔐 Authentification
- Connexion sécurisée par token JWT
- Gestion automatique de l'expiration de session
- Persistance de la session (AsyncStorage)
- Déconnexion depuis n'importe quel écran

### 👥 Gestion des Rôles
| Rôle | Accès |
|------|-------|
| 🛡️ Admin | Accès complet — gestion élèves, notes, présences, devoirs |
| 👨‍🏫 Professeur | Notes, présences, devoirs de ses classes |
| 🎓 Élève | Consultation de ses propres notes, devoirs, absences |
| 👨‍👩‍👧 Parent | Suivi du profil scolaire de son enfant |

### 📊 Tableau de Bord
- Statistiques en temps réel (élèves, notes, notifications non lues)
- Notes récentes avec badge de valeur
- Notifications récentes avec indicateur de lecture
- Données adaptées selon le rôle de l'utilisateur connecté
- Pull-to-refresh pour actualiser

### 📝 Gestion des Notes
- Liste complète des notes avec filtres
- Détail d'une note (élève, matière, type d'examen, date)
- Ajout de note (Admin/Professeur)
- Code couleur selon la valeur

### 👤 Gestion des Élèves
- Liste paginée avec recherche en temps réel
- Fiche détaillée de chaque élève
- Ajout d'un nouvel élève (Admin)
- Indicateur actif/inactif

### 📅 Gestion des Présences
- Suivi des présences par élève et par date
- Statuts : Présent ✓, Absent ✗, Retard ⏰, Excusé 📝
- Ajout d'une présence (Admin/Professeur)

### 📚 Gestion des Devoirs
- Liste avec filtres : Tous / En cours / Expirés
- Indicateur de délai (aujourd'hui, dans X jours, expiré)
- Barre d'accent rouge pour les devoirs expirés
- Détail complet + ajout (Admin/Professeur)

### 🔔 Notifications
- Liste complète avec filtrage non lus
- Marquer comme lu (individuel ou tout marquer)
- Badge bleu "Nouveau" pour les non lues
- Bordure bleue distincte pour les non lues

### 👤 Profil
- Informations personnelles de l'utilisateur connecté
- Affichage du rôle et des permissions
- Déconnexion sécurisée

---

## 🏗️ Architecture Technique

```
XnoteMobile/
├── App.tsx                     # Point d'entrée
├── index.ts                    # Enregistrement de l'app
├── src/
│   ├── api/
│   │   └── client.ts           # Client HTTP (fetch + JWT)
│   ├── config.ts               # Configuration (API URL, etc.)
│   ├── context/
│   │   └── AuthContext.tsx     # Contexte d'authentification global
│   ├── navigation/
│   │   └── AppNavigator.tsx    # Navigation (Stack + Bottom Tabs)
│   ├── screens/
│   │   ├── LoginScreen.tsx
│   │   ├── DashboardScreen.tsx
│   │   ├── GradesScreen.tsx
│   │   ├── GradeDetailScreen.tsx
│   │   ├── AddGradeScreen.tsx
│   │   ├── StudentsScreen.tsx
│   │   ├── StudentDetailScreen.tsx
│   │   ├── AddStudentScreen.tsx
│   │   ├── AttendanceScreen.tsx
│   │   ├── AddAttendanceScreen.tsx
│   │   ├── HomeworkScreen.tsx
│   │   ├── HomeworkDetailScreen.tsx
│   │   ├── AddHomeworkScreen.tsx
│   │   ├── NotificationsScreen.tsx
│   │   └── ProfileScreen.tsx
│   ├── components/
│   │   └── index.tsx           # Composants réutilisables (Card, Avatar, StatCard...)
│   ├── theme/
│   │   └── index.ts            # Système de design (couleurs, typographie, espacement)
│   ├── types/
│   │   └── index.ts            # Types TypeScript (Grade, Student, Notification...)
│   └── utils/
│       ├── format.ts           # Formatage dates, notes, initiales
│       ├── jwt.ts              # Décodage JWT
│       └── storage.ts          # Persistance AsyncStorage
```

---

## 🛠️ Stack Technologique

| Technologie | Version | Usage |
|-------------|---------|-------|
| React Native | 0.81.5 | Framework mobile cross-platform |
| Expo | ~54.0.0 | Toolchain & build system |
| TypeScript | ~5.9 | Typage statique |
| React Navigation | v7 | Navigation (Stack + Bottom Tabs) |
| Expo Vector Icons | v14 | Icônes (Ionicons) |
| AsyncStorage | 2.x | Persistance locale (token JWT) |
| React Native Gesture Handler | ~2.28 | Gestes tactiles |
| React Native Screens | ~4.16 | Optimisation navigation |
| React Native Safe Area Context | ~5.6 | Gestion des zones sûres (notch, etc.) |

---

## 🔌 Connexion avec le Backend

L'application se connecte à l'API REST **EDUNOTE Backend** (Symfony + API Platform).

### Authentification
```
POST /api/login_check
Body: { "username": "email", "password": "motdepasse" }
Response: { "token": "eyJ..." }
```

### Endpoints utilisés
| Endpoint | Méthode | Description |
|----------|---------|-------------|
| `/api/login_check` | POST | Authentification |
| `/api/grades` | GET/POST | Notes |
| `/api/students` | GET/POST | Élèves |
| `/api/attendances` | GET/POST | Présences |
| `/api/homeworks` | GET/POST | Devoirs |
| `/api/notifications` | GET/PATCH | Notifications |
| `/api/users/me` | GET | Profil utilisateur |

Toutes les requêtes (hors login) utilisent le header :
```
Authorization: Bearer <token>
```

---

## 🚀 Installation & Lancement

### Prérequis
- Node.js 18+ (via nvm recommandé)
- npm ou yarn
- Expo Go installé sur votre téléphone ([iOS](https://apps.apple.com/app/expo-go/id982107779) / [Android](https://play.google.com/store/apps/details?id=host.exp.exponent))

### 1. Cloner le projet
```bash
git clone https://github.com/Wil202/EdunoteMobile.git
cd EdunoteMobile
```

### 2. Installer les dépendances
```bash
npm install --legacy-peer-deps
```

### 3. Configurer l'API
Modifiez `src/config.ts` avec l'URL de votre backend :
```ts
export const Config = {
  API_BASE_URL: 'http://VOTRE_IP:8001',  // IP de votre serveur backend
};
```

### 4. Lancer l'application
```bash
REACT_NATIVE_PACKAGER_HOSTNAME=VOTRE_IP npx expo start --lan
```

Scannez le QR code avec **Expo Go** sur votre téléphone.

---

## 📱 Captures d'écran

| Login | Dashboard | Notes | Élèves |
|-------|-----------|-------|--------|
| Écran de connexion sécurisé avec sélection du rôle | Vue d'ensemble avec statistiques et activité récente | Liste des notes avec valeurs et détails | Annuaire des élèves avec recherche |

| Présences | Devoirs | Notifications | Profil |
|-----------|---------|---------------|--------|
| Suivi des présences par statut | Devoirs actifs et expirés | Centre de notifications avec badge | Informations utilisateur et déconnexion |

---

## 🎨 Design System

L'application suit rigoureusement le design de la version web EDUNOTE :

- **Palette** : Noir `#000`, Blanc `#fff`, Gris `#f3f4f6` / `#6b7280`
- **Accent rouge** pour les éléments expirés/urgents : `#ef4444`
- **Accent bleu** pour les notifications non lues : `#3b82f6`
- **Typographie** : Système natif avec hiérarchie claire (xs → 4xl)
- **Coins arrondis** : `md` (8px), `xl` (16px), `2xl` (20px), `full` (pill)
- **Ombres** : Légères pour les cartes, marquées pour les FAB
- **Navigation** : Bottom tabs + Stack avec animations fluides

---

## 🔒 Sécurité

- Tokens JWT stockés dans AsyncStorage (chiffré)
- Expiration automatique de session avec redirection vers Login
- Validation des champs avant envoi
- Requêtes HTTPS en production
- Permissions d'accès vérifiées côté serveur

---

## 👨‍💻 Auteur

**Wilfried**
Projet de fin d'études — Système de Gestion Scolaire EDUNOTE
© 2026 — Tous droits réservés

---

*Application mobile développée en complément de la plateforme web EDUNOTE, dans le cadre d'un projet de diplôme professionnel.*
