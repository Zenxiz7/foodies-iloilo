export const LightColors = {
  // Clean Yellow-Themed Minimalist Light Palette
  bg: '#FFFDF2',
  bgElevated: '#FFF7CE',
  bgCard: '#FFFFFF',
  bgCardHover: '#FFF9DB',
  bgModal: '#FFFFFF',

  // Warm Banana-Yellow accents (minimalist & cohesive)
  neonYellow: '#FFD93B',
  neonYellowBright: '#FFE866',
  neonYellowSoft: '#9A7400',
  neonYellowDim: '#FFF4BC',
  neonYellowBorder: 'rgba(226, 182, 16, 0.38)',
  neonYellowGlow: 'rgba(255, 217, 59, 0.28)',
  neonYellowDeep: '#FFDF4D',

  // Subtle accents
  denimStitch: 'rgba(204, 158, 0, 0.34)',
  denimSoft: '#FFF2A6',
  goggleSilver: 'rgba(180, 168, 128, 0.35)',
  timBear: '#B87645',

  // Soft complementary accents
  margoTeal: '#1E8A96',
  margoPlum: '#A1466E',
  edithPink: '#D94B8C',
  edithStripe: '#B83D74',
  agnesLavender: '#7C5CE0',
  agnesPeach: '#D97B38',

  // Crisp espresso-ink text
  textPrimary: '#1A170D',
  textSecondary: '#554E36',
  textMuted: '#867D5E',
  textOnYellow: '#1A170D',

  // Borders & Dividers
  border: 'rgba(180, 150, 30, 0.16)',
  borderLight: 'rgba(180, 150, 30, 0.28)',

  // High-contrast Spicy / Mild / Shrimp badges
  gfSafe: '#15803D',
  gfSafeBg: '#E3F8EC',
  gfSafeBorder: 'rgba(21, 128, 61, 0.35)',

  mildSpice: '#B45309',
  mildSpiceBg: '#FEF0C7',
  mildSpiceBorder: 'rgba(180, 83, 9, 0.36)',

  spicy: '#BE123C',
  spicyBg: '#FFE2E7',
  spicyBorder: 'rgba(190, 18, 60, 0.36)',

  shrimp: '#C2410C',
  shrimpBg: '#FFF0E6',
  shrimpBorder: 'rgba(234, 88, 12, 0.38)',

  // Heart / Favorite
  heart: '#E11D62',
  heartBg: '#FFE2EC',

  // Tab bar & surfaces
  tabBarBg: 'rgba(255, 255, 255, 0.96)',
  tabBarBorder: 'rgba(226, 182, 16, 0.42)',
  heroWashStart: '#FFE659',
  heroWashMid: '#FFF5BE',
  heroWashEnd: '#FFFDF2',
  bannerGradStart: '#FFF199',
  bannerGradEnd: '#FFFBE0',
  cardTint: '#FFFDF5',
  modalBackdrop: 'rgba(24, 21, 12, 0.52)',
  inputBg: '#FFFDF5',
  closeBtnBg: 'rgba(255, 255, 255, 0.88)',
};

export const DarkColors: typeof LightColors = {
  // Sleek Yellow-Neon Minimalist Dark Palette
  bg: '#11110E',
  bgElevated: '#1C1B15',
  bgCard: '#1A1914',
  bgCardHover: '#24221A',
  bgModal: '#1A1914',

  // Soft Neon-Banana Yellow accents on dark obsidian
  neonYellow: '#FFE047',
  neonYellowBright: '#FFF08A',
  neonYellowSoft: '#FFE047',
  neonYellowDim: 'rgba(255, 224, 71, 0.14)',
  neonYellowBorder: 'rgba(255, 224, 71, 0.28)',
  neonYellowGlow: 'rgba(255, 224, 71, 0.20)',
  neonYellowDeep: '#F5CE28',

  // Subtle accents
  denimStitch: 'rgba(255, 224, 71, 0.26)',
  denimSoft: 'rgba(255, 224, 71, 0.16)',
  goggleSilver: 'rgba(255, 224, 71, 0.28)',
  timBear: '#D19363',

  // Soft complementary accents
  margoTeal: '#4CC3D1',
  margoPlum: '#D17AA2',
  edithPink: '#F472B6',
  edithStripe: '#F472B6',
  agnesLavender: '#A78BFA',
  agnesPeach: '#FDBA74',

  // Crisp warm ivory text on dark
  textPrimary: '#FAF8EE',
  textSecondary: '#C2B99E',
  textMuted: '#8B836B',
  textOnYellow: '#14120A',

  // Borders & Dividers
  border: 'rgba(255, 224, 71, 0.12)',
  borderLight: 'rgba(255, 224, 71, 0.22)',

  // High-contrast Spicy / Mild / Shrimp badges on dark
  gfSafe: '#4ADE80',
  gfSafeBg: 'rgba(34, 197, 94, 0.16)',
  gfSafeBorder: 'rgba(74, 222, 128, 0.35)',

  mildSpice: '#FBBF24',
  mildSpiceBg: 'rgba(245, 158, 11, 0.18)',
  mildSpiceBorder: 'rgba(251, 191, 36, 0.36)',

  spicy: '#FB7185',
  spicyBg: 'rgba(244, 63, 94, 0.18)',
  spicyBorder: 'rgba(251, 113, 133, 0.38)',

  shrimp: '#FB923C',
  shrimpBg: 'rgba(249, 115, 22, 0.18)',
  shrimpBorder: 'rgba(251, 146, 60, 0.38)',

  // Heart / Favorite
  heart: '#FB7185',
  heartBg: 'rgba(244, 63, 94, 0.18)',

  // Tab bar & surfaces
  tabBarBg: 'rgba(26, 25, 20, 0.96)',
  tabBarBorder: 'rgba(255, 224, 71, 0.30)',
  heroWashStart: '#2A250C',
  heroWashMid: '#19170F',
  heroWashEnd: '#11110E',
  bannerGradStart: '#262312',
  bannerGradEnd: '#1C1B15',
  cardTint: '#222018',
  modalBackdrop: 'rgba(0, 0, 0, 0.72)',
  inputBg: '#232119',
  closeBtnBg: 'rgba(255, 255, 255, 0.10)',
};

export type ThemeColors = typeof LightColors;

// Backwards-compatible default export for static data files (e.g. categories.ts)
export const Colors = LightColors;

export const getShadows = (isDark: boolean) => ({
  neonSoft: {
    shadowColor: isDark ? '#000000' : '#9C7D00',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: isDark ? 0.42 : 0.12,
    shadowRadius: 10,
    elevation: 4,
  },
  card: {
    shadowColor: isDark ? '#000000' : '#7A6300',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: isDark ? 0.34 : 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
});

export const Shadows = getShadows(false);
