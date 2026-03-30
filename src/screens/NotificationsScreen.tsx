import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl, TouchableOpacity, Alert } from 'react-native';
import { API } from '../api/client';
import { Notification, HydraCollection } from '../types';
import { Colors, Typography, Spacing, Radius, Shadows } from '../theme';
import { LoadingScreen, EmptyState } from '../components';
import { formatDateTime, getNotifIcon } from '../utils/format';

function NotifCard({
  item,
  onMarkRead,
}: {
  item: Notification;
  onMarkRead: (id: number) => void;
}) {
  const typeColors: Record<string, string> = {
    grade: '#10b981',
    homework: '#3b82f6',
    absence: '#ef4444',
    correction: '#f59e0b',
    system: '#6b7280',
  };
  const color = typeColors[item.type] ?? Colors.secondary;

  return (
    <TouchableOpacity
      style={[styles.card, !item.isRead && styles.cardUnread]}
      onPress={() => !item.isRead && onMarkRead(item.id)}
      activeOpacity={0.8}
    >
      <View style={[styles.iconCircle, { backgroundColor: '#f3f4f6' }]}>
        <Text style={styles.icon}>{getNotifIcon(item.type)}</Text>
      </View>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.title, !item.isRead && styles.titleUnread]} numberOfLines={1}>
            {item.title}
          </Text>
          {!item.isRead && (
            <View style={styles.newBadge}>
              <Text style={styles.newBadgeText}>Nouveau</Text>
            </View>
          )}
        </View>
        <Text style={styles.message} numberOfLines={3}>{item.message}</Text>
        <Text style={styles.date}>{formatDateTime(item.createdAt)}</Text>
      </View>
    </TouchableOpacity>
  );
}

export default function NotificationsScreen() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [total, setTotal] = useState(0);
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await API.get<HydraCollection<Notification>>(
        '/api/notifications?order%5BcreatedAt%5D=desc&itemsPerPage=30'
      );
      setNotifications(res['hydra:member'] ?? []);
      setTotal(res['hydra:totalItems']);
    } catch {}
    setIsLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  async function markAsRead(id: number) {
    try {
      await API.patch(`/api/notifications/${id}`, { isRead: true });
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    } catch {
      Alert.alert('Erreur', 'Impossible de marquer comme lu.');
    }
  }

  async function markAllRead() {
    const unread = notifications.filter(n => !n.isRead);
    if (unread.length === 0) return;
    try {
      await Promise.allSettled(unread.map(n => API.patch(`/api/notifications/${n.id}`, { isRead: true })));
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch {}
  }

  const onRefresh = () => { setRefreshing(true); load(); };

  const displayed = showUnreadOnly ? notifications.filter(n => !n.isRead) : notifications;
  const unreadCount = notifications.filter(n => !n.isRead).length;

  if (isLoading) return <LoadingScreen />;

  return (
    <View style={styles.container}>
      {/* Toolbar — matches web notification dropdown header */}
      <View style={styles.toolbar}>
        <TouchableOpacity
          style={[styles.filterBtn, showUnreadOnly && styles.filterBtnActive]}
          onPress={() => setShowUnreadOnly(!showUnreadOnly)}
        >
          <Text style={[styles.filterBtnText, showUnreadOnly && styles.filterBtnTextActive]}>
            Non lus {unreadCount > 0 ? `(${unreadCount})` : ''}
          </Text>
        </TouchableOpacity>
        {unreadCount > 0 && (
          <TouchableOpacity style={styles.markAllBtn} onPress={markAllRead}>
            <Text style={styles.markAllText}>✓ Tout marquer lu</Text>
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.countText}>{displayed.length} notification{displayed.length > 1 ? 's' : ''}</Text>

      <FlatList
        data={displayed}
        keyExtractor={item => String(item.id)}
        renderItem={({ item }) => <NotifCard item={item} onMarkRead={markAsRead} />}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        ListEmptyComponent={
          <EmptyState
            icon="🔔"
            title="Aucune notification"
            subtitle={showUnreadOnly ? 'Vous avez lu toutes vos notifications.' : 'Vos notifications apparaîtront ici.'}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },

  toolbar: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
    backgroundColor: Colors.surface, borderBottomWidth: 2, borderBottomColor: Colors.border,
  },
  filterBtn: {
    paddingHorizontal: Spacing.md, paddingVertical: 7,
    borderRadius: Radius.full, borderWidth: 1.5, borderColor: Colors.border,
  },
  filterBtnActive: { backgroundColor: '#000', borderColor: '#000' },
  filterBtnText: { fontSize: Typography.xs, color: Colors.textSecondary, fontWeight: '600' },
  filterBtnTextActive: { color: '#fff', fontWeight: '700' },
  markAllBtn: {
    paddingHorizontal: Spacing.md, paddingVertical: 6,
    backgroundColor: '#eff6ff', borderRadius: Radius.md,
  },
  markAllText: { fontSize: Typography.xs, color: '#3b82f6', fontWeight: '700' },

  countText: { fontSize: Typography.xs, color: Colors.textSecondary, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, fontWeight: '600' },
  list: { paddingHorizontal: Spacing.lg, paddingBottom: 40 },

  card: {
    flexDirection: 'row', alignItems: 'flex-start',
    backgroundColor: Colors.surface, borderRadius: Radius.xl,
    padding: Spacing.lg, marginBottom: Spacing.sm,
    borderWidth: 1, borderColor: Colors.border,
    ...Shadows.sm,
  },
  cardUnread: { borderLeftWidth: 4, borderLeftColor: '#3b82f6' },
  iconCircle: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginRight: Spacing.md, flexShrink: 0 },
  icon: { fontSize: 20 },
  content: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  title: { fontSize: Typography.sm, fontWeight: '500', color: Colors.textSecondary, flex: 1 },
  titleUnread: { fontWeight: '800', color: Colors.text },
  newBadge: { backgroundColor: '#3b82f6', paddingHorizontal: 8, paddingVertical: 2, borderRadius: Radius.full, marginLeft: 6, flexShrink: 0 },
  newBadgeText: { fontSize: 10, color: '#fff', fontWeight: '700' },
  message: { fontSize: Typography.sm, color: Colors.textSecondary, lineHeight: 19, marginBottom: 4 },
  date: { fontSize: Typography.xs, color: Colors.textLight, fontWeight: '500' },
});
