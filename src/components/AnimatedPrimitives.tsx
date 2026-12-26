import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleProp,
  ViewStyle,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';

interface SpringButtonProps {
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
  disabled?: boolean;
  haptic?: boolean;
  scaleTo?: number;
  accessibilityLabel?: string;
}

/**
 * Silky-smooth spring-animated pressable button with subtle haptic feedback
 */
export const SpringButton: React.FC<SpringButtonProps> = ({
  onPress,
  style,
  children,
  disabled = false,
  haptic = true,
  scaleTo = 0.95,
  accessibilityLabel,
}) => {
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.parallel([
      Animated.spring(scale, {
        toValue: scaleTo,
        speed: 45,
        bounciness: 6,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0.86,
        duration: 110,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handlePressOut = () => {
    Animated.parallel([
      Animated.spring(scale, {
        toValue: 1,
        speed: 26,
        bounciness: 10,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handlePress = () => {
    if (disabled) return;
    if (haptic && Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
    onPress?.();
  };

  return (
    <Pressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      accessibilityLabel={accessibilityLabel}
    >
      <Animated.View style={[style, { transform: [{ scale }], opacity }]}>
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
 * Smooth screen/category transition container (slide + fade + subtle scale)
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
      duration: 320,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [transitionKey, anim]);

  const translateY =
    direction === 'up'
      ? anim.interpolate({ inputRange: [0, 1], outputRange: [22, 0] })
      : 0;

  const translateX =
    direction === 'right'
      ? anim.interpolate({ inputRange: [0, 1], outputRange: [34, 0] })
      : direction === 'left'
      ? anim.interpolate({ inputRange: [0, 1], outputRange: [-34, 0] })
      : 0;

  const scale = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.975, 1],
  });

  return (
    <Animated.View
      style={[
        { flex: 1 },
        style,
        {
          opacity: anim,
          transform: [{ translateY }, { translateX }, { scale }],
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

/**
 * Staggered entrance animation for restaurant & category cards
 */
export const StaggerItem: React.FC<StaggerItemProps> = ({
  index,
  children,
  style,
}) => {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const delay = Math.min(index * 45, 320);
    Animated.timing(progress, {
      toValue: 1,
      duration: 300,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [index, progress]);

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [18, 0],
  });

  return (
    <Animated.View
      style={[
        style,
        {
          opacity: progress,
          transform: [{ translateY }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
};

interface HeartButtonProps {
  isFavorite: boolean;
  onToggle: () => void;
  size?: number;
}

/**
 * Animated bouncy Favorite heart button
 */
export const HeartButton: React.FC<HeartButtonProps> = ({
  isFavorite,
  onToggle,
  size = 22,
}) => {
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
        backgroundColor: isFavorite ? Colors.heartBg : 'rgba(255,255,255,0.06)',
        borderWidth: 1,
        borderColor: isFavorite ? 'rgba(244, 91, 132, 0.45)' : Colors.border,
      }}
      accessibilityLabel={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
    >
      <Animated.View style={{ transform: [{ scale: pop }] }}>
        <Ionicons
          name={isFavorite ? 'heart' : 'heart-outline'}
          size={size}
          color={isFavorite ? Colors.heart : Colors.textSecondary}
        />
      </Animated.View>
    </Pressable>
  );
};
