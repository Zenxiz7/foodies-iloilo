import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, Path, RadialGradient, Stop } from 'react-native-svg';
import { SisterId } from '../types';
import { Colors } from '../theme/colors';

const SISTER_IMAGES = {
  margo: require('../../assets/sisters/margo.png'),
  edith: require('../../assets/sisters/edith.png'),
  agnes: require('../../assets/sisters/agnes.png'),
  hero: require('../../assets/sisters/sisters-hero.png'),
  agnesFull: require('../../assets/sisters/agnes-full.png'),
};

/**
 * Real Despicable Me Three Sisters circular avatar portraits
 * (Margo, Edith, and Agnes) framed in a soft yellow-neon ring.
 */
export const SisterAvatar: React.FC<{ sister: SisterId; size?: number }> = ({
  sister,
  size = 44,
}) => {
  const accentBg =
    sister === 'margo'
      ? '#25333A'
      : sister === 'edith'
      ? '#3A2334'
      : '#2E263D';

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
        source={SISTER_IMAGES[sister]}
        style={{
          width: size - 4,
          height: size - 4,
          borderRadius: (size - 4) / 2,
        }}
        resizeMode="cover"
      />
    </View>
  );
};

/**
 * Hero Banner featuring the real Despicable Me Three Sisters (Margo, Edith & Agnes)
 * floating over a soft muted yellow-neon ambient glow!
 */
export const ThreeSistersBanner: React.FC = () => {
  const floatAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -5,
          duration: 2100,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 2100,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );

    floatLoop.start();
    return () => floatLoop.stop();
  }, [floatAnim]);

  return (
    <View style={styles.bannerWrap}>
      {/* Soft yellow-neon ambient halo + subtle sparkles centered behind the sisters */}
      <View style={styles.haloCenterWrap} pointerEvents="none">
        <Svg width={310} height={200} viewBox="0 0 310 200">
          <Defs>
            <RadialGradient id="realNeonHalo" cx="50%" cy="52%" r="50%">
              <Stop offset="0%" stopColor="#E4D64B" stopOpacity="0.34" />
              <Stop offset="60%" stopColor="#E4D64B" stopOpacity="0.11" />
              <Stop offset="100%" stopColor="#E4D64B" stopOpacity="0" />
            </RadialGradient>
          </Defs>
          <Ellipse cx="155" cy="105" rx="145" ry="86" fill="url(#realNeonHalo)" />
          <Path
            d="M28 32 L30 39 L37 41 L30 43 L28 50 L26 43 L19 41 L26 39 Z"
            fill="#E4D64B"
            opacity="0.88"
          />
          <Path
            d="M276 34 L278 40 L284 42 L278 44 L276 50 L274 44 L268 42 L274 40 Z"
            fill="#E4D64B"
            opacity="0.85"
          />
          <Circle cx="52" cy="154" r="3" fill="#EC73AE" opacity="0.75" />
          <Circle cx="262" cy="148" r="3" fill="#B895FF" opacity="0.78" />
          <Circle cx="70" cy="22" r="2.2" fill="#62C2CC" opacity="0.8" />
        </Svg>
      </View>

      <Animated.View
        style={{
          transform: [{ translateY: floatAnim }],
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Image
          source={SISTER_IMAGES.hero}
          style={styles.heroImage}
          resizeMode="contain"
        />
      </Animated.View>
    </View>
  );
};

/**
 * Joyful Agnes cutout for Ate! and Favorites empty states
 */
export const FluffyEmptyArt: React.FC = () => (
  <View style={styles.emptyWrap}>
    <Svg
      width={144}
      height={144}
      viewBox="0 0 144 144"
      style={StyleSheet.absoluteFill}
    >
      <Defs>
        <RadialGradient id="emptyAgnesHalo" cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor="#E4D64B" stopOpacity="0.30" />
          <Stop offset="100%" stopColor="#E4D64B" stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Circle cx="72" cy="72" r="64" fill="url(#emptyAgnesHalo)" />
    </Svg>
    <Image
      source={SISTER_IMAGES.agnesFull}
      style={styles.emptyImage}
      resizeMode="contain"
    />
  </View>
);

const styles = StyleSheet.create({
  avatarRing: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.8,
    borderColor: Colors.neonYellowBorder,
    overflow: 'hidden',
  },
  bannerWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 205,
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
  heroImage: {
    width: 245,
    height: 198,
  },
  emptyWrap: {
    width: 144,
    height: 144,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  emptyImage: {
    width: 128,
    height: 132,
  },
});
