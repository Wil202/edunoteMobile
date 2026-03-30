export function formatDate(dateStr: string, short = false): string {
  try {
    const date = new Date(dateStr);
    if (short) {
      return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
    }
    return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
  } catch {
    return dateStr;
  }
}

export function formatDateTime(dateStr: string): string {
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateStr;
  }
}

export function getInitials(firstName?: string, lastName?: string): string {
  const f = firstName?.[0]?.toUpperCase() ?? '';
  const l = lastName?.[0]?.toUpperCase() ?? '';
  return f + l || '?';
}

export function getGradeColor(value: number): string {
  if (value >= 15) return '#000000';
  if (value >= 10) return '#374151';
  return '#ef4444';
}

export function getAppreciation(value: number): string {
  if (value >= 16) return 'Excellent';
  if (value >= 14) return 'Très bien';
  if (value >= 12) return 'Bien';
  if (value >= 10) return 'Assez bien';
  if (value >= 8) return 'Passable';
  return 'Insuffisant';
}

export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    present: 'Présent',
    absent: 'Absent',
    late: 'Retard',
    excused: 'Excusé',
  };
  return labels[status] ?? status;
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    present: '#10b981',
    absent: '#ef4444',
    late: '#f59e0b',
    excused: '#6b7280',
  };
  return colors[status] ?? '#6b7280';
}

export function getNotifIcon(type: string): string {
  const icons: Record<string, string> = {
    grade: '📊',
    homework: '📚',
    absence: '📅',
    correction: '✏️',
    system: '🔔',
  };
  return icons[type] ?? '🔔';
}
