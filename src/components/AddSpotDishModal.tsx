import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CategoryId, MenuItem, Restaurant, SpiceLevel } from '../types';
import { ThemeColors, getShadows } from '../theme/colors';
import { useFoodies } from '../context/FoodiesContext';
import { SpringButton } from './AnimatedPrimitives';

interface AddSpotModalProps {
  visible: boolean;
  categoryId: CategoryId;
  categoryTitle: string;
  onClose: () => void;
  onSave: (resto: Restaurant) => void;
}

export const AddSpotModal: React.FC<AddSpotModalProps> = ({
  visible,
  categoryId,
  categoryTitle,
  onClose,
  onSave,
}) => {
  const { colors, shadows } = useFoodies();
  const styles = useMemo(() => createStyles(colors, shadows), [colors, shadows]);
  const [name, setName] = useState('');
  const [district, setDistrict] = useState('Mandurriao');
  const [address, setAddress] = useState('');
  const [hours, setHours] = useState('9:00 AM – 9:00 PM');
  const [priceTier, setPriceTier] = useState<'₱' | '₱₱' | '₱₱₱'>('₱₱');
  const [tagline, setTagline] = useState('');
  const [firstDish, setFirstDish] = useState('');
  const [firstPrice, setFirstPrice] = useState('');
  const [firstSpice, setFirstSpice] = useState<SpiceLevel>('none');

  useEffect(() => {
    if (visible) {
      setName('');
      setDistrict('Mandurriao');
      setAddress('');
      setHours('9:00 AM – 9:00 PM');
      setPriceTier('₱₱');
      setTagline('');
      setFirstDish('');
      setFirstPrice('');
      setFirstSpice('none');
    }
  }, [visible]);

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert('Missing Name', 'Enter the Iloilo restaurant name.');
      return;
    }
    const id = `custom-resto-${Date.now()}`;
    const parsedPrice = Math.max(0, parseInt(firstPrice.replace(/[^0-9]/g, ''), 10) || 150);
    const firstMenu: MenuItem[] = firstDish.trim()
      ? [
          {
            id: `custom-dish-${Date.now()}`,
            name: firstDish.trim(),
            price: parsedPrice,
            description: 'House signature dish saved in your Iloilo database.',
            isBestSeller: true,
            spiceLevel: firstSpice,
          },
        ]
      : [];

    onSave({
      id,
      name: name.trim(),
      categoryId,
      district: district.trim() || 'Iloilo City',
      address: address.trim() || `${district.trim() || 'Iloilo City'}, Iloilo`,
      hours: hours.trim() || '9:00 AM – 9:00 PM',
      priceTier,
      tagline: tagline.trim() || `Saved Iloilo ${categoryTitle} spot`,
      gfTip: 'Check each dish spice tag below or add more menu items anytime!',
      menu: firstMenu,
    });
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Add Iloilo Spot</Text>
              <Text style={styles.subtitle}>Saved to your local SQLite DB ({categoryTitle})</Text>
            </View>
            <SpringButton onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={colors.textPrimary} />
            </SpringButton>
          </View>

          <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
            <Text style={styles.label}>Restaurant Name *</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g., Biscocho Haus, Maridel's, Hidden Karinderya..."
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />

            <Text style={styles.label}>Iloilo District</Text>
            <TextInput
              value={district}
              onChangeText={setDistrict}
              placeholder="Jaro, La Paz, Molo, Atria, Festive Walk, City Proper..."
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />

            <Text style={styles.label}>Address</Text>
            <TextInput
              value={address}
              onChangeText={setAddress}
              placeholder="Street / Mall / Landmark in Iloilo"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />

            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Hours</Text>
                <TextInput
                  value={hours}
                  onChangeText={setHours}
                  placeholder="9:00 AM – 9:00 PM"
                  placeholderTextColor={colors.textMuted}
                  style={styles.input}
                />
              </View>
              <View>
                <Text style={styles.label}>Budget</Text>
                <View style={styles.tierRow}>
                  {(['₱', '₱₱', '₱₱₱'] as const).map((tier) => (
                    <SpringButton
                      key={tier}
                      onPress={() => setPriceTier(tier)}
                      style={[styles.tierBtn, priceTier === tier && styles.tierBtnActive]}
                    >
                      <Text
                        style={[
                          styles.tierText,
                          priceTier === tier && { color: colors.textOnYellow },
                        ]}
                      >
                        {tier}
                      </Text>
                    </SpringButton>
                  ))}
                </View>
              </View>
            </View>

            <Text style={styles.label}>Short Vibe / Description</Text>
            <TextInput
              value={tagline}
              onChangeText={setTagline}
              placeholder="What makes this Iloilo spot great?"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />

            <Text style={styles.label}>Best Seller Dish (Optional)</Text>
            <View style={styles.row}>
              <TextInput
                value={firstDish}
                onChangeText={setFirstDish}
                placeholder="Dish name"
                placeholderTextColor={colors.textMuted}
                style={[styles.input, { flex: 1 }]}
              />
              <TextInput
                value={firstPrice}
                onChangeText={setFirstPrice}
                placeholder="₱ Price"
                keyboardType="numeric"
                placeholderTextColor={colors.textMuted}
                style={[styles.input, { width: 92 }]}
              />
            </View>

            <Text style={styles.label}>Best Seller Spice Level</Text>
            <View style={styles.spiceRow}>
              {[
                { key: 'none' as SpiceLevel, label: 'None', color: colors.textPrimary },
                { key: 'mild' as SpiceLevel, label: 'Mild', color: colors.mildSpice },
                { key: 'spicy' as SpiceLevel, label: 'Spicy', color: colors.spicy },
              ].map((opt) => (
                <SpringButton
                  key={opt.key}
                  onPress={() => setFirstSpice(opt.key)}
                  style={[
                    styles.spiceChip,
                    firstSpice === opt.key && { borderColor: opt.color, backgroundColor: colors.bgElevated },
                  ]}
                >
                  <Text style={[styles.spiceChipText, { color: firstSpice === opt.key ? opt.color : colors.textSecondary }]}>
                    {opt.label}
                  </Text>
                </SpringButton>
              ))}
            </View>

            <SpringButton onPress={handleSave} style={styles.saveBtn}>
              <Ionicons name="checkmark-circle" size={18} color={colors.textOnYellow} />
              <Text style={styles.saveBtnText}>Save Spot to Database</Text>
            </SpringButton>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

interface AddDishModalProps {
  visible: boolean;
  restaurantName: string;
  onClose: () => void;
  onSave: (item: MenuItem) => void;
}

export const AddDishModal: React.FC<AddDishModalProps> = ({
  visible,
  restaurantName,
  onClose,
  onSave,
}) => {
  const { colors, shadows } = useFoodies();
  const styles = useMemo(() => createStyles(colors, shadows), [colors, shadows]);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [spiceLevel, setSpiceLevel] = useState<SpiceLevel>('none');
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [containsShrimp, setContainsShrimp] = useState(false);

  useEffect(() => {
    if (visible) {
      setName('');
      setPrice('');
      setDescription('');
      setSpiceLevel('none');
      setIsBestSeller(false);
      setContainsShrimp(false);
    }
  }, [visible]);

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert('Missing Dish Name', 'Enter the food or drink name.');
      return;
    }
    const parsedPrice = Math.max(0, parseInt(price.replace(/[^0-9]/g, ''), 10) || 0);
    onSave({
      id: `custom-dish-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: name.trim(),
      price: parsedPrice,
      description: description.trim() || `Added to ${restaurantName}'s menu.`,
      isBestSeller,
      spiceLevel,
      hasShrimp: containsShrimp ? true : undefined,
    });
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={styles.title}>Add Menu Item</Text>
              <Text style={styles.subtitle} numberOfLines={1}>
                {restaurantName} • SQLite DB
              </Text>
            </View>
            <SpringButton onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={colors.textPrimary} />
            </SpringButton>
          </View>

          <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
            <Text style={styles.label}>Dish / Drink Name *</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g., Iced Matcha, Garlic Scallops..."
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />

            <Text style={styles.label}>Price (₱ PHP)</Text>
            <TextInput
              value={price}
              onChangeText={setPrice}
              placeholder="e.g., 185 (leave 0 if included in unli)"
              keyboardType="numeric"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />

            <Text style={styles.label}>Description</Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Flavor notes or what's inside..."
              placeholderTextColor={colors.textMuted}
              style={[styles.input, { minHeight: 68, textAlignVertical: 'top' }]}
              multiline
            />

            <Text style={styles.label}>Spice Level</Text>
            <View style={styles.spiceRow}>
              {[
                { key: 'none' as SpiceLevel, label: 'None', color: colors.textPrimary },
                { key: 'mild' as SpiceLevel, label: 'Mildly Spicy', color: colors.mildSpice },
                { key: 'spicy' as SpiceLevel, label: 'Spicy', color: colors.spicy },
              ].map((opt) => (
                <SpringButton
                  key={opt.key}
                  onPress={() => setSpiceLevel(opt.key)}
                  style={[
                    styles.spiceChip,
                    spiceLevel === opt.key && { borderColor: opt.color, backgroundColor: colors.bgElevated },
                  ]}
                >
                  <Text style={[styles.spiceChipText, { color: spiceLevel === opt.key ? opt.color : colors.textSecondary }]}>
                    {opt.label}
                  </Text>
                </SpringButton>
              ))}
            </View>

            <SpringButton
              onPress={() => setIsBestSeller((p) => !p)}
              style={[styles.bestToggle, isBestSeller && styles.bestToggleActive]}
            >
              <Ionicons
                name={isBestSeller ? 'star' : 'star-outline'}
                size={16}
                color={isBestSeller ? colors.neonYellowSoft : colors.textSecondary}
              />
              <Text style={[styles.bestToggleText, isBestSeller && { color: colors.neonYellowSoft }]}>
                Mark as Best Seller
              </Text>
            </SpringButton>

            <SpringButton
              onPress={() => setContainsShrimp((p) => !p)}
              style={[
                styles.bestToggle,
                containsShrimp && {
                  backgroundColor: colors.shrimpBg,
                  borderColor: colors.shrimpBorder,
                },
              ]}
            >
              <Text style={{ fontSize: 14 }}>🦐</Text>
              <Text
                style={[
                  styles.bestToggleText,
                  containsShrimp && { color: colors.shrimp },
                ]}
              >
                Contains Shrimp
              </Text>
            </SpringButton>

            <SpringButton onPress={handleSave} style={styles.saveBtn}>
              <Ionicons name="add-circle" size={18} color={colors.textOnYellow} />
              <Text style={styles.saveBtnText}>Add Dish to Menu</Text>
            </SpringButton>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const createStyles = (colors: ThemeColors, shadows: ReturnType<typeof getShadows>) =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: colors.modalBackdrop,
      justifyContent: 'flex-end',
    },
    sheet: {
      backgroundColor: colors.bgModal,
      borderTopLeftRadius: 26,
      borderTopRightRadius: 26,
      borderTopWidth: 1.4,
      borderColor: colors.neonYellowBorder,
      maxHeight: '88%',
      paddingBottom: 22,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingTop: 18,
      paddingBottom: 14,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    title: {
      color: colors.textPrimary,
      fontSize: 19,
      fontWeight: '800',
    },
    subtitle: {
      color: colors.textSecondary,
      fontSize: 12,
      marginTop: 2,
    },
    closeBtn: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.bgElevated,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: colors.border,
    },
    body: {
      padding: 20,
      gap: 11,
    },
    label: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: '700',
      marginTop: 2,
    },
    input: {
      backgroundColor: colors.inputBg,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.borderLight,
      color: colors.textPrimary,
      paddingHorizontal: 13,
      paddingVertical: 11,
      fontSize: 14,
    },
    row: {
      flexDirection: 'row',
      gap: 10,
      alignItems: 'flex-end',
    },
    tierRow: {
      flexDirection: 'row',
      gap: 5,
    },
    tierBtn: {
      backgroundColor: colors.inputBg,
      borderWidth: 1,
      borderColor: colors.borderLight,
      borderRadius: 11,
      paddingHorizontal: 10,
      paddingVertical: 11,
    },
    tierBtnActive: {
      backgroundColor: colors.neonYellow,
      borderColor: colors.neonYellow,
    },
    tierText: {
      color: colors.textSecondary,
      fontSize: 12.5,
      fontWeight: '800',
    },
    spiceRow: {
      flexDirection: 'row',
      gap: 8,
    },
    spiceChip: {
      flex: 1,
      paddingVertical: 10,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.borderLight,
      backgroundColor: colors.inputBg,
      alignItems: 'center',
    },
    spiceChipText: {
      fontSize: 12,
      fontWeight: '700',
    },
    bestToggle: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      backgroundColor: colors.inputBg,
      borderWidth: 1,
      borderColor: colors.borderLight,
      paddingHorizontal: 14,
      paddingVertical: 11,
      borderRadius: 14,
      marginTop: 4,
    },
    bestToggleActive: {
      backgroundColor: colors.neonYellowDim,
      borderColor: colors.neonYellowBorder,
    },
    bestToggleText: {
      color: colors.textSecondary,
      fontSize: 13,
      fontWeight: '700',
    },
    saveBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      backgroundColor: colors.neonYellow,
      paddingVertical: 14,
      borderRadius: 15,
      marginTop: 8,
      ...shadows.neonSoft,
    },
    saveBtnText: {
      color: colors.textOnYellow,
      fontSize: 15,
      fontWeight: '900',
    },
  });
