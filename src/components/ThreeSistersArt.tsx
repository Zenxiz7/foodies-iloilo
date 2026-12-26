import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  Line,
  LinearGradient as SvgLinearGradient,
  Path,
  RadialGradient,
  Stop,
} from 'react-native-svg';
import { CategoryId, SisterId } from '../types';

const ART_IMAGES = {
  margo: require('../../assets/sisters/margo.png'),
  edith: require('../../assets/sisters/edith.png'),
  agnes: require('../../assets/sisters/agnes.png'),
  gruFamily: require('../../assets/minions/gru-family.png'),
  moon: require('../../assets/minions/moon.png'),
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
 * Dashboard Hero Scene:
 * - REAL 3D GRU holding his Shrink Ray + the real Three Sisters & stacked Minions (left)
 * - REAL GOLDEN FULL MOON glowing in the upper-right sky
 * - REAL 3D MINIONS TRIO below the Moon pulling taut heist ropes to steal THE MOON!
 */
export const ThreeSistersBanner: React.FC = React.memo(() => {
  const enterAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(enterAnim, {
      toValue: 1,
      duration: 280,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [enterAnim]);

  const opacity = enterAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.85, 1],
  });

  const translateY = enterAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [6, 0],
  });

  return (
    <View style={styles.bannerOuter}>
      <Animated.View
        style={[
          styles.heistStage,
          {
            opacity,
            transform: [{ translateY }],
          },
        ]}
      >
        {/* Background Lunar Glow, Twinkling Stars & Shrink-Ray Beam */}
        <Svg
          width={326}
          height={224}
          viewBox="0 0 326 224"
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        >
          <Defs>
            <RadialGradient id="moonHalo" cx="81%" cy="25%" r="36%">
              <Stop offset="0%" stopColor="#FFE14D" stopOpacity="0.85" />
              <Stop offset="55%" stopColor="#FFE97A" stopOpacity="0.34" />
              <Stop offset="100%" stopColor="#FFFDF2" stopOpacity="0" />
            </RadialGradient>
            <RadialGradient id="gruGroundGlow" cx="26%" cy="88%" r="40%">
              <Stop offset="0%" stopColor="#FFD93B" stopOpacity="0.32" />
              <Stop offset="100%" stopColor="#FFFDF2" stopOpacity="0" />
            </RadialGradient>
            <SvgLinearGradient id="shrinkBeam" x1="0" y1="0" x2="1" y2="0.2">
              <Stop offset="0%" stopColor="#FFBA08" stopOpacity="0.85" />
              <Stop offset="100%" stopColor="#FFE97A" stopOpacity="0.18" />
            </SvgLinearGradient>
          </Defs>

          {/* Soft golden moonlit aura & warm floor shadow (fits cleanly inside stage bounds) */}
          <Circle cx="264" cy="58" r="56" fill="url(#moonHalo)" />
          <Ellipse cx="96" cy="216" rx="88" ry="12" fill="url(#gruGroundGlow)" />
          <Ellipse cx="240" cy="217" rx="76" ry="10" fill="url(#gruGroundGlow)" />

          {/* Subtle golden Shrink-Ray aiming beam from Gru's ray gun toward the Moon */}
          <Path
            d="M124 34 L218 46 L218 70 L124 41 Z"
            fill="url(#shrinkBeam)"
          />
          <Line
            x1="125"
            y1="37"
            x2="218"
            y2="58"
            stroke="#E5A200"
            strokeWidth="1.6"
            strokeDasharray="4 4"
            strokeOpacity="0.72"
          />

          {/* Sparkling golden stars around the Moon */}
          <Path d="M182 16 L184 22 L190 24 L184 26 L182 32 L180 26 L174 24 L180 22 Z" fill="#D99B00" opacity="0.9" />
          <Path d="M312 12 L313.5 16.5 L318 18 L313.5 19.5 L312 24 L310.5 19.5 L306 18 L310.5 16.5 Z" fill="#D99B00" opacity="0.85" />
          <Path d="M204 92 L205.5 96 L209.5 97.5 L205.5 99 L204 103 L202.5 99 L198.5 97.5 L202.5 96 Z" fill="#E0A500" opacity="0.8" />
          <Circle cx="164" cy="30" r="2.2" fill="#E0A500" opacity="0.7" />
          <Circle cx="316" cy="100" r="2" fill="#E0A500" opacity="0.7" />
        </Svg>

        {/* THE REAL GOLDEN FULL MOON (top-right) */}
        <Image
          source={ART_IMAGES.moon}
          style={styles.moonImage}
          resizeMode="contain"
        />

        {/* Taut Braided Heist Ropes looped around the Moon into the Minions' raised gloved hands */}
        <Svg
          width={326}
          height={224}
          viewBox="0 0 326 224"
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        >
          {/* Lasso harness band hugging the Moon */}
          <Path
            d="M220 66 Q264 86 308 64"
            fill="none"
            stroke="#8B5A2B"
            strokeWidth="3.4"
            strokeLinecap="round"
          />
          <Path
            d="M220 66 Q264 86 308 64"
            fill="none"
            stroke="#E8B968"
            strokeWidth="1.4"
            strokeDasharray="4 3"
            strokeLinecap="round"
          />
          <Path
            d="M225 46 Q264 60 304 46"
            fill="none"
            stroke="#8B5A2B"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeOpacity="0.8"
          />

          {/* Rope 1: Moon left-bottom -> Stuart & Kevin's joined raised hands */}
          <Line
            x1="234"
            y1="75"
            x2="215"
            y2="177"
            stroke="#7A4B1F"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <Line
            x1="234"
            y1="75"
            x2="215"
            y2="177"
            stroke="#E6B86A"
            strokeWidth="1.3"
            strokeDasharray="4 3"
            strokeLinecap="round"
          />

          {/* Rope 2: Moon center-bottom -> Kevin & Bob's joined raised hands */}
          <Line
            x1="264"
            y1="78"
            x2="262"
            y2="180"
            stroke="#7A4B1F"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <Line
            x1="264"
            y1="78"
            x2="262"
            y2="180"
            stroke="#E6B86A"
            strokeWidth="1.3"
            strokeDasharray="4 3"
            strokeLinecap="round"
          />

          {/* Rope 3: Moon right-bottom -> Bob's raised right hand */}
          <Line
            x1="295"
            y1="73"
            x2="314"
            y2="184"
            stroke="#7A4B1F"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <Line
            x1="295"
            y1="73"
            x2="314"
            y2="184"
            stroke="#E6B86A"
            strokeWidth="1.2"
            strokeDasharray="4 3"
            strokeLinecap="round"
          />

          {/* Rope knot accents where ropes tie to the Moon lasso */}
          <Circle cx="234" cy="75" r="3.4" fill="#6E4118" stroke="#E8B968" strokeWidth="1" />
          <Circle cx="264" cy="78" r="3.4" fill="#6E4118" stroke="#E8B968" strokeWidth="1" />
          <Circle cx="295" cy="73" r="3.4" fill="#6E4118" stroke="#E8B968" strokeWidth="1" />
        </Svg>

        {/* REAL 3D GRU + THREE SISTERS + 3 STACKED MINIONS (left side, 100% uncropped) */}
        <Image
          source={ART_IMAGES.gruFamily}
          style={styles.gruFamilyImage}
          resizeMode="contain"
        />

        {/* REAL 3D MINIONS TRIO BELOW THE MOON GRIPPING THE ROPES */}
        <Image
          source={ART_IMAGES.minionTrio}
          style={styles.pullingMinionsImage}
          resizeMode="contain"
        />
      </Animated.View>
    </View>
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
  bannerOuter: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 4,
  },
  heistStage: {
    width: 326,
    height: 224,
    position: 'relative',
  },
  moonImage: {
    position: 'absolute',
    top: 12,
    right: 14,
    width: 94,
    height: 94,
  },
  gruFamilyImage: {
    position: 'absolute',
    left: 2,
    bottom: 2,
    width: 148,
    height: 218,
  },
  pullingMinionsImage: {
    position: 'absolute',
    right: 2,
    bottom: 4,
    width: 168,
    height: 86,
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
