import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { CategoryId, SisterId } from '../types';
import { Colors } from '../theme/colors';

const ART_IMAGES = {
  margo: require('../../assets/sisters/margo.png'),
  edith: require('../../assets/sisters/edith.png'),
  agnes: require('../../assets/sisters/agnes.png'),
  heroSisters: require('../../assets/sisters/sisters-hero.png'),
  minionBob: require('../../assets/minions/minion-bob.png'),
  minionPull: require('../../assets/minions/minion-pull.png'),
  minionSquad: require('../../assets/minions/minions-squad.png'),
  minionStuart: require('../../assets/minions/minion-stuart.png'),
  minionTall: require('../../assets/minions/minion-tall.png'),
  minionGrumpy: require('../../assets/minions/minion-grumpy.png'),
  minionHungry: require('../../assets/minions/minion-hungry.png'),
  minionKevin: require('../../assets/minions/minion-kevin.png'),
};

const CATEGORY_MINION_MAP: Record<CategoryId, number> = {
  cafes: ART_IMAGES.minionBob,
  'fast-food': ART_IMAGES.minionHungry,
  resto: ART_IMAGES.minionTall,
  karindiryas: ART_IMAGES.minionStuart,
  'samgyup-wings': ART_IMAGES.minionGrumpy,
  'hotpot-ramen': ART_IMAGES.minionKevin,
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
 * Real 3D Minion inside a metallic silver Minion Goggle badge (for headers!)
 */
export const MinionBadge: React.FC<{
  size?: number;
  variant?: 'bob' | 'hungry' | 'stuart' | 'tall';
}> = React.memo(({ size = 46, variant = 'bob' }) => {
  const src =
    variant === 'hungry'
      ? ART_IMAGES.minionHungry
      : variant === 'stuart'
      ? ART_IMAGES.minionStuart
      : variant === 'tall'
      ? ART_IMAGES.minionTall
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
            width: size - 6,
            height: size - 6,
          }}
          resizeMode="contain"
        />
      </View>
      <View style={styles.goggleStrapMini} />
    </View>
  );
});

/**
 * Unique Real 3D Minion character for each Iloilo Category Card
 */
export const CategoryMinion: React.FC<{ categoryId: CategoryId; size?: number }> = React.memo(
  ({ categoryId, size = 56 }) => (
    <Image
      source={CATEGORY_MINION_MAP[categoryId]}
      style={{ width: size, height: size }}
      resizeMode="contain"
    />
  )
);

/**
 * Hero Banner featuring the REAL 5-Minion Squad right up front
 * alongside the real Three Sisters jumping above them, framed by a subtle
 * Minion goggle strap & sunny yellow-cream glow!
 */
export const ThreeSistersBanner: React.FC = React.memo(() => {
  const enterAnim = useRef(new Animated.Value(0.88)).current;

  useEffect(() => {
    Animated.timing(enterAnim, {
      toValue: 1,
      duration: 240,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [enterAnim]);

  const translateY = enterAnim.interpolate({
    inputRange: [0.88, 1],
    outputRange: [6, 0],
  });

  return (
    <View style={styles.bannerWrap}>
      {/* Minion Goggle Strap + Sunny Banana Glow behind the squad */}
      <View style={styles.haloCenterWrap} pointerEvents="none">
        <Svg width={330} height={210} viewBox="0 0 330 210">
          <Defs>
            <RadialGradient id="bananaHalo" cx="50%" cy="54%" r="52%">
              <Stop offset="0%" stopColor="#FFE140" stopOpacity="0.62" />
              <Stop offset="62%" stopColor="#FFF099" stopOpacity="0.28" />
              <Stop offset="100%" stopColor="#FFFDF2" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Ellipse cx="165" cy="108" rx="158" ry="92" fill="url(#bananaHalo)" />
          {/* Subtle Minion Goggle Strap band across center */}
          <Rect x="0" y="96" width="330" height="16" rx="4" fill="#232018" opacity="0.08" />
          {/* Metallic silver double-goggle lenses watermark */}
          <Circle cx="128" cy="104" r="56" fill="#FFFFFF" fillOpacity="0.35" stroke="#B6BCC7" strokeWidth="6" strokeOpacity="0.45" />
          <Circle cx="202" cy="104" r="56" fill="#FFFFFF" fillOpacity="0.35" stroke="#B6BCC7" strokeWidth="6" strokeOpacity="0.45" />
          {/* Sparkles */}
          <Path d="M26 26 L28 32 L34 34 L28 36 L26 42 L24 36 L18 34 L24 32 Z" fill="#D4AC0D" opacity="0.9" />
          <Path d="M300 24 L302 30 L308 32 L302 34 L300 40 L298 34 L292 32 L298 30 Z" fill="#D4AC0D" opacity="0.9" />
        </Svg>
      </View>

      <Animated.View
        style={[
          styles.squadStage,
          {
            opacity: enterAnim,
            transform: [{ translateY }],
          },
        ]}
      >
        {/* Real Three Sisters jumping cheerfully behind the Minions */}
        <Image
          source={ART_IMAGES.heroSisters}
          style={styles.sistersTopImage}
          resizeMode="contain"
        />
        {/* Real 5-Minion Squad front and center! */}
        <Image
          source={ART_IMAGES.minionSquad}
          style={styles.squadFrontImage}
          resizeMode="contain"
        />
      </Animated.View>
    </View>
  );
});

/**
 * Cute Bob with Tim empty state illustration for Ate! and Favorites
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
    backgroundColor: '#FFF9D6',
    borderWidth: 3,
    borderColor: '#AEB6C4',
    overflow: 'hidden',
  },
  bannerWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 210,
    width: '100%',
    position: 'relative',
  },
  haloCenterWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  squadStage: {
    width: '100%',
    height: 206,
    alignItems: 'center',
    justifyContent: 'flex-end',
    position: 'relative',
  },
  sistersTopImage: {
    position: 'absolute',
    top: 0,
    right: 12,
    width: 118,
    height: 132,
  },
  squadFrontImage: {
    width: 265,
    height: 142,
    marginBottom: 2,
    marginRight: 26,
  },
  emptyWrap: {
    width: 154,
    height: 154,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  emptyImage: {
    width: 126,
    height: 130,
  },
});
