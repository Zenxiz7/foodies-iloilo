import React, { useMemo } from 'react';
import {
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { GreetingSound, PapoySound } from '../types';
import { ThemeColors, getShadows } from '../theme/colors';
import { useFoodies } from '../context/FoodiesContext';
import { SpringButton, useMinionPull } from './AnimatedPrimitives';

const MINION_BOB = require('../../assets/minions/minion-bob.png');

interface SettingsModalProps {
  visible: boolean;
  onClose: () => void;
}

const GREETING_OPTIONS: {
  id: GreetingSound;
  title: string;
  quote: string;
  subtitle: string;
}[] = [
  {
    id: 'hello',
    title: 'Hello',
    quote: '“Hello!”',
    subtitle: '1st Minion greeting from the clip',
  },
  {
    id: 'bello',
    title: 'Bello',
    quote: '“Bello!”',
    subtitle: '2nd Minion greeting from the clip',
  },
  {
    id: 'belooooo',
    title: 'BELOOOOO',
    quote: '“Beloooo!”',
    subtitle: '3rd Minion drawn-out Beloooo from the clip',
  },
];

const PAPOY_OPTIONS: {
  id: PapoySound;
  title: string;
  quote: string;
  subtitle: string;
}[] = [
  {
    id: 'papoy1',
    title: 'Papoy?',
    quote: '“Papoy?”',
    subtitle: '1st curious Minion Papoy from the clip',
  },
  {
    id: 'papoy2',
    title: 'Papoy!',
    quote: '“Papoy!”',
    subtitle: '2nd crisp Minion Papoy from the clip',
  },
  {
    id: 'papoy3',
    title: 'Ah! Papoy!',
    quote: '“Ah! Papoy!”',
    subtitle: '3rd excited Minion Ah! Papoy! from the clip',
  },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  visible,
  onClose,
}) => {
  const {
    colors,
    shadows,
    darkMode,
    toggleDarkMode,
    gfSafeOnly,
    toggleGfSafeOnly,
    greetingSound,
    setGreetingSound,
    papoySound,
    setPapoySound,
  } = useFoodies();
  const { soundEnabled, toggleSoundEnabled, playGreeting, playPapoy } = useMinionPull();
  const styles = useMemo(() => createStyles(colors, shadows), [colors, shadows]);

  const handleSelectGreeting = (sound: GreetingSound) => {
    setGreetingSound(sound);
    playGreeting(sound);
  };

  const handleSelectPapoy = (sound: PapoySound) => {
    setPapoySound(sound);
    playPapoy(sound);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          {/* Header */}
          <LinearGradient
            colors={[colors.bannerGradStart, colors.bannerGradEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.header}
          >
            <View style={styles.headerLeft}>
              <View style={styles.minionChip}>
                <Image source={MINION_BOB} style={styles.minionImg} resizeMode="contain" />
              </View>
              <View>
                <Text style={styles.title}>Foodies! Settings</Text>
                <Text style={styles.subtitle}>Minion voices & app style</Text>
              </View>
            </View>

            <SpringButton onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={18} color={colors.textPrimary} />
            </SpringButton>
          </LinearGradient>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.body}
          >
            {/* Greeting Sound Picker: Hello / Bello / BELOOOOO */}
            <View style={styles.section}>
              <View style={styles.sectionTitleRow}>
                <Ionicons name="musical-notes" size={16} color={colors.neonYellowSoft} />
                <Text style={styles.sectionTitle}>App Open & Belo! Voice</Text>
              </View>
              <Text style={styles.sectionHint}>
                Pick which Minion greeting plays when you open Foodies! or press the Belo! button:
              </Text>

              <View style={styles.optionsList}>
                {GREETING_OPTIONS.map((opt) => {
                  const selected = greetingSound === opt.id;
                  return (
                    <SpringButton
                      key={opt.id}
                      onPress={() => handleSelectGreeting(opt.id)}
                      sound={false}
                      style={[
                        styles.optionCard,
                        selected && styles.optionCardSelected,
                      ]}
                    >
                      <View style={styles.optionLeft}>
                        <View
                          style={[
                            styles.radioOuter,
                            selected && styles.radioOuterSelected,
                          ]}
                        >
                          {selected && <View style={styles.radioInner} />}
                        </View>
                        <View style={{ flex: 1 }}>
                          <View style={styles.optionNameRow}>
                            <Text style={styles.optionTitle}>{opt.title}</Text>
                            <Text style={styles.optionQuote}>{opt.quote}</Text>
                          </View>
                          <Text style={styles.optionSub}>{opt.subtitle}</Text>
                        </View>
                      </View>

                      <View
                        style={[
                          styles.playPill,
                          selected && styles.playPillSelected,
                        ]}
                      >
                        <Ionicons
                          name="volume-high"
                          size={14}
                          color={selected ? colors.textOnYellow : colors.neonYellowSoft}
                        />
                      </View>
                    </SpringButton>
                  );
                })}
              </View>
            </View>

            {/* Button Click Sound Picker: Papoy? / Papoy! / Ah! Papoy! */}
            <View style={styles.section}>
              <View style={styles.sectionTitleRow}>
                <Ionicons name="radio" size={16} color={colors.neonYellowSoft} />
                <Text style={styles.sectionTitle}>Button Click Voice (Papoy!)</Text>
              </View>
              <Text style={styles.sectionHint}>
                Pick which Minion Papoy sound plays when tapping buttons:
              </Text>

              <View style={styles.optionsList}>
                {PAPOY_OPTIONS.map((opt) => {
                  const selected = papoySound === opt.id;
                  return (
                    <SpringButton
                      key={opt.id}
                      onPress={() => handleSelectPapoy(opt.id)}
                      sound={false}
                      style={[
                        styles.optionCard,
                        selected && styles.optionCardSelected,
                      ]}
                    >
                      <View style={styles.optionLeft}>
                        <View
                          style={[
                            styles.radioOuter,
                            selected && styles.radioOuterSelected,
                          ]}
                        >
                          {selected && <View style={styles.radioInner} />}
                        </View>
                        <View style={{ flex: 1 }}>
                          <View style={styles.optionNameRow}>
                            <Text style={styles.optionTitle}>{opt.title}</Text>
                            <Text style={styles.optionQuote}>{opt.quote}</Text>
                          </View>
                          <Text style={styles.optionSub}>{opt.subtitle}</Text>
                        </View>
                      </View>

                      <View
                        style={[
                          styles.playPill,
                          selected && styles.playPillSelected,
                        ]}
                      >
                        <Ionicons
                          name="volume-high"
                          size={14}
                          color={selected ? colors.textOnYellow : colors.neonYellowSoft}
                        />
                      </View>
                    </SpringButton>
                  );
                })}
              </View>
            </View>

            {/* Quick Toggles */}
            <View style={styles.section}>
              <View style={styles.sectionTitleRow}>
                <Ionicons name="options" size={16} color={colors.neonYellowSoft} />
                <Text style={styles.sectionTitle}>Preferences</Text>
              </View>

              <SpringButton
                onPress={toggleSoundEnabled}
                sound={!soundEnabled}
                style={styles.prefRow}
              >
                <View style={styles.prefLeft}>
                  <Ionicons
                    name={soundEnabled ? 'volume-high-outline' : 'volume-mute-outline'}
                    size={18}
                    color={colors.neonYellowSoft}
                  />
                  <View>
                    <Text style={styles.prefTitle}>Papoy Click Sounds</Text>
                    <Text style={styles.prefSub}>Play Minion “Papoy!” on button taps</Text>
                  </View>
                </View>
                <View style={[styles.togglePill, soundEnabled && styles.togglePillOn]}>
                  <Text style={[styles.toggleText, soundEnabled && styles.toggleTextOn]}>
                    {soundEnabled ? 'ON' : 'OFF'}
                  </Text>
                </View>
              </SpringButton>

              <SpringButton onPress={toggleDarkMode} style={styles.prefRow}>
                <View style={styles.prefLeft}>
                  <Ionicons
                    name={darkMode ? 'sunny' : 'moon-outline'}
                    size={18}
                    color={colors.neonYellowSoft}
                  />
                  <View>
                    <Text style={styles.prefTitle}>Dark Mode</Text>
                    <Text style={styles.prefSub}>Yellow-neon minimalist dark theme</Text>
                  </View>
                </View>
                <View style={[styles.togglePill, darkMode && styles.togglePillOn]}>
                  <Text style={[styles.toggleText, darkMode && styles.toggleTextOn]}>
                    {darkMode ? 'ON' : 'OFF'}
                  </Text>
                </View>
              </SpringButton>

              <SpringButton onPress={toggleGfSafeOnly} style={styles.prefRow}>
                <View style={styles.prefLeft}>
                  <Ionicons
                    name={gfSafeOnly ? 'shield-checkmark' : 'flame-outline'}
                    size={18}
                    color={gfSafeOnly ? colors.gfSafe : colors.neonYellowSoft}
                  />
                  <View>
                    <Text style={styles.prefTitle}>Hide Spicy Dishes by Default</Text>
                    <Text style={styles.prefSub}>Auto-filter spicy items in menus</Text>
                  </View>
                </View>
                <View style={[styles.togglePill, gfSafeOnly && styles.togglePillOn]}>
                  <Text style={[styles.toggleText, gfSafeOnly && styles.toggleTextOn]}>
                    {gfSafeOnly ? 'ON' : 'OFF'}
                  </Text>
                </View>
              </SpringButton>
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <SpringButton onPress={onClose} style={styles.doneBtn}>
              <Text style={styles.doneBtnText}>Done</Text>
            </SpringButton>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const createStyles = (colors: ThemeColors, shadows: ReturnType<typeof getShadows>) =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: colors.modalBackdrop,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 18,
    },
    card: {
      width: '100%',
      maxWidth: 420,
      maxHeight: '88%',
      backgroundColor: colors.bgModal,
      borderRadius: 26,
      overflow: 'hidden',
      borderWidth: 1.6,
      borderColor: colors.neonYellowBorder,
      ...shadows.neonSoft,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 14,
    },
    headerLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    minionChip: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.bgCard,
      borderWidth: 1.6,
      borderColor: colors.neonYellowBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },
    minionImg: {
      width: 30,
      height: 30,
    },
    title: {
      color: colors.textPrimary,
      fontSize: 17.5,
      fontWeight: '900',
    },
    subtitle: {
      color: colors.textSecondary,
      fontSize: 11.5,
      marginTop: 1,
    },
    closeBtn: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: colors.closeBtnBg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    body: {
      padding: 16,
      gap: 18,
    },
    section: {
      gap: 10,
    },
    sectionTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    sectionTitle: {
      color: colors.textPrimary,
      fontSize: 14.5,
      fontWeight: '900',
    },
    sectionHint: {
      color: colors.textSecondary,
      fontSize: 12,
      lineHeight: 17,
      marginTop: -4,
    },
    optionsList: {
      gap: 9,
    },
    optionCard: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: colors.cardTint,
      borderRadius: 16,
      padding: 12,
      borderWidth: 1.4,
      borderColor: colors.borderLight,
      gap: 10,
    },
    optionCardSelected: {
      backgroundColor: colors.bgElevated,
      borderColor: colors.neonYellow,
    },
    optionLeft: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    radioOuter: {
      width: 20,
      height: 20,
      borderRadius: 10,
      borderWidth: 2,
      borderColor: colors.textMuted,
      alignItems: 'center',
      justifyContent: 'center',
    },
    radioOuterSelected: {
      borderColor: colors.neonYellow,
    },
    radioInner: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: colors.neonYellow,
    },
    optionNameRow: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: 6,
      flexWrap: 'wrap',
    },
    optionTitle: {
      color: colors.textPrimary,
      fontSize: 15,
      fontWeight: '900',
    },
    optionQuote: {
      color: colors.neonYellowSoft,
      fontSize: 12,
      fontWeight: '700',
      fontStyle: 'italic',
    },
    optionSub: {
      color: colors.textSecondary,
      fontSize: 11.5,
      marginTop: 2,
    },
    playPill: {
      width: 32,
      height: 32,
      borderRadius: 12,
      backgroundColor: colors.neonYellowDim,
      borderWidth: 1,
      borderColor: colors.neonYellowBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },
    playPillSelected: {
      backgroundColor: colors.neonYellow,
      borderColor: colors.neonYellow,
    },
    prefRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: colors.cardTint,
      borderRadius: 15,
      paddingHorizontal: 13,
      paddingVertical: 11,
      borderWidth: 1.2,
      borderColor: colors.borderLight,
    },
    prefLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      flex: 1,
      paddingRight: 10,
    },
    prefTitle: {
      color: colors.textPrimary,
      fontSize: 13.5,
      fontWeight: '800',
    },
    prefSub: {
      color: colors.textSecondary,
      fontSize: 11,
      marginTop: 1,
    },
    togglePill: {
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 999,
      backgroundColor: colors.bgElevated,
      borderWidth: 1,
      borderColor: colors.borderLight,
    },
    togglePillOn: {
      backgroundColor: colors.neonYellow,
      borderColor: colors.neonYellow,
    },
    toggleText: {
      color: colors.textMuted,
      fontSize: 11,
      fontWeight: '900',
    },
    toggleTextOn: {
      color: colors.textOnYellow,
    },
    footer: {
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    doneBtn: {
      width: '100%',
      backgroundColor: colors.neonYellow,
      paddingVertical: 13,
      borderRadius: 15,
      alignItems: 'center',
      justifyContent: 'center',
    },
    doneBtnText: {
      color: colors.textOnYellow,
      fontSize: 14.5,
      fontWeight: '900',
    },
  });
