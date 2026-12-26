import React, { createContext, useCallback, useContext, useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Image,
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';
import { useFoodies } from '../context/FoodiesContext';
import { GreetingSound, PapoySound } from '../types';

const MINION_PULL_IMG = require('../../assets/minions/minion-pull.png');
const PAPOY_1_SOUND = require('../../assets/sounds/yt74-papoy1.mp3');
const PAPOY_2_SOUND = require('../../assets/sounds/yt74-papoy2.mp3');
const PAPOY_3_SOUND = require('../../assets/sounds/yt74-papoy3.mp3');
const GREET_HELLO_SOUND = require('../../assets/sounds/yt-hello.mp3');
const GREET_BELLO_SOUND = require('../../assets/sounds/yt-bello.mp3');
const GREET_BELOOOOO_SOUND = require('../../assets/sounds/yt-belooooo.mp3');

type PullSide = 'right' | 'left';
type PapoyVariant = 'click' | 'yay' | PapoySound;

interface MinionPullContextValue {
  triggerPull: (side?: PullSide) => void;
  playPapoy: (variant?: PapoyVariant) => void;
  playGreeting: (overrideSound?: GreetingSound) => void;
  soundEnabled: boolean;
  toggleSoundEnabled: () => void;
}

const MinionPullContext = createContext<MinionPullContextValue>({
  triggerPull: () => {},
  playPapoy: () => {},
  playGreeting: () => {},
  soundEnabled: true,
  toggleSoundEnabled: () => {},
});

export const useMinionPull = () => useContext(MinionPullContext);

/**
 * Renders a real 3D Minion peeking out from the screen edge and yanking an
 * elastic banana-neon strap whenever a button or category is clicked!
 * Zero continuous loops, pointerEvents="none", super lightweight 60fps.
 */
export const MinionPullProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { greetingSound, papoySound, isLoaded } = useFoodies();
  const pullAnim = useRef(new Animated.Value(0)).current; // 0 = hidden, 1 = popped in & grabbing, 1.35 = tugging!
  const sideRef = useRef<PullSide>('right');
  const [side, setSide] = React.useState<PullSide>('right');
  const [soundEnabled, setSoundEnabled] = React.useState<boolean>(true);
  const soundEnabledRef = useRef<boolean>(true);
  const greetingSoundRef = useRef<GreetingSound>(greetingSound);
  const papoySoundRef = useRef<PapoySound>(papoySound);
  const hasPlayedLaunchRef = useRef<boolean>(false);
  const activeAnim = useRef<Animated.CompositeAnimation | null>(null);

  const papoy1Player = useAudioPlayer(PAPOY_1_SOUND);
  const papoy2Player = useAudioPlayer(PAPOY_2_SOUND);
  const papoy3Player = useAudioPlayer(PAPOY_3_SOUND);
  const helloPlayer = useAudioPlayer(GREET_HELLO_SOUND);
  const belloPlayer = useAudioPlayer(GREET_BELLO_SOUND);
  const beloooooPlayer = useAudioPlayer(GREET_BELOOOOO_SOUND);

  useEffect(() => {
    greetingSoundRef.current = greetingSound;
  }, [greetingSound]);

  useEffect(() => {
    papoySoundRef.current = papoySound;
  }, [papoySound]);

  useEffect(() => {
    if (Platform.OS !== 'web') {
      setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});
    }
  }, []);

  const toggleSoundEnabled = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundEnabledRef.current = next;
      return next;
    });
  }, []);

  const playSafe = useCallback((player: ReturnType<typeof useAudioPlayer> | null) => {
    if (!player) return;
    try {
      player
        .seekTo(0)
        .then(() => {
          try {
            player.play();
          } catch {}
        })
        .catch(() => {
          try {
            player.play();
          } catch {}
        });
    } catch {
      // Ignore audio errors on restricted environments
    }
  }, []);

  const playPapoy = useCallback(
    (variant: PapoyVariant = 'click') => {
      const isDirectPreview =
        variant === 'papoy1' || variant === 'papoy2' || variant === 'papoy3';
      if (!isDirectPreview && !soundEnabledRef.current) return;

      const target: PapoySound =
        variant === 'yay'
          ? 'papoy3'
          : isDirectPreview
          ? variant
          : papoySoundRef.current;

      const player =
        target === 'papoy1'
          ? papoy1Player
          : target === 'papoy3'
          ? papoy3Player
          : papoy2Player;
      playSafe(player);
    },
    [papoy1Player, papoy2Player, papoy3Player, playSafe]
  );

  const playGreeting = useCallback(
    (overrideSound?: GreetingSound) => {
      const target = overrideSound ?? greetingSoundRef.current;
      const player =
        target === 'bello'
          ? belloPlayer
          : target === 'belooooo'
          ? beloooooPlayer
          : helloPlayer;
      playSafe(player);
    },
    [helloPlayer, belloPlayer, beloooooPlayer, playSafe]
  );

  // Play the user's selected Minion greeting once when opening the app!
  useEffect(() => {
    if (!isLoaded || hasPlayedLaunchRef.current) return;
    hasPlayedLaunchRef.current = true;
    const t = setTimeout(() => {
      playGreeting(greetingSoundRef.current);
    }, 320);
    return () => clearTimeout(t);
  }, [isLoaded, playGreeting]);

  const triggerPull = useCallback(
    (preferredSide?: PullSide) => {
      const nextSide: PullSide =
        preferredSide ?? (sideRef.current === 'right' ? 'left' : 'right');
      sideRef.current = nextSide;
      setSide(nextSide);

      if (activeAnim.current) {
        activeAnim.current.stop();
      }
      pullAnim.setValue(0);

      activeAnim.current = Animated.sequence([
        // 1. Pop in eagerly from edge
        Animated.timing(pullAnim, {
          toValue: 1,
          duration: 130,
          easing: Easing.out(Easing.back(1.6)),
          useNativeDriver: true,
        }),
        // 2. Cheeky tug / pull motion!
        Animated.timing(pullAnim, {
          toValue: 1.35,
          duration: 140,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        // 3. Snap back & zip out smoothly
        Animated.timing(pullAnim, {
          toValue: 0,
          duration: 210,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
      ]);
      activeAnim.current.start();
    },
    [pullAnim]
  );

  const isRight = side === 'right';

  const translateX = pullAnim.interpolate({
    inputRange: [0, 1, 1.35],
    outputRange: isRight ? [145, 6, 36] : [-145, -6, -36],
  });

  const rotate = pullAnim.interpolate({
    inputRange: [0, 1, 1.35],
    outputRange: isRight
      ? ['18deg', '-10deg', '14deg']
      : ['-18deg', '10deg', '-14deg'],
  });

  const scale = pullAnim.interpolate({
    inputRange: [0, 1, 1.35],
    outputRange: [0.82, 1.04, 0.96],
  });

  const opacity = pullAnim.interpolate({
    inputRange: [0, 0.15, 1, 1.35],
    outputRange: [0, 1, 1, 1],
  });

  const strapScaleX = pullAnim.interpolate({
    inputRange: [0, 1, 1.35],
    outputRange: [0.1, 0.7, 1.25],
  });

  return (
    <MinionPullContext.Provider
      value={{ triggerPull, playPapoy, playGreeting, soundEnabled, toggleSoundEnabled }}
    >
      <View style={{ flex: 1 }}>
        {children}

        {/* Real 3D Minion Pull Overlay */}
        <View
          pointerEvents="none"
          style={[
            styles.overlayWrap,
            isRight ? styles.overlayRight : styles.overlayLeft,
          ]}
        >
          <Animated.View
            style={[
              styles.pullGroup,
              !isRight && { flexDirection: 'row-reverse' },
              {
                opacity,
                transform: [{ translateX }, { rotate }, { scale }],
              },
            ]}
          >
            {/* Elastic banana-neon pull strap */}
            <Animated.View
              style={[
                styles.pullStrap,
                { transform: [{ scaleX: strapScaleX }] },
              ]}
            />
            <Image
              source={MINION_PULL_IMG}
              style={[
                styles.minionPullImg,
                !isRight && { transform: [{ scaleX: -1 }] },
              ]}
              resizeMode="contain"
            />
          </Animated.View>
        </View>
      </View>
    </MinionPullContext.Provider>
  );
};

interface SpringButtonProps {
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
  disabled?: boolean;
  haptic?: boolean;
  scaleTo?: number;
  minionPull?: boolean;
  sound?: boolean;
  pullSide?: PullSide;
  accessibilityLabel?: string;
}

/**
 * Minion-inspired elastic pull button: tugs sideways slightly on press,
 * rebounds with silky spring physics, and plays the Minion "Papoy!" click sound!
 */
export const SpringButton: React.FC<SpringButtonProps> = ({
  onPress,
  style,
  children,
  disabled = false,
  haptic = true,
  scaleTo = 0.95,
  minionPull = true,
  sound = true,
  pullSide,
  accessibilityLabel,
}) => {
  const { triggerPull, playPapoy } = useMinionPull();
  const scale = useRef(new Animated.Value(1)).current;
  const tugX = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.parallel([
      Animated.spring(scale, {
        toValue: scaleTo,
        speed: 45,
        bounciness: 6,
        useNativeDriver: true,
      }),
      Animated.timing(tugX, {
        toValue: pullSide === 'left' ? -5 : 5,
        duration: 95,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0.88,
        duration: 95,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handlePressOut = () => {
    Animated.parallel([
      Animated.spring(scale, {
        toValue: 1,
        speed: 24,
        bounciness: 11,
        useNativeDriver: true,
      }),
      Animated.spring(tugX, {
        toValue: 0,
        speed: 22,
        bounciness: 12,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 140,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handlePress = () => {
    if (disabled) return;
    if (haptic && Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    if (minionPull) {
      triggerPull(pullSide);
    }
    if (sound) {
      playPapoy('click');
    }
    onPress?.();
  };

  const flat = StyleSheet.flatten(style) ?? {};
  const {
    flex,
    flexGrow,
    flexShrink,
    flexBasis,
    width,
    minWidth,
    maxWidth,
    alignSelf,
    margin,
    marginTop,
    marginBottom,
    marginLeft,
    marginRight,
    marginHorizontal,
    marginVertical,
    ...innerStyle
  } = flat;

  const hasFlexOrWidth =
    flex !== undefined ||
    flexGrow !== undefined ||
    flexBasis !== undefined ||
    width !== undefined;

  const pressableStyle: ViewStyle = {
    ...(flex !== undefined ? { flex } : {}),
    ...(flexGrow !== undefined ? { flexGrow } : {}),
    ...(flexShrink !== undefined ? { flexShrink } : {}),
    ...(flexBasis !== undefined ? { flexBasis } : {}),
    ...(width !== undefined ? { width } : {}),
    ...(minWidth !== undefined ? { minWidth } : {}),
    ...(maxWidth !== undefined ? { maxWidth } : {}),
    ...(alignSelf !== undefined ? { alignSelf } : {}),
    ...(margin !== undefined ? { margin } : {}),
    ...(marginTop !== undefined ? { marginTop } : {}),
    ...(marginBottom !== undefined ? { marginBottom } : {}),
    ...(marginLeft !== undefined ? { marginLeft } : {}),
    ...(marginRight !== undefined ? { marginRight } : {}),
    ...(marginHorizontal !== undefined ? { marginHorizontal } : {}),
    ...(marginVertical !== undefined ? { marginVertical } : {}),
  };

  return (
    <Pressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      accessibilityLabel={accessibilityLabel}
      style={pressableStyle}
    >
      <Animated.View
        style={[
          innerStyle,
          hasFlexOrWidth && { width: '100%' },
          flex !== undefined && { flex: 1 },
          {
            transform: [{ translateX: tugX }, { scale }],
            opacity,
          },
        ]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
};

interface TransitionScreenProps {
  transitionKey: string;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  direction?: 'up' | 'right' | 'left';
}

/**
 * Smooth elastic screen/category pull-in transition
 */
export const TransitionScreen: React.FC<TransitionScreenProps> = ({
  transitionKey,
  children,
  style,
  direction = 'up',
}) => {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    anim.setValue(0);
    Animated.timing(anim, {
      toValue: 1,
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [transitionKey, anim]);

  const translateY =
    direction === 'up'
      ? anim.interpolate({ inputRange: [0, 1], outputRange: [14, 0] })
      : 0;

  const translateX =
    direction === 'right'
      ? anim.interpolate({ inputRange: [0, 1], outputRange: [26, 0] })
      : direction === 'left'
      ? anim.interpolate({ inputRange: [0, 1], outputRange: [-26, 0] })
      : 0;

  return (
    <Animated.View
      style={[
        { flex: 1 },
        style,
        {
          opacity: anim,
          transform: [{ translateY }, { translateX }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
};

interface StaggerItemProps {
  index: number;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export const StaggerItem: React.FC<StaggerItemProps> = ({
  children,
  style,
}) => {
  return <Animated.View style={style}>{children}</Animated.View>;
};

interface HeartButtonProps {
  isFavorite: boolean;
  onToggle: () => void;
  size?: number;
}

export const HeartButton: React.FC<HeartButtonProps> = ({
  isFavorite,
  onToggle,
  size = 22,
}) => {
  const { triggerPull, playPapoy } = useMinionPull();
  const { colors } = useFoodies();
  const pop = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    Animated.sequence([
      Animated.spring(pop, {
        toValue: 1.35,
        speed: 50,
        bounciness: 14,
        useNativeDriver: true,
      }),
      Animated.spring(pop, {
        toValue: 1,
        speed: 30,
        bounciness: 10,
        useNativeDriver: true,
      }),
    ]).start();
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    }
    if (!isFavorite) {
      triggerPull('right');
      playPapoy('yay');
    } else {
      playPapoy('click');
    }
    onToggle();
  };

  return (
    <Pressable
      onPress={handlePress}
      hitSlop={10}
      style={{
        width: size + 16,
        height: size + 16,
        borderRadius: (size + 16) / 2,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: isFavorite ? colors.heartBg : colors.bgElevated,
        borderWidth: 1.2,
        borderColor: isFavorite ? colors.spicyBorder : colors.neonYellowBorder,
      }}
      accessibilityLabel={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
    >
      <Animated.View style={{ transform: [{ scale: pop }] }}>
        <Ionicons
          name={isFavorite ? 'heart' : 'heart-outline'}
          size={size}
          color={isFavorite ? colors.heart : colors.textSecondary}
        />
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  overlayWrap: {
    position: 'absolute',
    bottom: 92,
    zIndex: 999,
  },
  overlayRight: {
    right: -4,
  },
  overlayLeft: {
    left: -4,
  },
  pullGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pullStrap: {
    width: 44,
    height: 8,
    borderRadius: 999,
    backgroundColor: '#2B2820',
    borderWidth: 2,
    borderColor: Colors.neonYellow,
    marginRight: -16,
  },
  minionPullImg: {
    width: 106,
    height: 106,
  },
});
