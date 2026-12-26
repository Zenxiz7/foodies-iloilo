import React, { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import { SisterId } from '../types';
import { Colors } from '../theme/colors';

/**
 * Cute stylized vector illustrations of the Despicable Me Three Sisters:
 * - Margo (oldest, round dark glasses, high ponytail, cozy olive/plum hoodie)
 * - Edith (middle, signature pink-striped knit beanie, mischievous grin)
 * - Agnes (youngest, tall spiky top ponytail, red hair tie, fluffy unicorn!)
 */

export const SisterAvatar: React.FC<{ sister: SisterId; size?: number }> = ({
  sister,
  size = 44,
}) => {
  if (sister === 'margo') {
    return (
      <Svg width={size} height={size} viewBox="0 0 64 64">
        <Circle cx="32" cy="32" r="30" fill="#23222E" stroke={Colors.neonYellowBorder} strokeWidth="2" />
        {/* Ponytail */}
        <Path d="M44 16 C56 14 58 28 50 35 C46 31 44 24 44 16 Z" fill="#4A2E24" />
        <Circle cx="45" cy="18" r="3" fill={Colors.margoTeal} />
        {/* Hoodie shoulders */}
        <Path d="M16 58 C18 46 25 43 32 43 C39 43 46 46 48 58 Z" fill="#6F8F5F" />
        <Path d="M26 44 L32 50 L38 44" stroke="#E4D64B" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        {/* Face */}
        <Circle cx="32" cy="29" r="14" fill="#FAD2B4" />
        {/* Hair bangs */}
        <Path d="M18 27 C18 16 26 13 33 13 C42 13 46 18 46 27 C42 21 36 19 31 20 C25 20 21 23 18 27 Z" fill="#4A2E24" />
        {/* Margo's iconic round dark glasses */}
        <Circle cx="26.5" cy="29.5" r="5" fill="#FFFDF7" stroke="#221F28" strokeWidth="2.2" />
        <Circle cx="37.5" cy="29.5" r="5" fill="#FFFDF7" stroke="#221F28" strokeWidth="2.2" />
        <Path d="M31.5 29.5 L32.5 29.5" stroke="#221F28" strokeWidth="2.2" />
        {/* Eyes */}
        <Circle cx="26.8" cy="29.5" r="2" fill="#2B1F1B" />
        <Circle cx="37.8" cy="29.5" r="2" fill="#2B1F1B" />
        <Circle cx="27.5" cy="28.7" r="0.7" fill="#FFFFFF" />
        <Circle cx="38.5" cy="28.7" r="0.7" fill="#FFFFFF" />
        {/* Warm smile */}
        <Path d="M28 36.5 Q32 39.5 36 36.5" stroke="#8C4B42" strokeWidth="1.8" fill="none" strokeLinecap="round" />
        {/* Rosy cheeks */}
        <Circle cx="21.5" cy="34" r="2" fill="#F29494" opacity="0.45" />
        <Circle cx="42.5" cy="34" r="2" fill="#F29494" opacity="0.45" />
      </Svg>
    );
  }

  if (sister === 'edith') {
    return (
      <Svg width={size} height={size} viewBox="0 0 64 64">
        <Circle cx="32" cy="32" r="30" fill="#23222E" stroke={Colors.neonYellowBorder} strokeWidth="2" />
        {/* Pink jacket */}
        <Path d="M16 58 C18 46 24 44 32 44 C40 44 46 46 48 58 Z" fill="#E15C9C" />
        <Path d="M32 44 L32 58" stroke="#F8BDD9" strokeWidth="2" />
        {/* Blonde hair tufts */}
        <Path d="M18 30 L15 36 L21 35 Z" fill="#E8C25B" />
        <Path d="M46 30 L49 36 L43 35 Z" fill="#E8C25B" />
        {/* Face */}
        <Circle cx="32" cy="32" r="13" fill="#FCE0C8" />
        {/* Edith's iconic pink striped knit beanie */}
        <Path d="M17 28 C17 14 24 10 32 10 C40 10 47 14 47 28 Z" fill="#EC69A9" />
        <Path d="M19 21 Q32 17 45 21" stroke="#F8B5D7" strokeWidth="3.2" fill="none" />
        <Path d="M22 15 Q32 12 42 15" stroke="#B63F7A" strokeWidth="2.4" fill="none" />
        {/* Beanie rim */}
        <Rect x="16" y="24" width="32" height="5" rx="2.5" fill="#D54D8E" />
        {/* Eyes peeking under beanie */}
        <Circle cx="27" cy="33" r="2.2" fill="#2A2029" />
        <Circle cx="37" cy="33" r="2.2" fill="#2A2029" />
        <Circle cx="27.7" cy="32.2" r="0.8" fill="#FFFFFF" />
        <Circle cx="37.7" cy="32.2" r="0.8" fill="#FFFFFF" />
        {/* Cheeky grin */}
        <Path d="M27.5 38.5 Q32 41.5 37.5 37.8" stroke="#7E3D4B" strokeWidth="2" fill="none" strokeLinecap="round" />
        <Circle cx="22.5" cy="36.5" r="2" fill="#F29494" opacity="0.45" />
        <Circle cx="41.5" cy="36.5" r="2" fill="#F29494" opacity="0.45" />
      </Svg>
    );
  }

  // Agnes
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Circle cx="32" cy="32" r="30" fill="#23222E" stroke={Colors.neonYellowBorder} strokeWidth="2" />
      {/* Agnes's iconic tall spiky top ponytail */}
      <Path d="M32 4 C27 8 26 14 29 18 L35 18 C38 14 37 8 32 4 Z" fill="#1D1B22" />
      <Rect x="28" y="15.5" width="8" height="3.2" rx="1.6" fill="#EF4E5E" />
      {/* Overalls & yellow striped shirt */}
      <Path d="M17 58 C19 46 25 44 32 44 C39 44 45 46 47 58 Z" fill="#E4D64B" />
      <Path d="M23 47 L23 58 M41 47 L41 58" stroke="#4D77B8" strokeWidth="4" />
      <Rect x="22" y="51" width="20" height="7" fill="#4D77B8" />
      {/* Face */}
      <Circle cx="32" cy="32" r="13.5" fill="#FBD5B8" />
      {/* Black hair bangs */}
      <Path d="M18.5 30 C19 20 24 17 32 17 C40 17 45 20 45.5 30 C41 25 36 24 32 24 C28 24 23 25 18.5 30 Z" fill="#1D1B22" />
      {/* Big sparkly happy eyes */}
      <Circle cx="26.5" cy="32.5" r="3.4" fill="#FFFFFF" />
      <Circle cx="37.5" cy="32.5" r="3.4" fill="#FFFFFF" />
      <Circle cx="26.8" cy="32.8" r="2.2" fill="#2A1D1B" />
      <Circle cx="37.8" cy="32.8" r="2.2" fill="#2A1D1B" />
      <Circle cx="27.6" cy="31.7" r="0.9" fill="#FFFFFF" />
      <Circle cx="38.6" cy="31.7" r="0.9" fill="#FFFFFF" />
      {/* Big joyful smile */}
      <Path d="M27 38.5 Q32 43.5 37 38.5 Z" fill="#E86578" />
      <Circle cx="21.5" cy="36.5" r="2.2" fill="#F28A95" opacity="0.55" />
      <Circle cx="42.5" cy="36.5" r="2.2" fill="#F28A95" opacity="0.55" />
    </Svg>
  );
};

/**
 * Hero Banner featuring Margo, Edith, and Agnes together enjoying Iloilo food,
 * gently floating inside a soft muted neon-yellow halo!
 */
export const ThreeSistersBanner: React.FC = () => {
  const floatAnim = useRef(new Animated.Value(0)).current;
  const sparkleAnim = useRef(new Animated.Value(0.55)).current;

  useEffect(() => {
    const floatLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -4,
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

    const sparkleLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(sparkleAnim, {
          toValue: 1,
          duration: 1400,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(sparkleAnim, {
          toValue: 0.45,
          duration: 1400,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    );

    floatLoop.start();
    sparkleLoop.start();

    return () => {
      floatLoop.stop();
      sparkleLoop.stop();
    };
  }, [floatAnim, sparkleAnim]);

  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', height: 144 }}>
      <Animated.View style={{ transform: [{ translateY: floatAnim }] }}>
        <Svg width={310} height={140} viewBox="0 0 310 140">
          <Defs>
            <RadialGradient id="neonHalo" cx="50%" cy="52%" r="52%">
              <Stop offset="0%" stopColor="#E4D64B" stopOpacity="0.28" />
              <Stop offset="65%" stopColor="#E4D64B" stopOpacity="0.08" />
              <Stop offset="100%" stopColor="#E4D64B" stopOpacity="0" />
            </RadialGradient>
            <LinearGradient id="tableGrad" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0%" stopColor="#2B2A38" />
              <Stop offset="50%" stopColor="#353445" />
              <Stop offset="100%" stopColor="#2B2A38" />
            </LinearGradient>
          </Defs>

          {/* Soft yellow neon ambient halo */}
          <Ellipse cx="155" cy="74" rx="140" ry="60" fill="url(#neonHalo)" />

          {/* Floating yellow neon sparkles */}
          <Path d="M28 24 L30 30 L36 32 L30 34 L28 40 L26 34 L20 32 L26 30 Z" fill="#E4D64B" opacity="0.85" />
          <Path d="M278 22 L280 27 L285 29 L280 31 L278 36 L276 31 L271 29 L276 27 Z" fill="#E4D64B" opacity="0.8" />
          <Circle cx="52" cy="18" r="2.5" fill="#EC73AE" opacity="0.7" />
          <Circle cx="255" cy="48" r="2.5" fill="#B895FF" opacity="0.75" />
          <Circle cx="156" cy="12" r="2.2" fill="#E4D64B" opacity="0.8" />

          {/* --- MARGO (Left, tallest) --- */}
          <G transform="translate(46, 12)">
            {/* Ponytail */}
            <Path d="M46 20 C60 18 63 36 53 45 C47 40 46 30 46 20 Z" fill="#4A2E24" />
            <Circle cx="47" cy="22" r="3.2" fill="#62C2CC" />
            {/* Olive hoodie + dark skirt */}
            <Path d="M12 92 C14 66 22 58 34 58 C46 58 54 66 56 92 Z" fill="#708E61" />
            <Path d="M25 60 L34 69 L43 60" stroke="#E4D64B" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            {/* Neck & Head */}
            <Rect x="30" y="51" width="8" height="9" rx="3" fill="#F0BC99" />
            <Circle cx="34" cy="36" r="18" fill="#FAD2B4" />
            {/* Hair */}
            <Path d="M16 33 C17 18 25 14 34 14 C44 14 51 20 52 33 C47 26 40 23 33 24 C26 24 20 28 16 33 Z" fill="#4A2E24" />
            {/* Iconic Glasses */}
            <Circle cx="27" cy="37" r="6.3" fill="#FFFDF7" stroke="#201D26" strokeWidth="2.4" />
            <Circle cx="41" cy="37" r="6.3" fill="#FFFDF7" stroke="#201D26" strokeWidth="2.4" />
            <Path d="M33.3 37 L34.7 37" stroke="#201D26" strokeWidth="2.4" />
            <Circle cx="27.5" cy="37" r="2.4" fill="#2A1E1A" />
            <Circle cx="41.5" cy="37" r="2.4" fill="#2A1E1A" />
            <Circle cx="28.3" cy="36" r="0.9" fill="#FFFFFF" />
            <Circle cx="42.3" cy="36" r="0.9" fill="#FFFFFF" />
            <Path d="M29 46 Q34 49.5 39 46" stroke="#8C4B42" strokeWidth="2" fill="none" strokeLinecap="round" />
            <Circle cx="20.5" cy="43" r="2.4" fill="#F29494" opacity="0.45" />
            <Circle cx="47.5" cy="43" r="2.4" fill="#F29494" opacity="0.45" />
            {/* Iced coffee in hand */}
            <Rect x="5" y="72" width="13" height="17" rx="3" fill="#D5A16E" stroke="#E4D64B" strokeWidth="1.4" />
            <Rect x="4" y="70" width="15" height="3.5" rx="1.5" fill="#F8F5EC" />
            <Path d="M11.5 64 L11.5 72" stroke="#62C2CC" strokeWidth="2" strokeLinecap="round" />
          </G>

          {/* --- EDITH (Right, medium height, pink striped beanie) --- */}
          <G transform="translate(194, 22)">
            {/* Pink hoodie */}
            <Path d="M13 84 C15 62 23 56 34 56 C45 56 53 62 55 84 Z" fill="#E15C9C" />
            <Path d="M34 56 L34 84" stroke="#F8BDD9" strokeWidth="2.2" />
            {/* Blonde hair tufts */}
            <Path d="M16 37 L11 45 L20 43 Z" fill="#E8C25B" />
            <Path d="M52 37 L57 45 L48 43 Z" fill="#E8C25B" />
            {/* Face */}
            <Circle cx="34" cy="39" r="16.5" fill="#FCE0C8" />
            {/* Striped pink beanie */}
            <Path d="M15 35 C15 17 23 11 34 11 C45 11 53 17 53 35 Z" fill="#EC69A9" />
            <Path d="M18 25 Q34 20 50 25" stroke="#F9BDD9" strokeWidth="3.8" fill="none" />
            <Path d="M21 17 Q34 13 47 17" stroke="#B63F7A" strokeWidth="2.8" fill="none" />
            <Rect x="14" y="30" width="40" height="6" rx="3" fill="#D54D8E" />
            {/* Eyes + cheeky grin */}
            <Circle cx="27.5" cy="40.5" r="2.6" fill="#2A2029" />
            <Circle cx="40.5" cy="40.5" r="2.6" fill="#2A2029" />
            <Circle cx="28.3" cy="39.6" r="0.9" fill="#FFFFFF" />
            <Circle cx="41.3" cy="39.6" r="0.9" fill="#FFFFFF" />
            <Path d="M28 47.5 Q34 51.5 41 46.5" stroke="#7E3D4B" strokeWidth="2.1" fill="none" strokeLinecap="round" />
            <Circle cx="22" cy="45" r="2.2" fill="#F29494" opacity="0.45" />
            <Circle cx="46" cy="45" r="2.2" fill="#F29494" opacity="0.45" />
            {/* Crispy chicken wing in hand */}
            <Ellipse cx="54" cy="74" rx="7" ry="5" fill="#D97C36" stroke="#E4D64B" strokeWidth="1.2" />
            <Rect x="45" y="73" width="6" height="3" rx="1.5" fill="#F7EFE0" />
          </G>

          {/* --- AGNES (Center front, youngest + fluffy mini unicorn!) --- */}
          <G transform="translate(120, 26)">
            {/* Tall spiky top ponytail */}
            <Path d="M35 0 C28 6 27 14 31 20 L39 20 C43 14 42 6 35 0 Z" fill="#1B1921" />
            <Rect x="30" y="16" width="10" height="4" rx="2" fill="#EF4E5E" />
            {/* Yellow striped tee & denim overalls */}
            <Path d="M14 84 C16 64 24 58 35 58 C46 58 54 64 56 84 Z" fill="#E4D64B" />
            <Path d="M18 67 L52 67" stroke="#C9A82F" strokeWidth="2" />
            <Path d="M24 61 L24 84 M46 61 L46 84" stroke="#4D77B8" strokeWidth="4.8" />
            <Rect x="22" y="69" width="26" height="15" fill="#4D77B8" />
            <Circle cx="26" cy="72" r="1.7" fill="#E4D64B" />
            <Circle cx="44" cy="72" r="1.7" fill="#E4D64B" />
            {/* Face */}
            <Circle cx="35" cy="39" r="17" fill="#FBD5B8" />
            {/* Black hair */}
            <Path d="M18 37 C18.5 24 25 20 35 20 C45 20 51.5 24 52 37 C47 31 41 29 35 29 C29 29 23 31 18 37 Z" fill="#1B1921" />
            {/* Big joyful sparkly eyes */}
            <Circle cx="28" cy="40" r="4.2" fill="#FFFFFF" />
            <Circle cx="42" cy="40" r="4.2" fill="#FFFFFF" />
            <Circle cx="28.4" cy="40.3" r="2.7" fill="#2A1D1B" />
            <Circle cx="42.4" cy="40.3" r="2.7" fill="#2A1D1B" />
            <Circle cx="29.4" cy="39" r="1.1" fill="#FFFFFF" />
            <Circle cx="43.4" cy="39" r="1.1" fill="#FFFFFF" />
            {/* Big open happy smile */}
            <Path d="M29 47.5 Q35 53.5 41 47.5 Z" fill="#E86578" />
            <Circle cx="21.5" cy="45" r="2.6" fill="#F28A95" opacity="0.55" />
            <Circle cx="48.5" cy="45" r="2.6" fill="#F28A95" opacity="0.55" />
            {/* Tiny fluffy unicorn peeking beside Agnes! */}
            <G transform="translate(46, 56)">
              <Circle cx="11" cy="14" r="8" fill="#FAF8FF" stroke="#E4D64B" strokeWidth="1.2" />
              <Path d="M9 6 L11 -1 L13 6 Z" fill="#E4D64B" />
              <Path d="M5 9 Q2 13 6 17" stroke="#EC73AE" strokeWidth="2.4" fill="none" strokeLinecap="round" />
              <Circle cx="13" cy="13" r="1.3" fill="#25202D" />
              <Circle cx="15" cy="16" r="1.4" fill="#F4A8C6" opacity="0.7" />
            </G>
          </G>

          {/* Cozy table ledge with steaming bowl of Batchoy / Ramen */}
          <Rect x="22" y="106" width="266" height="16" rx="8" fill="url(#tableGrad)" stroke={Colors.neonYellowBorder} strokeWidth="1.5" />

          {/* Steaming Ramen / Batchoy bowl in center */}
          <G transform="translate(133, 89)">
            <Path d="M4 12 C4 24 14 28 22 28 C30 28 40 24 40 12 Z" fill="#E4D64B" />
            <Ellipse cx="22" cy="12" rx="18" ry="4.5" fill="#633D22" stroke="#EFE46A" strokeWidth="1.2" />
            <Circle cx="16" cy="11.5" r="3" fill="#FFFDF5" />
            <Circle cx="16" cy="11.5" r="1.4" fill="#F59E0B" />
            <Path d="M24 10 L31 12" stroke="#4ADE80" strokeWidth="2" strokeLinecap="round" />
            {/* Chopsticks */}
            <Path d="M29 10 L44 2" stroke="#F6F5EC" strokeWidth="1.6" strokeLinecap="round" />
            <Path d="M31 12 L46 6" stroke="#F6F5EC" strokeWidth="1.6" strokeLinecap="round" />
          </G>
        </Svg>
      </Animated.View>
    </View>
  );
};

/**
 * Cute Agnes + Fluffy Unicorn empty state illustration for "Ate!" & Favorites
 */
export const FluffyEmptyArt: React.FC = () => (
  <Svg width={132} height={116} viewBox="0 0 132 116">
    <Defs>
      <RadialGradient id="emptyHalo" cx="50%" cy="50%" r="50%">
        <Stop offset="0%" stopColor="#E4D64B" stopOpacity="0.24" />
        <Stop offset="100%" stopColor="#E4D64B" stopOpacity="0" />
      </RadialGradient>
    </Defs>
    <Circle cx="66" cy="58" r="54" fill="url(#emptyHalo)" />
    {/* Fluffy Unicorn */}
    <G transform="translate(26, 22)">
      {/* Horn */}
      <Path d="M36 14 L40 0 L44 14 Z" fill="#E4D64B" />
      {/* Fluffy cloud body */}
      <Circle cx="26" cy="56" r="18" fill="#FAF8FF" />
      <Circle cx="44" cy="54" r="19" fill="#FAF8FF" />
      <Circle cx="56" cy="58" r="15" fill="#FAF8FF" />
      {/* Head */}
      <Circle cx="40" cy="30" r="17" fill="#FFFFFF" stroke={Colors.neonYellowBorder} strokeWidth="1.6" />
      {/* Pink mane */}
      <Path d="M24 24 Q16 32 23 42" stroke="#EC73AE" strokeWidth="5" fill="none" strokeLinecap="round" />
      <Path d="M55 24 Q63 32 56 42" stroke="#B895FF" strokeWidth="4" fill="none" strokeLinecap="round" />
      {/* Cute happy eyes */}
      <Path d="M31 30 Q34 26 37 30" stroke="#2A2033" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <Path d="M43 30 Q46 26 49 30" stroke="#2A2033" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      {/* Blush */}
      <Circle cx="29" cy="35" r="3" fill="#F4A8C6" opacity="0.65" />
      <Circle cx="51" cy="35" r="3" fill="#F4A8C6" opacity="0.65" />
      {/* Little smile */}
      <Path d="M37 36 Q40 39 43 36" stroke="#8C4B62" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      {/* Tiny neon yellow heart */}
      <Path
        d="M40 52 C40 49 36 47 34 50 C32 53 36 57 40 60 C44 57 48 53 46 50 C44 47 40 49 40 52 Z"
        fill="#E4D64B"
      />
    </G>
  </Svg>
);
