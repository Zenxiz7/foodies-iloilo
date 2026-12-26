import React, { useCallback, useEffect, useRef, useState } from 'react';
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
import { Colors, Shadows } from '../theme/colors';
import { SpringButton } from './AnimatedPrimitives';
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

    // Pick final winner (avoid immediate repeat if pool has 2+ spots)
    let candidates = pool;
    if (pool.length > 1 && lastWinnerIdRef.current) {
      candidates = pool.filter((r) => r.id !== lastWinnerIdRef.current);
    }
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    lastWinnerIdRef.current = chosen.id;

    // Cute excited hop for Agnes during roll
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

    // Decelerating slot-machine tick delays (total ~820ms)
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
      if (Platform.OS !== 'web') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      }
      // Joyful reveal pop!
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
  }, [pool, clearTimers, agnesBounce, resultPop]);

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
            colors={['#FFE34E', '#FFF3B0']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.topHeader}
          >
            <View style={styles.scopeBadge}>
              <Ionicons name="dice" size={14} color={Colors.textOnYellow} />
              <Text style={styles.scopeBadgeText}>{scopeLabel} Random Roll</Text>
            </View>
            <SpringButton onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={18} color={Colors.textPrimary} />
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
                    <Ionicons name="sparkles" size={15} color={Colors.neonYellowSoft} />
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
                  <Ionicons name="location" size={11} color={Colors.neonYellowSoft} />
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
                        <Ionicons name="flame" size={12} color={Colors.spicy} />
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
              <Ionicons name="dice" size={16} color={Colors.textPrimary} />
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
              <Ionicons name="arrow-forward" size={16} color={Colors.textOnYellow} />
            </SpringButton>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(26, 23, 13, 0.56)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: Colors.neonYellowBorder,
    ...Shadows.neonSoft,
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
    backgroundColor: Colors.neonYellow,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
  },
  scopeBadgeText: {
    color: Colors.textOnYellow,
    fontSize: 12,
    fontWeight: '900',
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.85)',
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
    backgroundColor: '#FFFDF4',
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
    backgroundColor: '#FFF6BF',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1.6,
    borderColor: Colors.neonYellowBorder,
    position: 'relative',
  },
  speechTail: {
    position: 'absolute',
    left: -7,
    top: '45%',
    width: 12,
    height: 12,
    backgroundColor: '#FFF6BF',
    borderLeftWidth: 1.6,
    borderBottomWidth: 1.6,
    borderColor: Colors.neonYellowBorder,
    transform: [{ rotate: '45deg' }],
  },
  rollingQuoteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rollingQuoteText: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontWeight: '800',
  },
  agnesQuoteText: {
    color: Colors.textPrimary,
    fontSize: 16.5,
    fontWeight: '900',
    lineHeight: 22,
  },
  agnesSubHint: {
    color: Colors.neonYellowSoft,
    fontSize: 11.5,
    fontWeight: '700',
    marginTop: 4,
  },
  reelBox: {
    marginHorizontal: 16,
    marginVertical: 12,
    padding: 18,
    borderRadius: 20,
    backgroundColor: '#FFFBE6',
    borderWidth: 1.5,
    borderColor: Colors.neonYellowBorder,
    alignItems: 'center',
    gap: 6,
  },
  reelLabel: {
    color: Colors.neonYellowSoft,
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1,
  },
  reelName: {
    color: Colors.textPrimary,
    fontSize: 19,
    fontWeight: '900',
  },
  winnerCard: {
    marginHorizontal: 16,
    marginVertical: 10,
    padding: 15,
    borderRadius: 20,
    backgroundColor: '#FFFDF5',
    borderWidth: 1.6,
    borderColor: Colors.neonYellowBorder,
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
    backgroundColor: Colors.neonYellowDim,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  winnerLocText: {
    color: Colors.neonYellowSoft,
    fontSize: 11,
    fontWeight: '800',
  },
  winnerTier: {
    color: Colors.neonYellowSoft,
    fontSize: 12.5,
    fontWeight: '900',
  },
  winnerName: {
    color: Colors.textPrimary,
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: -0.3,
  },
  winnerTagline: {
    color: Colors.textSecondary,
    fontSize: 12.5,
    lineHeight: 17,
  },
  winnerFooter: {
    marginTop: 6,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  bestLabel: {
    color: Colors.neonYellowSoft,
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  bestName: {
    color: Colors.textPrimary,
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
    backgroundColor: Colors.spicyBg,
    borderWidth: 1,
    borderColor: Colors.spicyBorder,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  spicyCountText: {
    color: Colors.spicy,
    fontSize: 10.5,
    fontWeight: '800',
  },
  shrimpCountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF0E6',
    borderWidth: 1,
    borderColor: 'rgba(234, 88, 12, 0.38)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  shrimpCountText: {
    color: '#C2410C',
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
    backgroundColor: '#FFF6CC',
    borderWidth: 1.5,
    borderColor: Colors.neonYellowBorder,
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderRadius: 16,
  },
  rerollBtnText: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontWeight: '800',
  },
  goBtn: {
    flex: 1.15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.neonYellow,
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderRadius: 16,
    ...Shadows.card,
  },
  goBtnText: {
    color: Colors.textOnYellow,
    fontSize: 14,
    fontWeight: '900',
  },
  btnDisabled: {
    opacity: 0.55,
  },
});
