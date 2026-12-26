import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';
import { CategoryId, SisterId } from '../types';
import { useFoodies } from '../context/FoodiesContext';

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
  cafes: { src: ART_IMAGES.minionBob, width: 58, height: 58 },
  'fast-food': { src: ART_IMAGES.minionBananaJump, width: 58, height: 60 },
  resto: { src: ART_IMAGES.minionTrio, width: 86, height: 50 },
  karindiryas: { src: ART_IMAGES.minionBananaPile, width: 78, height: 52 },
  'samgyup-wings': { src: ART_IMAGES.minionStuartFull, width: 50, height: 60 },
  'hotpot-ramen': { src: ART_IMAGES.minionSquad, width: 88, height: 50 },
};

// Whole, uncropped 3D Minion pairs peeking playfully on the top-left & top-right of cards!
const PEEK_PAIRS: {
  left: { src: number; w: number; h: number };
  right: { src: number; w: number; h: number };
}[] = [
  {
    left: { src: ART_IMAGES.minionBob, w: 36, h: 36 },
    right: { src: ART_IMAGES.minionStuartFull, w: 30, h: 36 },
  },
  {
    left: { src: ART_IMAGES.minionBananaJump, w: 36, h: 38 },
    right: { src: ART_IMAGES.minionPull, w: 38, h: 36 },
  },
  {
    left: { src: ART_IMAGES.minionStuartFull, w: 30, h: 36 },
    right: { src: ART_IMAGES.minionBananaPile, w: 46, h: 34 },
  },
  {
    left: { src: ART_IMAGES.minionPull, w: 38, h: 36 },
    right: { src: ART_IMAGES.minionBob, w: 36, h: 36 },
  },
  {
    left: { src: ART_IMAGES.minionBananaPile, w: 46, h: 34 },
    right: { src: ART_IMAGES.minionBananaJump, w: 36, h: 38 },
  },
  {
    left: { src: ART_IMAGES.minionBob, w: 36, h: 36 },
    right: { src: ART_IMAGES.minionTrio, w: 54, h: 32 },
  },
];

/**
 * Peeking whole 3D Minions perched right along the TOP-LEFT and TOP-RIGHT
 * border of a minimalist yellow-themed card (zero clipping, zero cutoffs!).
 */
export const CardBorderMinions: React.FC<{
  pairIndex?: number;
  sizeScale?: number;
  offsetTop?: number;
}> = React.memo(({ pairIndex = 0, sizeScale = 1, offsetTop }) => {
  const pair = PEEK_PAIRS[((pairIndex % PEEK_PAIRS.length) + PEEK_PAIRS.length) % PEEK_PAIRS.length];
  const lw = Math.round(pair.left.w * sizeScale);
  const lh = Math.round(pair.left.h * sizeScale);
  const rw = Math.round(pair.right.w * sizeScale);
  const rh = Math.round(pair.right.h * sizeScale);
  const topLeft = offsetTop ?? -Math.round(lh * 0.62);
  const topRight = offsetTop ?? -Math.round(rh * 0.62);

  return (
    <>
      <Image
        source={pair.left.src}
        style={[
          styles.peekMinionLeft,
          { width: lw, height: lh, top: topLeft },
        ]}
        resizeMode="contain"
        pointerEvents="none"
      />
      <Image
        source={pair.right.src}
        style={[
          styles.peekMinionRight,
          { width: rw, height: rh, top: topRight },
        ]}
        resizeMode="contain"
        pointerEvents="none"
      />
    </>
  );
});

/**
 * Minimalist circular sister avatar with clean soft golden ring
 */
export const SisterAvatar: React.FC<{ sister: SisterId; size?: number }> = React.memo(
  ({ sister, size = 40 }) => {
    const { darkMode } = useFoodies();
    const accentBg = darkMode
      ? '#2A271B'
      : sister === 'margo'
      ? '#FFF8D6'
      : sister === 'edith'
      ? '#FFF0F6'
      : '#F5F0FF';

    return (
      <View
        style={[
          styles.avatarRing,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: accentBg,
            borderColor: darkMode ? 'rgba(255, 224, 71, 0.36)' : 'rgba(226, 182, 16, 0.48)',
          },
        ]}
      >
        <Image
          source={ART_IMAGES[sister]}
          style={{
            width: size - 4,
            height: size - 4,
            borderRadius: (size - 4) / 2,
          }}
          resizeMode="cover"
        />
      </View>
    );
  }
);

/**
 * Minimalist whole 3D Minion inside a crisp yellow-rimmed circle badge (for headers)
 */
export const MinionBadge: React.FC<{
  size?: number;
  variant?: 'bob' | 'hungry' | 'stuart' | 'tall';
}> = React.memo(({ size = 44, variant = 'bob' }) => {
  const { colors } = useFoodies();
  const src =
    variant === 'hungry'
      ? ART_IMAGES.minionBananaJump
      : variant === 'stuart'
      ? ART_IMAGES.minionStuartFull
      : variant === 'tall'
      ? ART_IMAGES.minionPull
      : ART_IMAGES.minionBob;

  return (
    <View
      style={[
        styles.minionRing,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: colors.bgCard,
          borderColor: colors.neonYellowBorder,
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
  );
});

/**
 * Whole, uncropped Real 3D Minion (or full Minion group) for Category Banners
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
export const FluffyEmptyArt: React.FC = React.memo(() => {
  const { darkMode } = useFoodies();
  return (
    <View style={styles.emptyWrap}>
      <Svg width={154} height={154} viewBox="0 0 154 154" style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="emptyBobHalo" cx="50%" cy="50%" r="50%">
            <Stop offset="0%" stopColor="#FFE140" stopOpacity={darkMode ? '0.28' : '0.42'} />
            <Stop offset="100%" stopColor="#FFE140" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Circle cx="77" cy="77" r="70" fill="url(#emptyBobHalo)" />
        <Circle
          cx="77"
          cy="77"
          r="56"
          fill="none"
          stroke={darkMode ? '#FFE047' : '#E2B610'}
          strokeWidth="2"
          strokeOpacity="0.45"
        />
      </Svg>
      <Image
        source={ART_IMAGES.minionBob}
        style={styles.emptyImage}
        resizeMode="contain"
      />
    </View>
  );
});

const styles = StyleSheet.create({
  peekMinionLeft: {
    position: 'absolute',
    left: 10,
    zIndex: 10,
  },
  peekMinionRight: {
    position: 'absolute',
    right: 10,
    zIndex: 10,
  },
  avatarRing: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.8,
    overflow: 'hidden',
  },
  minionRing: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    overflow: 'hidden',
  },
  catMinionBox: {
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
    minHeight: 54,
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
    width: 118,
    height: 122,
  },
});
