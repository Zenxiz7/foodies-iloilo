import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  Modal,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { Restaurant } from '../types';
import { getCategoryMeta } from '../data';
import { ThemeColors, getShadows } from '../theme/colors';
import { useFoodies } from '../context/FoodiesContext';
import { SpringButton, useMinionPull } from './AnimatedPrimitives';
import { itemHasShrimp } from './SpiceBadge';

const AGNES_PICKER_IMG = require('../../assets/sisters/agnes-picker.png');

interface AgnesRandomRollModalProps {
  visible: boolean;
  pool: Restaurant[];
  scopeLabel: string;
  onClose: () => void;
  onSelectRestaurant: (resto: Restaurant) => void;
}

const formatPrice = (price: number) =>
  price === 0 ? 'Included in Unli' : `₱${price.toLocaleString()}`;

export const AgnesRandomRollModal: React.FC<AgnesRandomRollModalProps> = ({
  visible,
  pool,
  scopeLabel,
  onClose,
  onSelectRestaurant,
}) => {
  const { colors, shadows } = useFoodies();
  const { playPapoy } = useMinionPull();
  const styles = useMemo(() => createStyles(colors, shadows), [colors, shadows]);

  const [rolling, setRolling] = useState(false);
  const [previewName, setPreviewName] = useState('');
  const [winner, setWinner] = useState<Restaurant | null>(null);

  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const lastWinnerIdRef = useRef<string | null>(null);
  const agnesBounce = useRef(new Animated.Value(0)).current;
  const resultPop = useRef(new Animated.Value(0)).current;

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  }, []);

  const triggerRoll = useCallback(() => {
    if (!pool || pool.length === 0) return;
    clearTimers();
    setRolling(true);
    setWinner(null);
    resultPop.setValue(0);

    let candidates = pool;
    if (pool.length > 1 && lastWinnerIdRef.current) {
      candidates = pool.filter((r) => r.id !== lastWinnerIdRef.current);
    }
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    lastWinnerIdRef.current = chosen.id;

    agnesBounce.setValue(0);
    Animated.sequence([
      Animated.timing(agnesBounce, {
        toValue: -10,
        duration: 140,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(agnesBounce, {
        toValue: 0,
        duration: 140,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(agnesBounce, {
        toValue: -8,
        duration: 130,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(agnesBounce, {
        toValue: 0,
        duration: 140,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start();

    const tickDelays = [50, 105, 165, 235, 315, 410, 520, 650];
    tickDelays.forEach((delay) => {
      const t = setTimeout(() => {
        const rand = pool[Math.floor(Math.random() * pool.length)];
        setPreviewName(rand.name);
        if (Platform.OS !== 'web') {
          Haptics.selectionAsync().catch(() => {});
        }
      }, delay);
      timersRef.current.push(t);
    });

    const finalTimer = setTimeout(() => {
      setPreviewName(chosen.name);
      setWinner(chosen);
      setRolling(false);
      playPapoy('yay');
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      }
      Animated.parallel([
        Animated.spring(resultPop, {
          toValue: 1,
          useNativeDriver: true,
          speed: 18,
          bounciness: 8,
        }),
        Animated.sequence([
          Animated.timing(agnesBounce, {
            toValue: -12,
            duration: 130,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.spring(agnesBounce, {
            toValue: 0,
            useNativeDriver: true,
            speed: 16,
            bounciness: 10,
          }),
        ]),
      ]).start();
    }, 820);
    timersRef.current.push(finalTimer);
  }, [pool, clearTimers, agnesBounce, resultPop, playPapoy]);

  useEffect(() => {
    if (visible) {
      triggerRoll();
    } else {
      clearTimers();
    }
    return () => clearTimers();
  }, [visible, triggerRoll, clearTimers]);

  const topBest = winner
    ? winner.menu.find((m) => m.isBestSeller) ?? winner.menu[0]
    : null;
  const spicyCount = winner
    ? winner.menu.filter((m) => m.spiceLevel !== 'none').length
    : 0;
  const shrimpCount = winner
    ? winner.menu.filter((m) => itemHasShrimp(m)).length
    : 0;
  const catMeta = winner ? getCategoryMeta(winner.categoryId) : null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          {/* Top Bar */}
          <LinearGradient
            colors={[colors.bannerGradStart, colors.bannerGradEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.topHeader}
          >
            <View style={styles.scopeBadge}>
              <Ionicons name="dice" size={14} color={colors.textOnYellow} />
              <Text style={styles.scopeBadgeText}>{scopeLabel} Random Roll</Text>
            </View>
            <SpringButton onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={18} color={colors.textPrimary} />
            </SpringButton>
          </LinearGradient>

          {/* Agnes + Speech Bubble Stage */}
          <View style={styles.agnesStage}>
            <Animated.View style={{ transform: [{ translateY: agnesBounce }] }}>
              <Image
                source={AGNES_PICKER_IMG}
                style={styles.agnesImg}
                resizeMode="contain"
              />
            </Animated.View>

            <View style={styles.speechCol}>
              <View style={styles.speechBubble}>
                <View style={styles.speechTail} />
                {rolling ? (
                  <View style={styles.rollingQuoteRow}>
                    <Ionicons name="sparkles" size={15} color={colors.neonYellowSoft} />
                    <Text style={styles.rollingQuoteText}>
                      Picking your Iloilo spot...
                    </Text>
                  </View>
                ) : (
                  <>
                    <Text style={styles.agnesQuoteText}>
                      “Hambal ni Agnes amo ni”
                    </Text>
                    <Text style={styles.agnesSubHint}>
                      I picked this Iloilo spot for you two!
                    </Text>
                  </>
                )}
              </View>
            </View>
          </View>

          {/* Slot-Machine Reel while Rolling OR Winner Card */}
          {rolling || !winner ? (
            <View style={styles.reelBox}>
              <Text style={styles.reelLabel}>ROLLING {pool.length} ILOILO SPOTS</Text>
              <Text style={styles.reelName} numberOfLines={1}>
                {previewName || 'Shuffling...'}
              </Text>
            </View>
          ) : (
            <Animated.View
              style={[
                styles.winnerCard,
                {
                  opacity: resultPop,
                  transform: [
                    {
                      scale: resultPop.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.92, 1],
                      }),
                    },
                  ],
                },
              ]}
            >
              <View style={styles.winnerMetaRow}>
                <View style={styles.winnerLocPill}>
                  <Ionicons name="location" size={11} color={colors.neonYellowSoft} />
                  <Text style={styles.winnerLocText}>
                    {catMeta ? `${catMeta.title} • ` : ''}
                    {winner.district}
                  </Text>
                </View>
                <Text style={styles.winnerTier}>{winner.priceTier}</Text>
              </View>

              <Text style={styles.winnerName}>{winner.name}</Text>
              <Text style={styles.winnerTagline} numberOfLines={2}>
                {winner.tagline}
              </Text>

              <View style={styles.winnerFooter}>
                {topBest ? (
                  <View style={{ flex: 1 }}>
                    <Text style={styles.bestLabel}>MUST TRY BEST SELLER</Text>
                    <Text style={styles.bestName} numberOfLines={1}>
                      {topBest.name} • {formatPrice(topBest.price)}
                    </Text>
                  </View>
                ) : null}
                {(spicyCount > 0 || shrimpCount > 0) ? (
                  <View style={styles.alertsRow}>
                    {spicyCount > 0 ? (
                      <View style={styles.spicyCountBadge}>
                        <Ionicons name="flame" size={12} color={colors.spicy} />
                        <Text style={styles.spicyCountText}>
                          {spicyCount} Spicy
                        </Text>
                      </View>
                    ) : null}
                    {shrimpCount > 0 ? (
                      <View style={styles.shrimpCountBadge}>
                        <Text style={styles.shrimpCountText}>
                          🦐 {shrimpCount} Shrimp
                        </Text>
                      </View>
                    ) : null}
                  </View>
                ) : null}
              </View>
            </Animated.View>
          )}

          {/* Action Buttons */}
          <View style={styles.actionsRow}>
            <SpringButton
              onPress={triggerRoll}
              disabled={rolling}
              pullSide="left"
              style={[styles.rerollBtn, rolling && styles.btnDisabled]}
            >
              <Ionicons name="dice" size={16} color={colors.textPrimary} />
              <Text style={styles.rerollBtnText}>Roll Again</Text>
            </SpringButton>

            <SpringButton
              onPress={() => {
                if (winner) {
                  onClose();
                  onSelectRestaurant(winner);
                }
              }}
              disabled={rolling || !winner}
              pullSide="right"
              style={[styles.goBtn, (rolling || !winner) && styles.btnDisabled]}
            >
              <Text style={styles.goBtnText}>View Menu</Text>
              <Ionicons name="arrow-forward" size={16} color={colors.textOnYellow} />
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
      padding: 20,
    },
    card: {
      width: '100%',
      maxWidth: 400,
      backgroundColor: colors.bgModal,
      borderRadius: 26,
      overflow: 'hidden',
      borderWidth: 1.6,
      borderColor: colors.neonYellowBorder,
      ...shadows.neonSoft,
    },
    topHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 13,
    },
    scopeBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: colors.neonYellow,
      paddingHorizontal: 11,
      paddingVertical: 5,
      borderRadius: 999,
    },
    scopeBadgeText: {
      color: colors.textOnYellow,
      fontSize: 12,
      fontWeight: '900',
    },
    closeBtn: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: colors.closeBtnBg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    agnesStage: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingTop: 14,
      paddingBottom: 10,
      gap: 10,
      backgroundColor: colors.cardTint,
    },
    agnesImg: {
      width: 82,
      height: 152,
    },
    speechCol: {
      flex: 1,
      justifyContent: 'center',
    },
    speechBubble: {
      backgroundColor: colors.bgElevated,
      borderRadius: 20,
      paddingHorizontal: 14,
      paddingVertical: 12,
      borderWidth: 1.4,
      borderColor: colors.neonYellowBorder,
      position: 'relative',
    },
    speechTail: {
      position: 'absolute',
      left: -7,
      top: '45%',
      width: 12,
      height: 12,
      backgroundColor: colors.bgElevated,
      borderLeftWidth: 1.4,
      borderBottomWidth: 1.4,
      borderColor: colors.neonYellowBorder,
      transform: [{ rotate: '45deg' }],
    },
    rollingQuoteRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    rollingQuoteText: {
      color: colors.textPrimary,
      fontSize: 14,
      fontWeight: '800',
    },
    agnesQuoteText: {
      color: colors.textPrimary,
      fontSize: 16.5,
      fontWeight: '900',
      lineHeight: 22,
    },
    agnesSubHint: {
      color: colors.neonYellowSoft,
      fontSize: 11.5,
      fontWeight: '700',
      marginTop: 4,
    },
    reelBox: {
      marginHorizontal: 16,
      marginVertical: 12,
      padding: 18,
      borderRadius: 20,
      backgroundColor: colors.bgElevated,
      borderWidth: 1.4,
      borderColor: colors.neonYellowBorder,
      alignItems: 'center',
      gap: 6,
    },
    reelLabel: {
      color: colors.neonYellowSoft,
      fontSize: 10.5,
      fontWeight: '800',
      letterSpacing: 1,
    },
    reelName: {
      color: colors.textPrimary,
      fontSize: 19,
      fontWeight: '900',
    },
    winnerCard: {
      marginHorizontal: 16,
      marginVertical: 10,
      padding: 15,
      borderRadius: 20,
      backgroundColor: colors.cardTint,
      borderWidth: 1.4,
      borderColor: colors.neonYellowBorder,
      gap: 6,
    },
    winnerMetaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    winnerLocPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: colors.neonYellowDim,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 999,
    },
    winnerLocText: {
      color: colors.neonYellowSoft,
      fontSize: 11,
      fontWeight: '800',
    },
    winnerTier: {
      color: colors.neonYellowSoft,
      fontSize: 12.5,
      fontWeight: '900',
    },
    winnerName: {
      color: colors.textPrimary,
      fontSize: 20,
      fontWeight: '900',
      letterSpacing: -0.3,
    },
    winnerTagline: {
      color: colors.textSecondary,
      fontSize: 12.5,
      lineHeight: 17,
    },
    winnerFooter: {
      marginTop: 6,
      paddingTop: 10,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    bestLabel: {
      color: colors.neonYellowSoft,
      fontSize: 9.5,
      fontWeight: '800',
      letterSpacing: 0.6,
    },
    bestName: {
      color: colors.textPrimary,
      fontSize: 12.5,
      fontWeight: '800',
      marginTop: 2,
    },
    alertsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
    },
    spicyCountBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: colors.spicyBg,
      borderWidth: 1,
      borderColor: colors.spicyBorder,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 999,
    },
    spicyCountText: {
      color: colors.spicy,
      fontSize: 10.5,
      fontWeight: '800',
    },
    shrimpCountBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.shrimpBg,
      borderWidth: 1,
      borderColor: colors.shrimpBorder,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 999,
    },
    shrimpCountText: {
      color: colors.shrimp,
      fontSize: 10.5,
      fontWeight: '800',
    },
    actionsRow: {
      flexDirection: 'row',
      gap: 10,
      paddingHorizontal: 16,
      paddingTop: 6,
      paddingBottom: 16,
    },
    rerollBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      backgroundColor: colors.bgElevated,
      borderWidth: 1.4,
      borderColor: colors.neonYellowBorder,
      paddingHorizontal: 14,
      paddingVertical: 13,
      borderRadius: 16,
    },
    rerollBtnText: {
      color: colors.textPrimary,
      fontSize: 14,
      fontWeight: '800',
    },
    goBtn: {
      flex: 1.15,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      backgroundColor: colors.neonYellow,
      paddingHorizontal: 14,
      paddingVertical: 13,
      borderRadius: 16,
      ...shadows.card,
    },
    goBtnText: {
      color: colors.textOnYellow,
      fontSize: 14,
      fontWeight: '900',
    },
    btnDisabled: {
      opacity: 0.55,
    },
  });
