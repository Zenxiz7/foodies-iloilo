import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SpiceLevel } from '../types';
import { Colors } from '../theme/colors';

interface SpiceBadgeProps {
  level: SpiceLevel;
  compact?: boolean;
}

export const SpiceBadge: React.FC<SpiceBadgeProps> = ({
  level,
  compact = false,
}) => {
  if (level === 'none') {
    return (
      <View style={[styles.badge, styles.safeBg, compact && styles.compact]}>
        <Ionicons name="checkmark-circle" size={compact ? 12 : 14} color={Colors.gfSafe} />
        <Text style={[styles.text, { color: Colors.gfSafe }, compact && styles.compactText]}>
          {compact ? 'Not Spicy' : 'Not Spicy • GF-Safe'}
        </Text>
      </View>
    );
  }

  if (level === 'mild') {
    return (
      <View style={[styles.badge, styles.mildBg, compact && styles.compact]}>
        <Ionicons name="alert-circle" size={compact ? 12 : 14} color={Colors.mildSpice} />
        <Text style={[styles.text, { color: Colors.mildSpice }, compact && styles.compactText]}>
          {compact ? 'Mild Spice' : 'Mild Spice (Check GF)'}
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.badge, styles.spicyBg, compact && styles.compact]}>
      <Ionicons name="flame" size={compact ? 12 : 14} color={Colors.spicy} />
      <Text style={[styles.text, { color: Colors.spicy }, compact && styles.compactText]}>
        {compact ? 'Spicy!' : 'Spicy! • Skip for GF'}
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
  safeBg: {
    backgroundColor: Colors.gfSafeBg,
    borderColor: Colors.gfSafeBorder,
  },
  mildBg: {
    backgroundColor: Colors.mildSpiceBg,
    borderColor: Colors.mildSpiceBorder,
  },
  spicyBg: {
    backgroundColor: Colors.spicyBg,
    borderColor: Colors.spicyBorder,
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
