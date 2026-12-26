import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { CategoryId, SisterId } from '../types';

const ART_IMAGES = {
  margo: require('../../assets/sisters/margo.png'),
  edith: require('../../assets/sisters/edith.png'),
  agnes: require('../../assets/sisters/agnes.png'),
  heroDashboard: require('../../assets/minions/hero-dashboard.jpg'),
  minionBob: require('../../assets/minions/minion-bob.png'),
  minionPull: require('../../assets/minions/minion-pull.png'),
  minionSquad: require('../../assets/minions/minions-squad.png'),
  minionTrio: require('../../assets/minions/minion-trio.png'),
  minionBananaPile: require('../../assets/minions/minion-banana-pile.png'),
  minionStuartFull: require('../../assets/minions/minion-stuart-full.png'),
  minionBananaJump: require('../../assets/minions/minion-banana-jump.png'),
};

// Every single category uses a 100% WHOLE, UNCROPPED full-body 3D Minion (or full Minion squad)
const CATEGORY_MINION_MAP: Record<
  CategoryId,
  { src: number; width: number; height: number }
> = {
  cafes: { src: ART_IMAGES.minionBob, width: 62, height: 62 },
  'fast-food': { src: ART_IMAGES.minionBananaJump, width: 62, height: 64 },
  resto: { src: ART_IMAGES.minionTrio, width: 92, height: 54 },
  karindiryas: { src: ART_IMAGES.minionBananaPile, width: 84, height: 56 },
  'samgyup-wings': { src: ART_IMAGES.minionStuartFull, width: 54, height: 64 },
  'hotpot-ramen': { src: ART_IMAGES.minionSquad, width: 96, height: 54 },
};

/**
 * Circular sister portrait inside a metallic Minion goggle ring
 */
export const SisterAvatar: React.FC<{ sister: SisterId; size?: number }> = React.memo(
  ({ sister, size = 44 }) => {
    const accentBg =
      sister === 'margo'
        ? '#FFF7CC'
        : sister === 'edith'
        ? '#FFEAF3'
        : '#F4EEFF';

    return (
      <View
        style={[
          styles.goggleRing,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: accentBg,
          },
        ]}
      >
        <Image
          source={ART_IMAGES[sister]}
          style={{
            width: size - 6,
            height: size - 6,
            borderRadius: (size - 6) / 2,
          }}
          resizeMode="cover"
        />
      </View>
    );
  }
);

/**
 * Whole, uncropped Real 3D Minion inside a metallic silver Minion Goggle badge (for headers)
 */
export const MinionBadge: React.FC<{
  size?: number;
  variant?: 'bob' | 'hungry' | 'stuart' | 'tall';
}> = React.memo(({ size = 46, variant = 'bob' }) => {
  const src =
    variant === 'hungry'
      ? ART_IMAGES.minionBananaJump
      : variant === 'stuart'
      ? ART_IMAGES.minionStuartFull
      : variant === 'tall'
      ? ART_IMAGES.minionPull
      : ART_IMAGES.minionBob;

  return (
    <View style={styles.goggleBadgeOuter}>
      <View style={styles.goggleStrapMini} />
      <View
        style={[
          styles.minionGoggleRing,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
          },
        ]}
      >
        <Image
          source={src}
          style={{
            width: size - 10,
            height: size - 10,
          }}
          resizeMode="contain"
        />
      </View>
      <View style={styles.goggleStrapMini} />
    </View>
  );
});

/**
 * Whole, uncropped Real 3D Minion (or full Minion group) for each Iloilo Category Card
 */
export const CategoryMinion: React.FC<{ categoryId: CategoryId; size?: number }> = React.memo(
  ({ categoryId, size }) => {
    const cfg = CATEGORY_MINION_MAP[categoryId];
    const ratio = size ? size / 60 : 1;
    return (
      <View style={styles.catMinionBox}>
        <Image
          source={cfg.src}
          style={{
            width: Math.round(cfg.width * ratio),
            height: Math.round(cfg.height * ratio),
          }}
          resizeMode="contain"
        />
      </View>
    );
  }
);

/**
 * Dashboard Hero Banner:
 * Full-bleed 16:9 showcase featuring Real 3D Gru, the Three Sisters serving breakfast & coffee,
 * the Minions squad, and the giant glowing Moon in the background — zero cropping!
 */
export const ThreeSistersBanner: React.FC = React.memo(() => {
  const enterAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(enterAnim, {
      toValue: 1,
      duration: 240,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [enterAnim]);

  const opacity = enterAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.88, 1],
  });

  return (
    <Animated.View style={[styles.heroBannerWrap, { opacity }]}>
      <Image
        source={ART_IMAGES.heroDashboard}
        style={styles.heroBannerImage}
        resizeMode="cover"
      />
    </Animated.View>
  );
});

/**
 * Cute whole Bob with Tim empty state illustration for Ate! and Favorites
 */
export const FluffyEmptyArt: React.FC = React.memo(() => (
  <View style={styles.emptyWrap}>
    <Svg width={154} height={154} viewBox="0 0 154 154" style={StyleSheet.absoluteFill}>
      <Defs>
        <RadialGradient id="emptyBobHalo" cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor="#FFE140" stopOpacity="0.48" />
          <Stop offset="100%" stopColor="#FFE140" stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Circle cx="77" cy="77" r="70" fill="url(#emptyBobHalo)" />
      <Circle cx="77" cy="77" r="56" fill="none" stroke="#B6BCC7" strokeWidth="5" strokeOpacity="0.55" />
    </Svg>
    <Image
      source={ART_IMAGES.minionBob}
      style={styles.emptyImage}
      resizeMode="contain"
    />
  </View>
));

const styles = StyleSheet.create({
  goggleRing: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.6,
    borderColor: '#A9B1BE',
    overflow: 'hidden',
  },
  goggleBadgeOuter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  goggleStrapMini: {
    width: 6,
    height: 10,
    backgroundColor: '#2B2820',
    borderRadius: 2,
  },
  minionGoggleRing: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 3,
    borderColor: '#AEB6C4',
    overflow: 'hidden',
  },
  catMinionBox: {
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
    minHeight: 60,
  },
  heroBannerWrap: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: '#0E4E86',
  },
  heroBannerImage: {
    width: '100%',
    height: '100%',
  },
  emptyWrap: {
    width: 154,
    height: 154,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  emptyImage: {
    width: 120,
    height: 124,
  },
});
