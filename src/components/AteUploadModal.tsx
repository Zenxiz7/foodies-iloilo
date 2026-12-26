import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { getCategoryMeta } from '../data';
import { useFoodies } from '../context/FoodiesContext';
import { Restaurant } from '../types';
import { ThemeColors, getShadows } from '../theme/colors';
import { HeartButton, SpringButton } from './AnimatedPrimitives';
import { SisterAvatar } from './ThreeSistersArt';

interface AteUploadModalProps {
  visible: boolean;
  onClose: () => void;
  initialRestaurant?: Restaurant | null;
  onSave: (payload: {
    photoUri: string;
    restaurantName: string;
    restaurantId?: string;
    categoryLabel?: string;
    dishOrdered: string;
    caption: string;
    rating: number;
    spicyVerdict: 'gf-safe' | 'mild' | 'too-spicy';
    isFavorite: boolean;
  }) => void;
}

export const AteUploadModal: React.FC<AteUploadModalProps> = ({
  visible,
  onClose,
  initialRestaurant,
  onSave,
}) => {
  const { restaurants, colors, shadows } = useFoodies();
  const styles = useMemo(() => createStyles(colors, shadows), [colors, shadows]);
  const [photoUri, setPhotoUri] = useState<string>('');
  const [restaurantName, setRestaurantName] = useState<string>('');
  const [restaurantId, setRestaurantId] = useState<string | undefined>(undefined);
  const [categoryLabel, setCategoryLabel] = useState<string | undefined>(undefined);
  const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
  const [dishOrdered, setDishOrdered] = useState<string>('');
  const [caption, setCaption] = useState<string>('');
  const [rating, setRating] = useState<number>(5);
  const [spicyVerdict, setSpicyVerdict] = useState<'gf-safe' | 'mild' | 'too-spicy'>('gf-safe');
  const [isFavorite, setIsFavorite] = useState<boolean>(true);

  useEffect(() => {
    if (visible) {
      if (initialRestaurant) {
        setRestaurantName(initialRestaurant.name);
        setRestaurantId(initialRestaurant.id);
        setCategoryLabel(getCategoryMeta(initialRestaurant.categoryId)?.title);
      } else {
        setRestaurantName('');
        setRestaurantId(undefined);
        setCategoryLabel(undefined);
      }
      setPhotoUri('');
      setDishOrdered('');
      setCaption('');
      setRating(5);
      setSpicyVerdict('gf-safe');
      setIsFavorite(true);
      setShowSuggestions(false);
    }
  }, [visible, initialRestaurant]);

  const matchingRestos = restaurantName.trim().length > 0
    ? restaurants.filter((r) =>
        r.name.toLowerCase().includes(restaurantName.trim().toLowerCase())
      ).slice(0, 5)
    : restaurants.slice(0, 5);

  const pickImageFromLibrary = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert(
          'Permission Needed',
          'Please allow Foodies! to access your photos so you can save memories to Ate!.'
        );
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.85,
      });
      if (!result.canceled && result.assets[0]?.uri) {
        setPhotoUri(result.assets[0].uri);
      }
    } catch {
      Alert.alert('Oops!', 'Could not open your photo library right now.');
    }
  };

  const takePhotoWithCamera = async () => {
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        Alert.alert(
          'Camera Permission Needed',
          'Please allow Foodies! to use your camera to snap your Iloilo food date!'
        );
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.85,
      });
      if (!result.canceled && result.assets[0]?.uri) {
        setPhotoUri(result.assets[0].uri);
      }
    } catch {
      Alert.alert('Oops!', 'Camera is unavailable on this device or simulator.');
    }
  };

  const handleSave = () => {
    if (!photoUri) {
      Alert.alert('Add a Photo First!', 'Pick a food photo from your gallery or snap one with the camera.');
      return;
    }
    if (!restaurantName.trim()) {
      Alert.alert('Where did you eat?', 'Enter or choose an Iloilo restaurant name.');
      return;
    }
    onSave({
      photoUri,
      restaurantName: restaurantName.trim(),
      restaurantId,
      categoryLabel,
      dishOrdered: dishOrdered.trim() || 'Iloilo Food Date Special',
      caption: caption.trim() || 'Yummy Iloilo foodie date!',
      rating,
      spicyVerdict,
      isFavorite,
    });
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.sheet}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <SisterAvatar sister="agnes" size={38} />
              <View>
                <Text style={styles.title}>Save to Ate!</Text>
                <Text style={styles.subtitle}>Add your Iloilo food memory</Text>
              </View>
            </View>
            <SpringButton onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={colors.textPrimary} />
            </SpringButton>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.body}
            keyboardShouldPersistTaps="handled"
          >
            {/* Photo Upload Box */}
            {photoUri ? (
              <View style={styles.previewWrap}>
                <Image source={{ uri: photoUri }} style={styles.previewImage} />
                <View style={styles.previewActions}>
                  <SpringButton onPress={pickImageFromLibrary} style={styles.changePhotoBtn}>
                    <Ionicons name="images" size={14} color={colors.textOnYellow} />
                    <Text style={styles.changePhotoText}>Change Photo</Text>
                  </SpringButton>
                </View>
              </View>
            ) : (
              <View style={styles.uploadBox}>
                <Ionicons name="camera-outline" size={34} color={colors.neonYellowSoft} />
                <Text style={styles.uploadHint}>Snap or upload your yummy food date!</Text>
                <View style={styles.uploadBtnRow}>
                  <SpringButton onPress={pickImageFromLibrary} style={styles.primaryPickBtn}>
                    <Ionicons name="images" size={16} color={colors.textOnYellow} />
                    <Text style={styles.primaryPickText}>Gallery</Text>
                  </SpringButton>
                  <SpringButton onPress={takePhotoWithCamera} style={styles.secondaryPickBtn}>
                    <Ionicons name="camera" size={16} color={colors.neonYellowSoft} />
                    <Text style={styles.secondaryPickText}>Camera</Text>
                  </SpringButton>
                </View>
              </View>
            )}

            {/* Restaurant Name */}
            <Text style={styles.label}>Iloilo Spot / Restaurant</Text>
            <TextInput
              value={restaurantName}
              onChangeText={(txt) => {
                setRestaurantName(txt);
                setRestaurantId(undefined);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              placeholder="e.g., Netong's Batchoy, Madge Cafe, Nabe..."
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />
            {showSuggestions && matchingRestos.length > 0 && (
              <View style={styles.suggestionBox}>
                {matchingRestos.map((r) => (
                  <SpringButton
                    key={r.id}
                    onPress={() => {
                      setRestaurantName(r.name);
                      setRestaurantId(r.id);
                      setCategoryLabel(getCategoryMeta(r.categoryId)?.title);
                      setShowSuggestions(false);
                    }}
                    style={styles.suggestionItem}
                  >
                    <Text style={styles.suggestionName}>{r.name}</Text>
                    <Text style={styles.suggestionSub}>{r.district}</Text>
                  </SpringButton>
                ))}
              </View>
            )}

            {/* Dish Ordered */}
            <Text style={styles.label}>What did you two order?</Text>
            <TextInput
              value={dishOrdered}
              onChangeText={setDishOrdered}
              placeholder="e.g., Baked Scallops & Black Sesame Oat Latte"
              placeholderTextColor={colors.textMuted}
              style={styles.input}
            />

            {/* Caption / Memory */}
            <Text style={styles.label}>Cute Note / Review</Text>
            <TextInput
              value={caption}
              onChangeText={setCaption}
              placeholder="How was it? Would you go back together?"
              placeholderTextColor={colors.textMuted}
              style={[styles.input, styles.textArea]}
              multiline
            />

            {/* Rating + Favorite Row */}
            <View style={styles.rowBetween}>
              <View>
                <Text style={styles.label}>Date Rating</Text>
                <View style={styles.starsRow}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <SpringButton
                      key={star}
                      onPress={() => setRating(star)}
                      style={styles.starBtn}
                    >
                      <Ionicons
                        name={star <= rating ? 'star' : 'star-outline'}
                        size={26}
                        color={star <= rating ? colors.neonYellow : colors.textMuted}
                      />
                    </SpringButton>
                  ))}
                </View>
              </View>

              <View style={{ alignItems: 'center' }}>
                <Text style={styles.label}>Favorite?</Text>
                <HeartButton
                  isFavorite={isFavorite}
                  onToggle={() => setIsFavorite((prev) => !prev)}
                  size={22}
                />
              </View>
            </View>

            {/* Spice Level */}
            <Text style={styles.label}>Spicy Level</Text>
            <View style={styles.verdictRow}>
              {[
                { key: 'gf-safe' as const, label: 'None', color: colors.textPrimary },
                { key: 'mild' as const, label: 'Mild', color: colors.mildSpice },
                { key: 'too-spicy' as const, label: 'Spicy', color: colors.spicy },
              ].map((opt) => {
                const active = spicyVerdict === opt.key;
                return (
                  <SpringButton
                    key={opt.key}
                    onPress={() => setSpicyVerdict(opt.key)}
                    style={[
                      styles.verdictChip,
                      active && {
                        borderColor: opt.color,
                        backgroundColor: colors.bgElevated,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.verdictText,
                        { color: active ? opt.color : colors.textSecondary },
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </SpringButton>
                );
              })}
            </View>

            {/* Save Button */}
            <SpringButton onPress={handleSave} style={styles.saveBtn}>
              <Ionicons name="sparkles" size={18} color={colors.textOnYellow} />
              <Text style={styles.saveBtnText}>Save Memory to Ate!</Text>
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
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      borderTopWidth: 1.5,
      borderColor: colors.neonYellowBorder,
      maxHeight: '90%',
      paddingBottom: 24,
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
    headerLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    title: {
      color: colors.textPrimary,
      fontSize: 19,
      fontWeight: '800',
    },
    subtitle: {
      color: colors.textSecondary,
      fontSize: 12,
      marginTop: 1,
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
      gap: 12,
    },
    uploadBox: {
      borderWidth: 1.5,
      borderStyle: 'dashed',
      borderColor: colors.neonYellowBorder,
      backgroundColor: colors.neonYellowDim,
      borderRadius: 20,
      paddingVertical: 24,
      paddingHorizontal: 16,
      alignItems: 'center',
      gap: 10,
    },
    uploadHint: {
      color: colors.textPrimary,
      fontSize: 13.5,
      fontWeight: '600',
      textAlign: 'center',
    },
    uploadBtnRow: {
      flexDirection: 'row',
      gap: 10,
      marginTop: 4,
    },
    primaryPickBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: colors.neonYellow,
      paddingHorizontal: 18,
      paddingVertical: 10,
      borderRadius: 14,
    },
    primaryPickText: {
      color: colors.textOnYellow,
      fontWeight: '800',
      fontSize: 13.5,
    },
    secondaryPickBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: colors.bgCard,
      paddingHorizontal: 18,
      paddingVertical: 10,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.neonYellowBorder,
    },
    secondaryPickText: {
      color: colors.textPrimary,
      fontWeight: '700',
      fontSize: 13.5,
    },
    previewWrap: {
      borderRadius: 20,
      overflow: 'hidden',
      borderWidth: 1.5,
      borderColor: colors.neonYellowBorder,
    },
    previewImage: {
      width: '100%',
      height: 200,
      resizeMode: 'cover',
    },
    previewActions: {
      position: 'absolute',
      bottom: 10,
      right: 10,
    },
    changePhotoBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: colors.neonYellow,
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: 12,
    },
    changePhotoText: {
      color: colors.textOnYellow,
      fontWeight: '800',
      fontSize: 12,
    },
    label: {
      color: colors.textSecondary,
      fontSize: 12.5,
      fontWeight: '700',
      marginTop: 4,
      letterSpacing: 0.3,
    },
    input: {
      backgroundColor: colors.inputBg,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.borderLight,
      color: colors.textPrimary,
      paddingHorizontal: 14,
      paddingVertical: 12,
      fontSize: 14.5,
    },
    textArea: {
      minHeight: 74,
      textAlignVertical: 'top',
    },
    suggestionBox: {
      backgroundColor: colors.bgElevated,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.neonYellowBorder,
      overflow: 'hidden',
    },
    suggestionItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    suggestionName: {
      color: colors.textPrimary,
      fontSize: 13.5,
      fontWeight: '600',
    },
    suggestionSub: {
      color: colors.neonYellowSoft,
      fontSize: 11.5,
    },
    rowBetween: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 2,
    },
    starsRow: {
      flexDirection: 'row',
      gap: 6,
      marginTop: 6,
    },
    starBtn: {
      padding: 2,
    },
    verdictRow: {
      flexDirection: 'row',
      gap: 8,
    },
    verdictChip: {
      flex: 1,
      paddingVertical: 10,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.borderLight,
      backgroundColor: colors.inputBg,
      alignItems: 'center',
    },
    verdictText: {
      fontSize: 12.5,
      fontWeight: '700',
    },
    saveBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      backgroundColor: colors.neonYellow,
      paddingVertical: 15,
      borderRadius: 16,
      marginTop: 10,
      ...shadows.neonSoft,
    },
    saveBtnText: {
      color: colors.textOnYellow,
      fontSize: 15.5,
      fontWeight: '900',
      letterSpacing: 0.3,
    },
  });
