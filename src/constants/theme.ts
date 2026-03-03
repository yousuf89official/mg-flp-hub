// MG Motor Brand Theme — Premium Design System
// Official MG red: #AE030E | Dark navy: #0D0D1A | Silver accent: #C0C0C0

export const Colors = {
  // Brand
  primary: '#AE030E',
  primaryDark: '#8A020B',
  primaryLight: '#D41920',
  primarySoft: 'rgba(174,3,14,0.08)',
  secondary: '#0D0D1A',
  secondaryLight: '#1A1A2E',
  accent: '#C0C0C0',
  accentGold: '#D4AF37',

  // Backgrounds
  background: '#F5F5F7',
  surface: '#FFFFFF',
  surfaceElevated: '#FAFAFA',
  surfaceDark: '#111118',

  // Text
  text: '#0D0D1A',
  textSecondary: '#6B7280',
  textLight: '#9CA3AF',
  textOnPrimary: '#FFFFFF',
  textOnDark: '#EAEAEF',

  // Borders
  border: '#E5E7EB',
  borderLight: '#F3F4F6',

  // Status
  success: '#059669',
  successLight: '#D1FAE5',
  warning: '#D97706',
  warningLight: '#FEF3C7',
  error: '#DC2626',
  errorLight: '#FEE2E2',
  info: '#2563EB',
  infoLight: '#DBEAFE',

  // Medals
  gold: '#D4AF37',
  silver: '#AAA9AD',
  bronze: '#CD7F32',

  // Overlay
  overlay: 'rgba(0,0,0,0.6)',
  overlayLight: 'rgba(0,0,0,0.3)',

  // Glass
  glass: 'rgba(255,255,255,0.08)',
  glassBorder: 'rgba(255,255,255,0.12)',
  glassDark: 'rgba(0,0,0,0.3)',
} as const;

export const Gradients = {
  primary: ['#AE030E', '#D41920'] as [string, string],
  primaryDark: ['#8A020B', '#AE030E'] as [string, string],
  dark: ['#0D0D1A', '#1A1A2E'] as [string, string],
  darkReverse: ['#1A1A2E', '#0D0D1A'] as [string, string],
  gold: ['#D4AF37', '#F5D060'] as [string, string],
  silver: ['#AAA9AD', '#D0D0D2'] as [string, string],
  surface: ['#FFFFFF', '#F5F5F7'] as [string, string],
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  xxxxl: 40,
} as const;

export const FontSize = {
  xs: 10,
  sm: 12,
  md: 14,
  lg: 16,
  xl: 18,
  xxl: 22,
  xxxl: 28,
  hero: 34,
  display: 42,
} as const;

export const BorderRadius = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 20,
  xxl: 28,
  full: 999,
} as const;

export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 10,
  },
  glow: {
    shadowColor: '#AE030E',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
} as const;

export const AnimationDuration = {
  fast: 150,
  normal: 300,
  slow: 500,
  entrance: 400,
} as const;

export const PillarColors = {
  connection: { bg: '#EFF6FF', text: '#2563EB', accent: '#3B82F6', emoji: '🤝', label: 'One Connection' },
  purpose: { bg: '#F5F3FF', text: '#7C3AED', accent: '#8B5CF6', emoji: '🎯', label: 'One Purpose' },
  culture: { bg: '#ECFDF5', text: '#059669', accent: '#10B981', emoji: '🌍', label: 'One Culture' },
} as const;

export const FunnelColors = {
  awareness: { bg: '#EFF6FF', text: '#2563EB', label: 'Awareness' },
  consideration: { bg: '#FEF3C7', text: '#D97706', label: 'Consideration' },
  purchase: { bg: '#D1FAE5', text: '#059669', label: 'Purchase' },
} as const;

export const StatusColors = {
  assigned: { bg: '#F3F4F6', text: '#6B7280', label: 'Assigned' },
  in_progress: { bg: '#DBEAFE', text: '#2563EB', label: 'In Progress' },
  submitted: { bg: '#FEF3C7', text: '#D97706', label: 'Submitted' },
  approved: { bg: '#D1FAE5', text: '#059669', label: 'Approved' },
  rejected: { bg: '#FEE2E2', text: '#DC2626', label: 'Rejected' },
  pending: { bg: '#FEF3C7', text: '#D97706', label: 'Pending Review' },
} as const;
