import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, Path, RadialGradient, Stop } from 'react-native-svg';
import { SisterId } from '../types';
import { Colors } from '../theme/colors';

const ART_IMAGES = {
  margo: require('../../assets/sisters/margo.png'),
  edith: require('../../assets/sisters/edith.png'),
  agnes: require('../../assets/sisters/agnes.png'),
  heroSisters: require('../../assets/sisters/sisters-hero.png'),
  agnesFull: require('../../assets/sisters/agnes-full.png'),
  minionBob: require('../../assets/minions/minion-bob.png'),
  minionPull: require('../../assets/minions/minion-pull.png'),
};

/**
 * Circular portrait framed in a sleek Minion goggle-silver rim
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
          styles.avatarRing,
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
            width: size - 5,
            height: size - 5,
            borderRadius: (size - 5) / 2,
          }}
          resizeMode="cover"
        />
      </View>
    );
  }
);

/**
 * Cute real Minion Bob badge (for headers & special accents)
 */
export const MinionBadge: React.FC<{ size?: number }> = React.memo(({ size = 46 }) => (
  <View
    style={[
      styles.minionBadgeRing,
      {
        width: size,
        height: size,
        borderRadius: size / 2,
      },
    ]}
  >
    <Image
      source={ART_IMAGES.minionBob}
      style={{
        width: size - 6,
        height: size - 6,
      }}
      resizeMode="contain"
    />
  </View>
));

/**
 * Unique boutique Minions + Three Sisters Hero Banner:
 * Real Baby Bob (with Tim) chilling right beside the real Three Sisters
 * inside a soft banana-cream ambient halo on midnight denim!
 */
export const ThreeSistersBanner: React.FC = React.memo(() => {
  const enterAnim = useRef(new Animated.Value(0.85)).current;

  useEffect(() => {
    Animated.timing(enterAnim, {
      toValue: 1,
      duration: 240,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [enterAnim]);

  const translateY = enterAnim.interpolate({
    inputRange: [0.85, 1],
    outputRange: [6, 0],
  });

  return (
    <View style={styles.bannerWrap}>
      {/* Soft centered banana-cream halo + delicate goggle-ring motif */}
      <View style={styles.haloCenterWrap} pointerEvents="none">
        <Svg width={320} height={196} viewBox="0 0 320 196">
          <Defs>
            <RadialGradient id="bananaHalo" cx="50%" cy="54%" r="50%">
              <Stop offset="0%" stopColor="#F5DE4E" stopOpacity="0.52" />
              <Stop offset="58%" stopColor="#F8EA8C" stopOpacity="0.24" />
              <Stop offset="100%" stopColor="#FFFDF2" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Ellipse cx="160" cy="102" rx="150" ry="86" fill="url(#bananaHalo)" />
          {/* Subtle decorative goggle double-circles watermark */}
          <Circle
            cx="126"
            cy="98"
            r="56"
            fill="none"
            stroke="#B89B1E"
            strokeOpacity="0.16"
            strokeWidth="3"
          />
          <Circle
            cx="198"
            cy="98"
            r="56"
            fill="none"
            stroke="#B89B1E"
            strokeOpacity="0.16"
            strokeWidth="3"
          />
          {/* Tiny golden sparkles */}
          <Path
            d="M32 34 L34 40 L40 42 L34 44 L32 50 L30 44 L24 42 L30 40 Z"
            fill="#D4B216"
            opacity="0.9"
          />
          <Path
            d="M286 30 L288 36 L294 38 L288 40 L286 46 L284 40 L278 38 L284 36 Z"
            fill="#D4B216"
            opacity="0.88"
          />
          <Circle cx="52" cy="152" r="3" fill="#E6B800" opacity="0.65" />
          <Circle cx="272" cy="148" r="3" fill="#E15B97" opacity="0.55" />
        </Svg>
      </View>

      <Animated.View
        style={[
          styles.charactersRow,
          {
            opacity: enterAnim,
            transform: [{ translateY }],
          },
        ]}
      >
        <Image
          source={ART_IMAGES.minionBob}
          style={styles.bobImage}
          resizeMode="contain"
        />
        <Image
          source={ART_IMAGES.heroSisters}
          style={styles.heroImage}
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
    <Svg
      width={150}
      height={150}
      viewBox="0 0 150 150"
      style={StyleSheet.absoluteFill}
    >
      <Defs>
        <RadialGradient id="emptyBobHalo" cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor="#EFE06B" stopOpacity="0.32" />
          <Stop offset="100%" stopColor="#EFE06B" stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Circle cx="75" cy="75" r="68" fill="url(#emptyBobHalo)" />
    </Svg>
    <Image
      source={ART_IMAGES.minionBob}
      style={styles.emptyImage}
      resizeMode="contain"
    />
  </View>
));

const styles = StyleSheet.create({
  avatarRing: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.goggleSilver,
    overflow: 'hidden',
  },
  minionBadgeRing: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.bgCard,
    borderWidth: 2,
    borderColor: Colors.goggleSilver,
    overflow: 'hidden',
  },
  bannerWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 196,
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
  charactersRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 2,
  },
  bobImage: {
    width: 112,
    height: 122,
    marginBottom: 8,
    marginRight: -10,
  },
  heroImage: {
    width: 175,
    height: 186,
  },
  emptyWrap: {
    width: 150,
    height: 150,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  emptyImage: {
    width: 126,
    height: 130,
  },
});
