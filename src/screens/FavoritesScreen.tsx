import React, { useMemo, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getCategoryMeta } from '../data';
import { Restaurant } from '../types';
import { ThemeColors, getShadows } from '../theme/colors';
import { useFoodies } from '../context/FoodiesContext';
import {
  HeartButton,
  SpringButton,
  StaggerItem,
  TransitionScreen,
} from '../components/AnimatedPrimitives';
import { CardBorderMinions, FluffyEmptyArt, MinionBadge } from '../components/ThreeSistersArt';

interface FavoritesScreenProps {
  onOpenRestaurant: (resto: Restaurant) => void;
}

export const FavoritesScreen: React.FC<FavoritesScreenProps> = ({
  onOpenRestaurant,
}) => {
  const {
    restaurants,
    favoriteRestaurantIds,
    toggleFavoriteRestaurant,
    ateMemories,
    toggleFavoriteMemory,
    colors,
    shadows,
  } = useFoodies();

  const styles = useMemo(() => createStyles(colors, shadows), [colors, shadows]);
  const [section, setSection] = useState<'spots' | 'photos'>('spots');

  const favRestaurants = restaurants.filter((r) =>
    favoriteRestaurantIds.includes(r.id)
  );
  const favMemories = ateMemories.filter((m) => m.isFavorite);

  return (
    <TransitionScreen transitionKey="tab-favorites" direction="up">
      <ScrollView
        showsVerticalScrollIndicator={false}
        style={styles.scroll}
        contentContainerStyle={styles.content}
      >
        {/* Header */}
        <View style={styles.header}>
          <MinionBadge size={44} variant="stuart" />
          <View>
            <Text style={styles.title}>Favorites</Text>
            <Text style={styles.subtitle}>
              Our go-to Iloilo spots & sweetest memories
            </Text>
          </View>
        </View>

        {/* Toggle Spots vs Ate! Photos */}
        <View style={styles.segment}>
          <SpringButton
            onPress={() => setSection('spots')}
            style={[styles.segBtn, section === 'spots' && styles.segBtnActive]}
          >
            <Text
              style={[
                styles.segText,
                section === 'spots' && styles.segTextActive,
              ]}
            >
              Iloilo Spots ({favRestaurants.length})
            </Text>
          </SpringButton>
          <SpringButton
            onPress={() => setSection('photos')}
            style={[styles.segBtn, section === 'photos' && styles.segBtnActive]}
          >
            <Text
              style={[
                styles.segText,
                section === 'photos' && styles.segTextActive,
              ]}
            >
              Ate! Photos ({favMemories.length})
            </Text>
          </SpringButton>
        </View>

        {section === 'spots' ? (
          favRestaurants.length === 0 ? (
            <View style={styles.emptyCard}>
              <CardBorderMinions pairIndex={1} sizeScale={0.95} />
              <FluffyEmptyArt />
              <Text style={styles.emptyTitle}>No Favorite Spots Yet</Text>
              <Text style={styles.emptyDesc}>
                Tap the heart icon on any Iloilo cafe, resto, karinderya, samgyup, or ramen spot to keep it here!
              </Text>
            </View>
          ) : (
            <View style={styles.list}>
              {favRestaurants.map((resto, idx) => {
                const cat = getCategoryMeta(resto.categoryId);
                return (
                  <StaggerItem key={resto.id} index={idx}>
                    <SpringButton
                      onPress={() => onOpenRestaurant(resto)}
                      style={styles.spotCard}
                    >
                      <CardBorderMinions pairIndex={idx} sizeScale={0.82} />
                      <View style={{ flex: 1, paddingRight: 10 }}>
                        <Text style={styles.spotMeta}>
                          {cat?.title} • {resto.district}
                        </Text>
                        <Text style={styles.spotName}>{resto.name}</Text>
                        <Text style={styles.spotTagline} numberOfLines={2}>
                          {resto.tagline}
                        </Text>
                      </View>
                      <HeartButton
                        isFavorite
                        onToggle={() => toggleFavoriteRestaurant(resto.id)}
                        size={19}
                      />
                    </SpringButton>
                  </StaggerItem>
                );
              })}
            </View>
          )
        ) : favMemories.length === 0 ? (
          <View style={styles.emptyCard}>
            <CardBorderMinions pairIndex={3} sizeScale={0.95} />
            <FluffyEmptyArt />
            <Text style={styles.emptyTitle}>No Favorite Ate! Photos Yet</Text>
            <Text style={styles.emptyDesc}>
              Upload food photos in the Ate! tab and heart your best Iloilo date moments.
            </Text>
          </View>
        ) : (
          <View style={styles.photoGrid}>
            {favMemories.map((mem, idx) => (
              <StaggerItem key={mem.id} index={idx} style={styles.photoCard}>
                <Image source={{ uri: mem.photoUri }} style={styles.photoImg} />
                <View style={styles.photoHeartPos}>
                  <HeartButton
                    isFavorite
                    onToggle={() => toggleFavoriteMemory(mem.id)}
                    size={17}
                  />
                </View>
                <View style={styles.photoInfo}>
                  <Text style={styles.photoResto} numberOfLines={1}>
                    {mem.restaurantName}
                  </Text>
                  <Text style={styles.photoDish} numberOfLines={1}>
                    {mem.dishOrdered}
                  </Text>
                  <View style={styles.ratingRow}>
                    <Ionicons name="star" size={12} color={colors.neonYellow} />
                    <Text style={styles.ratingText}>{mem.rating}.0</Text>
                  </View>
                </View>
              </StaggerItem>
            ))}
          </View>
        )}
      </ScrollView>
    </TransitionScreen>
  );
};

const createStyles = (colors: ThemeColors, shadows: ReturnType<typeof getShadows>) =>
  StyleSheet.create({
    scroll: {
      flex: 1,
      backgroundColor: colors.bg,
    },
    content: {
      width: '100%',
      maxWidth: 720,
      alignSelf: 'center',
      paddingHorizontal: 18,
      paddingTop: 12,
      paddingBottom: 115,
      gap: 16,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    title: {
      color: colors.textPrimary,
      fontSize: 27,
      fontWeight: '900',
    },
    subtitle: {
      color: colors.textSecondary,
      fontSize: 12.5,
    },
    segment: {
      flexDirection: 'row',
      backgroundColor: colors.bgElevated,
      borderRadius: 16,
      padding: 4,
      borderWidth: 1,
      borderColor: colors.borderLight,
      gap: 6,
    },
    segBtn: {
      flex: 1,
      paddingVertical: 10,
      borderRadius: 12,
      alignItems: 'center',
    },
    segBtnActive: {
      backgroundColor: colors.neonYellow,
    },
    segText: {
      color: colors.textSecondary,
      fontSize: 13,
      fontWeight: '700',
    },
    segTextActive: {
      color: colors.textOnYellow,
      fontWeight: '900',
    },
    emptyCard: {
      backgroundColor: colors.bgCard,
      borderRadius: 22,
      padding: 28,
      alignItems: 'center',
      borderWidth: 1.4,
      borderColor: colors.neonYellowBorder,
      gap: 10,
      marginTop: 22,
      overflow: 'visible',
      ...shadows.card,
    },
    emptyTitle: {
      color: colors.textPrimary,
      fontSize: 18,
      fontWeight: '800',
    },
    emptyDesc: {
      color: colors.textSecondary,
      fontSize: 13,
      textAlign: 'center',
      lineHeight: 19,
    },
    list: {
      gap: 24,
      marginTop: 12,
    },
    spotCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.bgCard,
      padding: 16,
      paddingTop: 20,
      borderRadius: 20,
      borderWidth: 1.4,
      borderColor: colors.neonYellowBorder,
      overflow: 'visible',
      ...shadows.card,
    },
    spotMeta: {
      color: colors.neonYellowSoft,
      fontSize: 11.5,
      fontWeight: '800',
    },
    spotName: {
      color: colors.textPrimary,
      fontSize: 17,
      fontWeight: '800',
      marginTop: 2,
    },
    spotTagline: {
      color: colors.textSecondary,
      fontSize: 12.5,
      marginTop: 4,
    },
    photoGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      rowGap: 12,
    },
    photoCard: {
      width: '48.2%',
      backgroundColor: colors.bgCard,
      borderRadius: 18,
      overflow: 'hidden',
      borderWidth: 1.2,
      borderColor: colors.neonYellowBorder,
    },
    photoImg: {
      width: '100%',
      height: 135,
      resizeMode: 'cover',
    },
    photoHeartPos: {
      position: 'absolute',
      top: 8,
      right: 8,
    },
    photoInfo: {
      padding: 10,
      gap: 2,
    },
    photoResto: {
      color: colors.textPrimary,
      fontSize: 13.5,
      fontWeight: '800',
    },
    photoDish: {
      color: colors.textPrimary,
      fontSize: 12,
    },
    ratingRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      marginTop: 3,
    },
    ratingText: {
      color: colors.textSecondary,
      fontSize: 11.5,
      fontWeight: '700',
    },
  });
