// Design System aligned with Xnote Web (TailwindCSS monochrome)
// Matches: bg-white/dark:bg-gray-800, border-2 border-gray-200, shadow-2xl, rounded-2xl

export const Colors = {
  // Core palette — matches web's Tailwind gray scale
  primary: '#000000',
  primaryLight: '#1f2937',       // gray-800
  secondary: '#6b7280',          // gray-500
  background: '#f3f4f6',         // gray-100
  surface: '#ffffff',
  surfaceAlt: '#f9fafb',         // gray-50
  border: '#e5e7eb',             // gray-200
  borderDark: '#d1d5db',         // gray-300
  borderStrong: '#9ca3af',       // gray-400

  // Text — matches web's text-gray-900 / text-gray-600 / text-gray-400
  text: '#111827',               // gray-900
  textSecondary: '#6b7280',      // gray-500
  textLight: '#9ca3af',          // gray-400

  // Semantic
  success: '#10b981',            // emerald-500
  warning: '#f59e0b',            // amber-500
  error: '#ef4444',              // red-500
  info: '#3b82f6',               // blue-500

  // Attendance
  present: '#10b981',
  absent: '#ef4444',
  late: '#f59e0b',
  excused: '#6b7280',

  // Glass effect
  glass: 'rgba(255,255,255,0.85)',
  glassDark: 'rgba(255,255,255,0.92)',
};

export const Typography = {
  xs: 11,
  sm: 13,
  base: 15,
  lg: 17,
  xl: 20,
  '2xl': 24,
  '3xl': 30,
  '4xl': 36,
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  '2xl': 32,
  '3xl': 48,
};

export const Radius = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 20,
  '2xl': 24,         // matches web's rounded-2xl
  full: 9999,
};

// Consistent shadow presets — matches web's shadow-lg / shadow-2xl
export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 12,
  },
};
