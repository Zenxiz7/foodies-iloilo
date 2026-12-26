import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MenuItem, SpiceLevel } from '../types';
import { useFoodies } from '../context/FoodiesContext';

const SHRIMP_REGEX =
  /\b(shrimp|shrimps|prawn|prawns|ebi|hipon|pasayan|hakaw|hacao|har gow|camaron|gambas|bagoong|alamang|binagoongan|palabok|tom yum|ukoy|okoy)\b/i;

export const itemHasShrimp = (
  item: Pick<MenuItem, 'name' | 'description' | 'hasShrimp'>
): boolean => {
  if (item.hasShrimp !== undefined) return item.hasShrimp;
  return SHRIMP_REGEX.test(`${item.name} ${item.description}`);
};

interface SpiceBadgeProps {
  level: SpiceLevel;
  compact?: boolean;
}

export const SpiceBadge: React.FC<SpiceBadgeProps> = ({
  level,
  compact = false,
}) => {
  const { colors } = useFoodies();

  if (level === 'none') {
    return null;
  }

  if (level === 'mild') {
    return (
      <View
        style={[
          styles.badge,
          { backgroundColor: colors.mildSpiceBg, borderColor: colors.mildSpiceBorder },
          compact && styles.compact,
        ]}
      >
        <Ionicons name="alert-circle" size={compact ? 12 : 14} color={colors.mildSpice} />
        <Text style={[styles.text, { color: colors.mildSpice }, compact && styles.compactText]}>
          {compact ? 'Mild' : 'Mildly Spicy'}
        </Text>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: colors.spicyBg, borderColor: colors.spicyBorder },
        compact && styles.compact,
      ]}
    >
      <Ionicons name="flame" size={compact ? 12 : 14} color={colors.spicy} />
      <Text style={[styles.text, { color: colors.spicy }, compact && styles.compactText]}>
        Spicy
      </Text>
    </View>
  );
};

interface ShrimpBadgeProps {
  show: boolean;
  compact?: boolean;
}

export const ShrimpBadge: React.FC<ShrimpBadgeProps> = ({
  show,
  compact = false,
}) => {
  const { colors } = useFoodies();
  if (!show) return null;
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: colors.shrimpBg, borderColor: colors.shrimpBorder },
        compact && styles.compact,
      ]}
    >
      <Text style={[styles.shrimpEmoji, compact && styles.shrimpEmojiCompact]}>🦐</Text>
      <Text style={[styles.text, { color: colors.shrimp }, compact && styles.compactText]}>
        {compact ? 'Has Shrimp' : 'Contains Shrimp'}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  compact: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    gap: 4,
  },
  shrimpEmoji: {
    fontSize: 12,
    lineHeight: 14,
  },
  shrimpEmojiCompact: {
    fontSize: 10.5,
    lineHeight: 13,
  },
  text: {
    fontSize: 11.5,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  compactText: {
    fontSize: 10.5,
  },
});
