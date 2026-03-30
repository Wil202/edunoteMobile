import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../context/AuthContext';
import { Colors, Typography } from '../theme';

import LoginScreen from '../screens/LoginScreen';
import DashboardScreen from '../screens/DashboardScreen';
import GradesScreen from '../screens/GradesScreen';
import StudentsScreen from '../screens/StudentsScreen';
import AttendanceScreen from '../screens/AttendanceScreen';
import HomeworkScreen from '../screens/HomeworkScreen';
import NotificationsScreen from '../screens/NotificationsScreen';
import ProfileScreen from '../screens/ProfileScreen';

// Detail screens
import StudentDetailScreen from '../screens/StudentDetailScreen';
import GradeDetailScreen from '../screens/GradeDetailScreen';
import HomeworkDetailScreen from '../screens/HomeworkDetailScreen';

// CRUD screens
import AddGradeScreen from '../screens/AddGradeScreen';
import AddStudentScreen from '../screens/AddStudentScreen';
import AddHomeworkScreen from '../screens/AddHomeworkScreen';
import AddAttendanceScreen from '../screens/AddAttendanceScreen';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// ── Shared header style ───────────────────────────────────────────────────────
const screenHeaderOptions = {
  headerStyle: {
    backgroundColor: Colors.surface,
    elevation: 0,
    shadowOpacity: 0,
    borderBottomWidth: 2,
    borderBottomColor: Colors.border,
  },
  headerTitleStyle: {
    fontWeight: '800' as const,
    fontSize: Typography.lg,
    color: Colors.text,
  },
  headerShadowVisible: false,
  headerTintColor: Colors.text,
  headerBackTitleVisible: false,
};

function MainTabs() {
  const { isAdmin, isTeacher } = useAuth();
  const showStudents = isAdmin() || isTeacher();

  return (
    <Tab.Navigator
      screenOptions={{
        ...screenHeaderOptions,
        tabBarStyle: {
          backgroundColor: Colors.surface,
          borderTopColor: Colors.border,
          borderTopWidth: 2,
          paddingBottom: 4,
          paddingTop: 4,
          height: 60,
        },
        tabBarActiveTintColor: '#000',
        tabBarInactiveTintColor: Colors.textLight,
        tabBarLabelStyle: {
          fontSize: 11, fontWeight: '700', letterSpacing: 0.2,
        },
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          title: 'Tableau de bord',
          tabBarLabel: 'Accueil',
          tabBarIcon: ({ color, size }) => <Ionicons name="grid-outline" size={size} color={color} />,
        }}
      />

      {showStudents && (
        <Tab.Screen
          name="Students"
          component={StudentsScreen}
          options={{
            title: 'Élèves',
            tabBarLabel: 'Élèves',
            tabBarIcon: ({ color, size }) => <Ionicons name="people-outline" size={size} color={color} />,
          }}
        />
      )}

      <Tab.Screen
        name="Grades"
        component={GradesScreen}
        options={{
          title: 'Notes',
          tabBarLabel: 'Notes',
          tabBarIcon: ({ color, size }) => <Ionicons name="document-text-outline" size={size} color={color} />,
        }}
      />

      <Tab.Screen
        name="Attendance"
        component={AttendanceScreen}
        options={{
          title: 'Présences',
          tabBarLabel: 'Présences',
          tabBarIcon: ({ color, size }) => <Ionicons name="calendar-outline" size={size} color={color} />,
        }}
      />

      <Tab.Screen
        name="Homework"
        component={HomeworkScreen}
        options={{
          title: 'Devoirs',
          tabBarLabel: 'Devoirs',
          tabBarIcon: ({ color, size }) => <Ionicons name="book-outline" size={size} color={color} />,
        }}
      />

      <Tab.Screen
        name="Notifications"
        component={NotificationsScreen}
        options={{
          title: 'Notifications',
          tabBarLabel: 'Notifs',
          tabBarIcon: ({ color, size }) => <Ionicons name="notifications-outline" size={size} color={color} />,
        }}
      />

      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: 'Mon profil',
          tabBarLabel: 'Profil',
          tabBarIcon: ({ color, size }) => <Ionicons name="person-outline" size={size} color={color} />,
        }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.background }}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
        {isAuthenticated ? (
          <>
            <Stack.Screen name="Main" component={MainTabs} />

            {/* Detail Screens */}
            <Stack.Screen
              name="StudentDetail"
              component={StudentDetailScreen}
              options={{ headerShown: true, title: 'Détail élève', ...screenHeaderOptions }}
            />
            <Stack.Screen
              name="GradeDetail"
              component={GradeDetailScreen}
              options={{ headerShown: true, title: 'Détail note', ...screenHeaderOptions }}
            />
            <Stack.Screen
              name="HomeworkDetail"
              component={HomeworkDetailScreen}
              options={{ headerShown: true, title: 'Détail devoir', ...screenHeaderOptions }}
            />

            {/* CRUD Screens */}
            <Stack.Screen
              name="AddGrade"
              component={AddGradeScreen}
              options={{ headerShown: true, title: 'Nouvelle note', ...screenHeaderOptions, animation: 'slide_from_bottom' }}
            />
            <Stack.Screen
              name="AddStudent"
              component={AddStudentScreen}
              options={{ headerShown: true, title: 'Nouvel élève', ...screenHeaderOptions, animation: 'slide_from_bottom' }}
            />
            <Stack.Screen
              name="AddHomework"
              component={AddHomeworkScreen}
              options={{ headerShown: true, title: 'Nouveau devoir', ...screenHeaderOptions, animation: 'slide_from_bottom' }}
            />
            <Stack.Screen
              name="AddAttendance"
              component={AddAttendanceScreen}
              options={{ headerShown: true, title: 'Nouvelle présence', ...screenHeaderOptions, animation: 'slide_from_bottom' }}
            />
          </>
        ) : (
          <Stack.Screen name="Login" component={LoginScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
