import React, { useMemo, useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { CATEGORIES, getCategoryMeta } from '../data';
import { AddDishModal, AddSpotModal } from '../components/AddSpotDishModal';
import { AgnesRandomRollModal } from '../components/AgnesRandomRollModal';
import { SettingsModal } from '../components/SettingsModal';
import { CategoryId, MenuItem, Restaurant } from '../types';
import { ThemeColors, getShadows } from '../theme/colors';
import { useFoodies } from '../context/FoodiesContext';
import {
  HeartButton,
  SpringButton,
  StaggerItem,
  TransitionScreen,
  useMinionPull,
} from '../components/AnimatedPrimitives';
import {
  CardBorderMinions,
  MinionBadge,
  SisterAvatar,
  ThreeSistersBanner,
} from '../components/ThreeSistersArt';
import { itemHasShrimp, ShrimpBadge, SpiceBadge } from '../components/SpiceBadge';

interface ExploreScreenProps {
  selectedCategory: CategoryId | null;
  selectedRestaurant: Restaurant | null;
  onSelectCategory: (cat: CategoryId | null) => void;
  onSelectRestaurant: (resto: Restaurant | null) => void;
  onOpenAteUpload: (resto?: Restaurant) => void;
}

type MenuFilter = 'all' | 'gf-safe' | 'no-shrimp' | 'best-sellers';

const formatPrice = (price: number) =>
  price === 0 ? 'Included in Unli' : `₱${price.toLocaleString()}`;

export const ExploreScreen: React.FC<ExploreScreenProps> = ({
  selectedCategory,
  selectedRestaurant,
  onSelectCategory,
  onSelectRestaurant,
  onOpenAteUpload,
}) => {
  const {
    restaurants,
    isRestaurantFavorite,
    toggleFavoriteRestaurant,
    gfSafeOnly,
    toggleGfSafeOnly,
    darkMode,
    toggleDarkMode,
    greetingSound,
    colors,
    shadows,
    customDishPhotos,
    setDishPhoto,
    addCustomRestaurant,
    addCustomDish,
  } = useFoodies();

  const { playGreeting } = useMinionPull();
  const styles = useMemo(() => createStyles(colors, shadows), [colors, shadows]);

  const [homeQuery, setHomeQuery] = useState('');
  const [catQuery, setCatQuery] = useState('');
  const [menuFilter, setMenuFilter] = useState<MenuFilter>('all');
  const [addSpotOpen, setAddSpotOpen] = useState(false);
  const [addDishOpen, setAddDishOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [rollModalState, setRollModalState] = useState<{
    open: boolean;
    pool: Restaurant[];
    scopeLabel: string;
  }>({ open: false, pool: [], scopeLabel: 'All Iloilo' });

  const activeRestaurant = useMemo(() => {
    if (!selectedRestaurant) return null;
    return restaurants.find((r) => r.id === selectedRestaurant.id) ?? selectedRestaurant;
  }, [restaurants, selectedRestaurant]);

  const openRealPhotosSearch = (restoName: string, dishName?: string) => {
    const query = dishName
      ? `${restoName} Iloilo ${dishName}`
      : `${restoName} Iloilo menu food`;
    const url = `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(query)}`;
    Linking.openURL(url).catch(() => {
      Alert.alert('Could not open browser', 'Please check your internet connection.');
    });
  };

  const handleAttachDishPhoto = async (dishId: string) => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Permission Needed', 'Allow photo access to attach your own dish photo.');
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.85,
      });
      if (!res.canceled && res.assets[0]?.uri) {
        setDishPhoto(dishId, res.assets[0].uri);
      }
    } catch {
      Alert.alert('Oops!', 'Could not open your photo library right now.');
    }
  };

  const openRestaurant = (resto: Restaurant) => {
    setMenuFilter(gfSafeOnly ? 'gf-safe' : 'all');
    onSelectRestaurant(resto);
  };

  const handleSurpriseDate = () => {
    if (restaurants.length === 0) return;
    setRollModalState({
      open: true,
      pool: restaurants,
      scopeLabel: 'All Iloilo',
    });
  };

  const handleCategoryRandomRoll = (pool: Restaurant[], categoryTitle: string) => {
    if (pool.length === 0) return;
    setRollModalState({
      open: true,
      pool,
      scopeLabel: categoryTitle,
    });
  };

  const globalSearchResults = useMemo(() => {
    const q = homeQuery.trim().toLowerCase();
    if (!q) return [];
    return restaurants.filter((r) => {
      const inName = r.name.toLowerCase().includes(q);
      const inDistrict = r.district.toLowerCase().includes(q);
      const inMenu = r.menu.some((m) => m.name.toLowerCase().includes(q));
      return inName || inDistrict || inMenu;
    });
  }, [homeQuery, restaurants]);

  // =========================================================================
  // 3. RESTAURANT DETAIL VIEW
  // =========================================================================
  if (activeRestaurant) {
    const catMeta = getCategoryMeta(activeRestaurant.categoryId);
    const bestSellers = activeRestaurant.menu.filter((m) => m.isBestSeller);

    const filteredMenu = activeRestaurant.menu.filter((item) => {
      if (menuFilter === 'gf-safe') return item.spiceLevel === 'none';
      if (menuFilter === 'no-shrimp') return !itemHasShrimp(item);
      if (menuFilter === 'best-sellers') return Boolean(item.isBestSeller);
      return true;
    });

    const gfSafeCount = activeRestaurant.menu.filter(
      (m) => m.spiceLevel === 'none'
    ).length;
    const spicyCount = activeRestaurant.menu.length - gfSafeCount;
    const shrimpCount = activeRestaurant.menu.filter((m) => itemHasShrimp(m)).length;
    const noShrimpCount = activeRestaurant.menu.length - shrimpCount;

    const renderMenuCard = (item: MenuItem, idx: number) => {
      const userPhoto = customDishPhotos[item.id];
      const hasShrimpFlag = itemHasShrimp(item);
      return (
        <StaggerItem key={item.id} index={idx}>
          <View
            style={[
              styles.menuCard,
              item.isBestSeller && styles.menuCardBestSeller,
              item.spiceLevel === 'spicy' && styles.menuCardSpicyTint,
            ]}
          >
            <View style={styles.menuCardRow}>
              {userPhoto ? (
                <SpringButton onPress={() => handleAttachDishPhoto(item.id)}>
                  <Image
                    source={{ uri: userPhoto }}
                    style={styles.menuPhoto}
                    resizeMode="cover"
                  />
                </SpringButton>
              ) : null}

              <View style={{ flex: 1, gap: 7 }}>
                <View style={styles.menuTopRow}>
                  <View style={{ flex: 1, paddingRight: 8 }}>
                    <Text style={styles.menuName}>{item.name}</Text>
                    {item.isBestSeller && (
                      <View style={styles.bestSellerMiniTag}>
                        <Ionicons name="star" size={10} color={colors.textOnYellow} />
                        <Text style={styles.bestSellerMiniTagText}>BEST SELLER</Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.pricePill}>
                    <Text style={styles.priceText}>{formatPrice(item.price)}</Text>
                  </View>
                </View>

                <Text style={styles.menuDesc}>{item.description}</Text>

                {(item.spiceLevel !== 'none' || hasShrimpFlag || item.spiceNote) ? (
                  <View style={styles.menuFooter}>
                    <SpiceBadge level={item.spiceLevel} compact />
                    <ShrimpBadge show={hasShrimpFlag} compact />
                    {item.spiceNote ? (
                      <Text style={styles.spiceNoteText}>{item.spiceNote}</Text>
                    ) : null}
                  </View>
                ) : null}

                <View style={styles.dishActionRow}>
                  <SpringButton
                    onPress={() => openRealPhotosSearch(activeRestaurant.name, item.name)}
                    style={styles.dishMiniBtn}
                  >
                    <Ionicons name="search" size={12} color={colors.neonYellowSoft} />
                    <Text style={styles.dishMiniBtnText}>See Real Photo</Text>
                  </SpringButton>
                  <SpringButton
                    onPress={() => handleAttachDishPhoto(item.id)}
                    style={styles.dishMiniBtn}
                  >
                    <Ionicons name="camera-outline" size={12} color={colors.textSecondary} />
                    <Text style={styles.dishMiniBtnMuted}>
                      {userPhoto ? 'Change Photo' : 'Add Photo'}
                    </Text>
                  </SpringButton>
                </View>
              </View>
            </View>
          </View>
        </StaggerItem>
      );
    };

    return (
      <TransitionScreen
        transitionKey={`resto-${activeRestaurant.id}`}
        direction="right"
      >
        <View style={styles.pageBg}>
          <View style={styles.detailTopBar}>
            <SpringButton
              onPress={() => {
                setMenuFilter('all');
                onSelectRestaurant(null);
              }}
              pullSide="left"
              style={styles.backBtn}
            >
              <Ionicons name="chevron-back" size={20} color={colors.textPrimary} />
              <Text style={styles.backBtnText}>Back</Text>
            </SpringButton>

            <View style={styles.detailTopActions}>
              <SpringButton
                onPress={() => onOpenAteUpload(activeRestaurant)}
                style={styles.logAteBtn}
              >
                <Ionicons name="camera" size={15} color={colors.textOnYellow} />
                <Text style={styles.logAteBtnText}>Log to Ate!</Text>
              </SpringButton>
              <HeartButton
                isFavorite={isRestaurantFavorite(activeRestaurant.id)}
                onToggle={() => toggleFavoriteRestaurant(activeRestaurant.id)}
                size={20}
              />
            </View>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.detailContent}
          >
            {/* Minimalist Yellow Hero Card with Peeking Minions */}
            <View style={styles.restoHeroOuter}>
              <CardBorderMinions pairIndex={2} sizeScale={0.92} />
              <LinearGradient
                colors={[colors.bannerGradStart, colors.bannerGradEnd]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.restoHeroCard}
              >
                <View style={styles.restoHeroTop}>
                  <View style={styles.districtTag}>
                    <Ionicons name="location" size={12} color={colors.neonYellowSoft} />
                    <Text style={styles.districtTagText}>
                      {activeRestaurant.district} • Iloilo
                    </Text>
                  </View>
                  <Text style={styles.priceTierBadge}>{activeRestaurant.priceTier}</Text>
                </View>

                <Text style={styles.restoHeroTitle}>{activeRestaurant.name}</Text>
                <Text style={styles.restoHeroTagline}>{activeRestaurant.tagline}</Text>

                <View style={styles.metaList}>
                  <View style={styles.metaRow}>
                    <Ionicons name="map-outline" size={14} color={colors.textMuted} />
                    <Text style={styles.metaText}>{activeRestaurant.address}</Text>
                  </View>
                  <View style={styles.metaRow}>
                    <Ionicons name="time-outline" size={14} color={colors.textMuted} />
                    <Text style={styles.metaText}>{activeRestaurant.hours}</Text>
                  </View>
                </View>

                <View style={styles.gfTipBox}>
                  <SisterAvatar sister={catMeta?.sister ?? 'agnes'} size={38} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.gfTipHeading}>
                      {spicyCount > 0 && shrimpCount > 0
                        ? `Alerts • ${spicyCount} Spicy • 🦐 ${shrimpCount} Shrimp`
                        : spicyCount > 0
                        ? `Spice Alert • ${spicyCount} Spicy / Mild Item${spicyCount > 1 ? 's' : ''}`
                        : shrimpCount > 0
                        ? `Shrimp Alert • 🦐 ${shrimpCount} Shrimp Item${shrimpCount > 1 ? 's' : ''}`
                        : 'Food Guide'}
                    </Text>
                    <Text style={styles.gfTipText}>{activeRestaurant.gfTip}</Text>
                  </View>
                </View>
              </LinearGradient>
            </View>

            {/* Best Sellers */}
            {bestSellers.length > 0 && (
              <View style={styles.sectionBlock}>
                <View style={styles.sectionHeaderRow}>
                  <Ionicons name="sparkles" size={17} color={colors.neonYellowSoft} />
                  <Text style={styles.sectionTitle}>Best Sellers</Text>
                </View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.bestSellerScroll}
                >
                  {bestSellers.map((bs) => {
                    const userPhoto = customDishPhotos[bs.id];
                    return (
                      <View key={bs.id} style={styles.bestSellerCard}>
                        {userPhoto ? (
                          <View style={styles.bestSellerImgWrap}>
                            <Image
                              source={{ uri: userPhoto }}
                              style={styles.bestSellerImg}
                              resizeMode="cover"
                            />
                          </View>
                        ) : null}
                        <View style={styles.bestSellerBody}>
                          <View style={styles.bestSellerTop}>
                            <View style={styles.bestSellerCrown}>
                              <Ionicons name="star" size={11} color={colors.textOnYellow} />
                              <Text style={styles.bestSellerCrownText}>MUST TRY</Text>
                            </View>
                            <Text style={styles.bestSellerPrice}>
                              {formatPrice(bs.price)}
                            </Text>
                          </View>
                          <Text style={styles.bestSellerName} numberOfLines={2}>
                            {bs.name}
                          </Text>
                          <Text style={styles.bestSellerDesc} numberOfLines={3}>
                            {bs.description}
                          </Text>
                          <View style={styles.bestSellerBottom}>
                            <View style={styles.bestBadgesRow}>
                              <SpiceBadge level={bs.spiceLevel} compact />
                              <ShrimpBadge show={itemHasShrimp(bs)} compact />
                            </View>
                            <SpringButton
                              onPress={() => openRealPhotosSearch(activeRestaurant.name, bs.name)}
                              style={styles.bestPhotoBtn}
                            >
                              <Ionicons name="images-outline" size={13} color={colors.neonYellowSoft} />
                            </SpringButton>
                          </View>
                        </View>
                      </View>
                    );
                  })}
                </ScrollView>
              </View>
            )}

            {/* Full Menu + Filters */}
            <View style={styles.sectionBlock}>
              <View style={[styles.sectionHeaderRow, { justifyContent: 'space-between' }]}>
                <View style={styles.sectionHeaderRow}>
                  <Ionicons name="restaurant" size={17} color={colors.neonYellowSoft} />
                  <Text style={styles.sectionTitle}>
                    Full Menu ({activeRestaurant.menu.length} Items)
                  </Text>
                </View>
                <SpringButton
                  onPress={() => setAddDishOpen(true)}
                  style={styles.addMiniBtn}
                >
                  <Ionicons name="add" size={14} color={colors.textOnYellow} />
                  <Text style={styles.addMiniBtnText}>Add Dish</Text>
                </SpringButton>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filterPillsRow}
              >
                {[
                  { key: 'all' as MenuFilter, label: `All (${activeRestaurant.menu.length})` },
                  ...(spicyCount > 0
                    ? [{ key: 'gf-safe' as MenuFilter, label: `Hide Spicy (${gfSafeCount})` }]
                    : []),
                  ...(shrimpCount > 0
                    ? [{ key: 'no-shrimp' as MenuFilter, label: `No Shrimp (${noShrimpCount})` }]
                    : []),
                  { key: 'best-sellers' as MenuFilter, label: `Best Sellers (${bestSellers.length})` },
                ].map((tab) => {
                  const isActive = menuFilter === tab.key;
                  return (
                    <SpringButton
                      key={tab.key}
                      onPress={() => setMenuFilter(tab.key)}
                      style={[styles.filterPill, isActive && styles.filterPillActive]}
                    >
                      <Text
                        style={[
                          styles.filterPillText,
                          isActive && styles.filterPillTextActive,
                        ]}
                      >
                        {tab.label}
                      </Text>
                    </SpringButton>
                  );
                })}
              </ScrollView>

              <View style={styles.menuList}>
                {filteredMenu.map((item, idx) => renderMenuCard(item, idx))}
              </View>
            </View>
          </ScrollView>

          <AddDishModal
            visible={addDishOpen}
            restaurantName={activeRestaurant.name}
            onClose={() => setAddDishOpen(false)}
            onSave={(newItem) => addCustomDish(activeRestaurant.id, newItem)}
          />
        </View>
      </TransitionScreen>
    );
  }

  // =========================================================================
  // 2. CATEGORY RESTAURANT LIST VIEW
  // =========================================================================
  if (selectedCategory) {
    const catMeta = getCategoryMeta(selectedCategory)!;
    const rawList = restaurants.filter((r) => r.categoryId === selectedCategory);
    const list = catQuery.trim()
      ? rawList.filter(
          (r) =>
            r.name.toLowerCase().includes(catQuery.trim().toLowerCase()) ||
            r.district.toLowerCase().includes(catQuery.trim().toLowerCase()) ||
            r.menu.some((m) =>
              m.name.toLowerCase().includes(catQuery.trim().toLowerCase())
            )
        )
      : rawList;

    return (
      <TransitionScreen transitionKey={`cat-${selectedCategory}`} direction="right">
        <View style={styles.pageBg}>
          <View style={styles.catHeader}>
            <SpringButton
              onPress={() => {
                setCatQuery('');
                onSelectCategory(null);
              }}
              pullSide="left"
              style={styles.backBtn}
            >
              <Ionicons name="chevron-back" size={20} color={colors.textPrimary} />
              <Text style={styles.backBtnText}>Categories</Text>
            </SpringButton>
            <View style={styles.catHeaderRight}>
              <SpringButton
                onPress={() => setAddSpotOpen(true)}
                style={styles.addMiniBtn}
              >
                <Ionicons name="add" size={14} color={colors.textOnYellow} />
                <Text style={styles.addMiniBtnText}>Add Spot</Text>
              </SpringButton>
              <View style={styles.countPill}>
                <Text style={styles.countPillText}>{rawList.length} Spots</Text>
              </View>
            </View>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.catListContent}
          >
            {/* Minimalist Yellow Category Banner with Top-Left & Top-Right Peeking Minions */}
            <View style={styles.catBannerOuter}>
              <CardBorderMinions pairIndex={1} sizeScale={0.92} />
              <LinearGradient
                colors={[colors.bannerGradStart, colors.bannerGradEnd]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.catBanner}
              >
                <View style={styles.catBannerTopRow}>
                  <View style={styles.catBannerIconBox}>
                    <Ionicons
                      name={catMeta.icon as keyof typeof Ionicons.glyphMap}
                      size={22}
                      color={colors.textOnYellow}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.catBannerTitle}>{catMeta.title}</Text>
                    <Text style={styles.catBannerSub}>{catMeta.subtitle}</Text>
                  </View>
                  <SisterAvatar sister={catMeta.sister} size={38} />
                </View>

                <View style={styles.catBannerRollRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.catRollHeadline}>Can't pick in {catMeta.title}?</Text>
                    <Text style={styles.catRollSub}>Let Agnes roll a random spot for you!</Text>
                  </View>
                  <SpringButton
                    onPress={() => handleCategoryRandomRoll(rawList, catMeta.title)}
                    pullSide="right"
                    style={styles.catRollBtn}
                  >
                    <Ionicons name="dice" size={16} color={colors.textOnYellow} />
                    <Text style={styles.catRollBtnText}>Random Roll!</Text>
                  </SpringButton>
                </View>
              </LinearGradient>
            </View>

            {/* Minimalist Search inside Category */}
            <View style={styles.searchWrap}>
              <Ionicons name="search" size={17} color={colors.neonYellowSoft} />
              <TextInput
                value={catQuery}
                onChangeText={setCatQuery}
                placeholder={`Search ${catMeta.title} or Iloilo district...`}
                placeholderTextColor={colors.textMuted}
                style={styles.searchInput}
              />
              {catQuery.length > 0 && (
                <SpringButton onPress={() => setCatQuery('')}>
                  <Ionicons name="close-circle" size={18} color={colors.textMuted} />
                </SpringButton>
              )}
            </View>

            {/* Minimalist Restaurant Cards with Top-Left & Top-Right Peeking Minions */}
            <View style={styles.restoList}>
              {list.map((resto, index) => {
                const topBest = resto.menu.find((m) => m.isBestSeller) ?? resto.menu[0];
                const spicyItemsCount = resto.menu.filter((m) => m.spiceLevel !== 'none').length;
                const shrimpItemsCount = resto.menu.filter((m) => itemHasShrimp(m)).length;

                return (
                  <StaggerItem key={resto.id} index={index}>
                    <SpringButton
                      onPress={() => openRestaurant(resto)}
                      style={styles.restoCard}
                    >
                      <CardBorderMinions pairIndex={index} sizeScale={0.76} />
                      <View style={styles.restoCardHeader}>
                        <View style={{ flex: 1, paddingRight: 10 }}>
                          <View style={styles.restoCardTopMeta}>
                            <Text style={styles.restoCardDistrict}>
                              {resto.district}
                            </Text>
                            <Text style={styles.restoCardTier}>{resto.priceTier}</Text>
                          </View>
                          <Text style={styles.restoCardName}>{resto.name}</Text>
                        </View>
                        <HeartButton
                          isFavorite={isRestaurantFavorite(resto.id)}
                          onToggle={() => toggleFavoriteRestaurant(resto.id)}
                          size={19}
                        />
                      </View>

                      <Text style={styles.restoCardTagline} numberOfLines={2}>
                        {resto.tagline}
                      </Text>

                      <View style={styles.restoCardDivider} />

                      <View style={styles.restoCardBottom}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.bestPreviewLabel}>
                            BEST SELLER • {resto.menu.length} MENU ITEMS
                          </Text>
                          <Text style={styles.bestPreviewName} numberOfLines={1}>
                            {topBest
                              ? `${topBest.name} • ${formatPrice(topBest.price)}`
                              : 'Tap to add menu items'}
                          </Text>
                        </View>
                        {(spicyItemsCount > 0 || shrimpItemsCount > 0) ? (
                          <View style={styles.cardAlertsRow}>
                            {spicyItemsCount > 0 ? (
                              <View style={styles.spicyCountBadge}>
                                <Ionicons name="flame" size={12} color={colors.spicy} />
                                <Text style={styles.spicyCountText}>
                                  {spicyItemsCount} Spicy
                                </Text>
                              </View>
                            ) : null}
                            {shrimpItemsCount > 0 ? (
                              <View style={styles.shrimpCountBadge}>
                                <Text style={styles.shrimpCountText}>
                                  🦐 {shrimpItemsCount}
                                </Text>
                              </View>
                            ) : null}
                          </View>
                        ) : null}
                      </View>
                    </SpringButton>
                  </StaggerItem>
                );
              })}
            </View>
          </ScrollView>

          <AddSpotModal
            visible={addSpotOpen}
            categoryId={selectedCategory}
            categoryTitle={catMeta.title}
            onClose={() => setAddSpotOpen(false)}
            onSave={(newResto) => addCustomRestaurant(newResto)}
          />

          <AgnesRandomRollModal
            visible={rollModalState.open}
            pool={rollModalState.pool}
            scopeLabel={rollModalState.scopeLabel}
            onClose={() => setRollModalState((prev) => ({ ...prev, open: false }))}
            onSelectRestaurant={(picked) => {
              onSelectCategory(picked.categoryId);
              openRestaurant(picked);
            }}
          />
        </View>
      </TransitionScreen>
    );
  }

  // =========================================================================
  // 1. HOME / CATEGORIES EXPLORE VIEW (Yellow Minimalist + Peeking Minions + Dark Mode)
  // =========================================================================
  return (
    <TransitionScreen transitionKey="home-categories" direction="left">
      <ScrollView
        showsVerticalScrollIndicator={false}
        style={styles.homeScroll}
        contentContainerStyle={styles.homeScrollContent}
      >
        {/* Minimalist Sunlit Yellow / Warm Dark Top Wash */}
        <LinearGradient
          colors={[colors.heroWashStart, colors.heroWashMid, colors.heroWashEnd]}
          locations={[0, 0.56, 1]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={styles.exploreTopWash}
          pointerEvents="none"
        />

        <View style={styles.homeContent}>
          {/* Minimalist Brand Header + Dark Mode & Non-Spicy Toggles */}
          <View style={styles.brandHeader}>
            <View style={styles.brandLeftRow}>
              <MinionBadge size={42} variant="bob" />
              <View>
                <View style={styles.brandTitleRow}>
                  <Text style={styles.brandTitle}>Foodies!</Text>
                  <View style={styles.iloiloPill}>
                    <Ionicons name="location" size={10} color={colors.textOnYellow} />
                    <Text style={styles.iloiloPillText}>ILOILO</Text>
                  </View>
                </View>
                <Text style={styles.brandSubtitle}>
                  {restaurants.length} Iloilo spots • SQLite
                </Text>
              </View>
            </View>

            <View style={styles.headerActionsRow}>
              {/* Dedicated Belo! Voice Button */}
              <SpringButton
                onPress={() => playGreeting()}
                sound={false}
                pullSide="left"
                style={styles.beloBtn}
                accessibilityLabel="Play Belo Minion greeting"
              >
                <Text style={styles.beloBtnText}>
                  {greetingSound === 'hello'
                    ? 'Hello!'
                    : greetingSound === 'belooooo'
                    ? 'BELOOO!'
                    : 'Belo!'}
                </Text>
              </SpringButton>

              {/* Dark Mode Toggle */}
              <SpringButton
                onPress={toggleDarkMode}
                style={[styles.iconSwitchBtn, darkMode && styles.darkBtnActive]}
                accessibilityLabel={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              >
                <Ionicons
                  name={darkMode ? 'sunny' : 'moon-outline'}
                  size={18}
                  color={darkMode ? colors.neonYellow : colors.neonYellowSoft}
                />
              </SpringButton>

              {/* Settings Button (Choose Hello / Bello / BELOOOOO + preferences) */}
              <SpringButton
                onPress={() => setSettingsOpen(true)}
                style={styles.iconSwitchBtn}
                accessibilityLabel="Open Foodies settings"
              >
                <Ionicons
                  name="settings-outline"
                  size={18}
                  color={colors.neonYellowSoft}
                />
              </SpringButton>
            </View>
          </View>

          {/* Dashboard Hero Card with Top-Left & Top-Right Peeking Minions */}
          <View style={styles.sistersCardOuter}>
            <CardBorderMinions pairIndex={0} sizeScale={0.94} />
            <View style={styles.sistersCard}>
              <ThreeSistersBanner />

              <View style={styles.sistersFooter}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.sistersHeadline}>
                    Can't decide where to eat in Iloilo?
                  </Text>
                  <Text style={styles.sistersSub}>
                    Tap to pull tonight's Iloilo food date!
                  </Text>
                </View>
                <SpringButton
                  onPress={handleSurpriseDate}
                  pullSide="right"
                  style={styles.surpriseBtn}
                >
                  <Ionicons name="dice" size={16} color={colors.textOnYellow} />
                  <Text style={styles.surpriseBtnText}>Pick Date!</Text>
                </SpringButton>
              </View>
            </View>
          </View>

          {/* Clean Minimalist Search Pill */}
          <View style={styles.searchWrap}>
            <Ionicons name="search" size={17} color={colors.neonYellowSoft} />
            <TextInput
              value={homeQuery}
              onChangeText={setHomeQuery}
              placeholder="Search Iloilo resto, district (Jaro, Atria, Molo), or dish..."
              placeholderTextColor={colors.textMuted}
              style={styles.searchInput}
            />
            {homeQuery.length > 0 && (
              <SpringButton onPress={() => setHomeQuery('')}>
                <Ionicons name="close-circle" size={18} color={colors.textMuted} />
              </SpringButton>
            )}
          </View>

          {/* Global Search Results OR 6 Yellow-Minimalist Category Cards with Peeking Minions */}
          {homeQuery.trim().length > 0 ? (
            <View style={styles.searchResultsWrap}>
              <Text style={styles.sectionHeading}>
                Found {globalSearchResults.length} Iloilo spots
              </Text>
              {globalSearchResults.length === 0 ? (
                <Text style={styles.emptySearchText}>
                  No matching Iloilo spot found. Try "Batchoy", "Scallops", "Jaro", or "Ramen"!
                </Text>
              ) : (
                globalSearchResults.map((resto, idx) => (
                  <StaggerItem key={resto.id} index={idx}>
                    <SpringButton
                      onPress={() => {
                        onSelectCategory(resto.categoryId);
                        openRestaurant(resto);
                      }}
                      style={styles.searchResultCard}
                    >
                      <View style={{ flex: 1 }}>
                        <Text style={styles.searchResultName}>{resto.name}</Text>
                        <Text style={styles.searchResultMeta}>
                          {getCategoryMeta(resto.categoryId)?.title} • {resto.district}
                        </Text>
                      </View>
                      <Ionicons
                        name="chevron-forward"
                        size={18}
                        color={colors.neonYellowSoft}
                      />
                    </SpringButton>
                  </StaggerItem>
                ))
              )}
            </View>
          ) : (
            <View>
              <View style={styles.catGridHeader}>
                <Text style={styles.sectionHeading}>Explore Iloilo Categories</Text>
                <Text style={styles.catGridHint}>Tap to browse</Text>
              </View>

              <View style={styles.catGrid}>
                {CATEGORIES.map((cat, idx) => {
                  const count = restaurants.filter((r) => r.categoryId === cat.id).length;
                  return (
                    <StaggerItem key={cat.id} index={idx} style={styles.catGridCell}>
                      <SpringButton
                        onPress={() => onSelectCategory(cat.id)}
                        pullSide={idx % 2 === 0 ? 'left' : 'right'}
                        style={styles.catCard}
                      >
                        {/* Real 3D Minions peeking right over the TOP-LEFT & TOP-RIGHT border! */}
                        <CardBorderMinions pairIndex={idx} sizeScale={0.84} />

                        <View style={styles.catCardTop}>
                          <View style={styles.catIconSquare}>
                            <Ionicons
                              name={cat.icon as keyof typeof Ionicons.glyphMap}
                              size={19}
                              color={colors.textOnYellow}
                            />
                          </View>
                          <SisterAvatar sister={cat.sister} size={30} />
                        </View>

                        <View style={styles.catCardMiddle}>
                          <Text style={styles.catCardTitle} numberOfLines={2}>
                            {cat.title}
                          </Text>
                          <Text style={styles.catCardSub} numberOfLines={2}>
                            {cat.subtitle}
                          </Text>
                        </View>

                        <View style={styles.catCardFooter}>
                          <Text style={styles.catCardCount}>{count} spots</Text>
                          <View style={styles.catArrowCircle}>
                            <Ionicons
                              name="arrow-forward"
                              size={12}
                              color={colors.textOnYellow}
                            />
                          </View>
                        </View>
                      </SpringButton>
                    </StaggerItem>
                  );
                })}
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      <AgnesRandomRollModal
        visible={rollModalState.open}
        pool={rollModalState.pool}
        scopeLabel={rollModalState.scopeLabel}
        onClose={() => setRollModalState((prev) => ({ ...prev, open: false }))}
        onSelectRestaurant={(picked) => {
          onSelectCategory(picked.categoryId);
          openRestaurant(picked);
        }}
      />

      <SettingsModal
        visible={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
    </TransitionScreen>
  );
};

const createStyles = (colors: ThemeColors, shadows: ReturnType<typeof getShadows>) =>
  StyleSheet.create({
    pageBg: {
      flex: 1,
      backgroundColor: colors.bg,
    },
    homeScroll: {
      flex: 1,
      backgroundColor: colors.bg,
    },
    homeScrollContent: {
      position: 'relative',
      paddingBottom: 112,
    },
    exploreTopWash: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      height: 290,
    },
    homeContent: {
      width: '100%',
      maxWidth: 720,
      alignSelf: 'center',
      paddingHorizontal: 18,
      paddingTop: 12,
      gap: 16,
    },
    brandHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    brandLeftRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    brandTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
    },
    brandTitle: {
      fontSize: 26,
      fontWeight: '900',
      color: colors.textPrimary,
      letterSpacing: -0.5,
    },
    iloiloPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 3,
      backgroundColor: colors.neonYellow,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 999,
    },
    iloiloPillText: {
      color: colors.textOnYellow,
      fontSize: 9.5,
      fontWeight: '900',
      letterSpacing: 0.4,
    },
    brandSubtitle: {
      color: colors.textSecondary,
      fontSize: 12,
      marginTop: 1,
    },
    headerActionsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
    },
    beloBtn: {
      height: 38,
      paddingHorizontal: 12,
      borderRadius: 13,
      backgroundColor: colors.neonYellow,
      alignItems: 'center',
      justifyContent: 'center',
      ...shadows.card,
    },
    beloBtnText: {
      color: colors.textOnYellow,
      fontSize: 12,
      fontWeight: '900',
      letterSpacing: 0.2,
    },
    iconSwitchBtn: {
      width: 38,
      height: 38,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.bgCard,
      borderRadius: 13,
      borderWidth: 1.2,
      borderColor: colors.neonYellowBorder,
      ...shadows.card,
    },
    darkBtnActive: {
      backgroundColor: colors.bgElevated,
      borderColor: colors.neonYellow,
    },
    mutedBtn: {
      opacity: 0.6,
    },
    gfSwitchBtnActive: {
      backgroundColor: colors.gfSafeBg,
      borderColor: colors.gfSafeBorder,
    },
    sistersCardOuter: {
      position: 'relative',
      marginTop: 16,
      overflow: 'visible',
    },
    sistersCard: {
      borderRadius: 24,
      backgroundColor: colors.bgCard,
      borderWidth: 1.4,
      borderColor: colors.neonYellowBorder,
      overflow: 'hidden',
      ...shadows.neonSoft,
    },
    sistersFooter: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: 15,
      paddingVertical: 13,
      backgroundColor: colors.bgCard,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    sistersHeadline: {
      color: colors.textPrimary,
      fontSize: 14,
      fontWeight: '800',
    },
    sistersSub: {
      color: colors.textSecondary,
      fontSize: 11.5,
      marginTop: 2,
    },
    surpriseBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: colors.neonYellow,
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: 14,
    },
    surpriseBtnText: {
      color: colors.textOnYellow,
      fontSize: 12.5,
      fontWeight: '900',
    },
    searchWrap: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      backgroundColor: colors.bgCard,
      borderRadius: 16,
      borderWidth: 1.4,
      borderColor: colors.neonYellowBorder,
      paddingHorizontal: 14,
      paddingVertical: 11,
      ...shadows.card,
    },
    searchInput: {
      flex: 1,
      color: colors.textPrimary,
      fontSize: 14,
      padding: 0,
    },
    catGridHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'baseline',
      marginBottom: 18,
    },
    sectionHeading: {
      color: colors.textPrimary,
      fontSize: 17.5,
      fontWeight: '800',
      letterSpacing: -0.2,
    },
    catGridHint: {
      color: colors.neonYellowSoft,
      fontSize: 12,
      fontWeight: '700',
    },
    catGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      alignItems: 'stretch',
      rowGap: 26,
    },
    catGridCell: {
      width: '48.2%',
    },
    catCard: {
      flex: 1,
      position: 'relative',
      backgroundColor: colors.bgCard,
      borderRadius: 20,
      paddingHorizontal: 14,
      paddingTop: 22,
      paddingBottom: 14,
      borderWidth: 1.4,
      borderColor: colors.neonYellowBorder,
      minHeight: 168,
      justifyContent: 'space-between',
      overflow: 'visible',
      ...shadows.card,
    },
    catCardTop: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 10,
    },
    catIconSquare: {
      width: 36,
      height: 36,
      borderRadius: 12,
      backgroundColor: colors.neonYellow,
      alignItems: 'center',
      justifyContent: 'center',
    },
    catCardMiddle: {
      gap: 3,
      marginBottom: 12,
    },
    catCardTitle: {
      color: colors.textPrimary,
      fontSize: 15.5,
      fontWeight: '900',
      letterSpacing: -0.2,
    },
    catCardSub: {
      color: colors.textSecondary,
      fontSize: 11.5,
      lineHeight: 16,
    },
    catCardFooter: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingTop: 8,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    catCardCount: {
      color: colors.neonYellowSoft,
      fontSize: 12,
      fontWeight: '800',
    },
    catArrowCircle: {
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: colors.neonYellow,
      alignItems: 'center',
      justifyContent: 'center',
    },
    searchResultsWrap: {
      gap: 10,
    },
    emptySearchText: {
      color: colors.textMuted,
      fontSize: 13.5,
      textAlign: 'center',
      paddingVertical: 20,
    },
    searchResultCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.bgCard,
      padding: 14,
      borderRadius: 16,
      borderWidth: 1.2,
      borderColor: colors.neonYellowBorder,
    },
    searchResultName: {
      color: colors.textPrimary,
      fontSize: 15,
      fontWeight: '800',
    },
    searchResultMeta: {
      color: colors.neonYellowSoft,
      fontSize: 12,
      marginTop: 2,
    },
    // Category List View
    catHeader: {
      width: '100%',
      maxWidth: 720,
      alignSelf: 'center',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 18,
      paddingVertical: 10,
    },
    catHeaderRight: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    addMiniBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: colors.neonYellow,
      paddingHorizontal: 11,
      paddingVertical: 6,
      borderRadius: 999,
    },
    addMiniBtnText: {
      color: colors.textOnYellow,
      fontSize: 11.5,
      fontWeight: '900',
    },
    backBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: colors.bgCard,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 13,
      borderWidth: 1.2,
      borderColor: colors.neonYellowBorder,
    },
    backBtnText: {
      color: colors.textPrimary,
      fontSize: 13.5,
      fontWeight: '800',
    },
    countPill: {
      backgroundColor: colors.neonYellowDim,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: colors.neonYellowBorder,
    },
    countPillText: {
      color: colors.textPrimary,
      fontSize: 12,
      fontWeight: '800',
    },
    catListContent: {
      width: '100%',
      maxWidth: 720,
      alignSelf: 'center',
      paddingHorizontal: 18,
      paddingBottom: 112,
      gap: 14,
    },
    catBannerOuter: {
      position: 'relative',
      marginTop: 18,
      overflow: 'visible',
    },
    catBanner: {
      flexDirection: 'column',
      gap: 12,
      padding: 16,
      paddingTop: 20,
      borderRadius: 22,
      borderWidth: 1.4,
      borderColor: colors.neonYellowBorder,
      ...shadows.card,
    },
    catBannerTopRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    catBannerIconBox: {
      width: 44,
      height: 44,
      borderRadius: 14,
      backgroundColor: colors.neonYellow,
      alignItems: 'center',
      justifyContent: 'center',
    },
    catBannerRollRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingTop: 11,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    catRollHeadline: {
      color: colors.textPrimary,
      fontSize: 13.5,
      fontWeight: '800',
    },
    catRollSub: {
      color: colors.textSecondary,
      fontSize: 11.5,
      marginTop: 1,
    },
    catRollBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: colors.neonYellow,
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: 14,
      ...shadows.card,
    },
    catRollBtnText: {
      color: colors.textOnYellow,
      fontSize: 12.5,
      fontWeight: '900',
    },
    catBannerTitle: {
      color: colors.textPrimary,
      fontSize: 21,
      fontWeight: '900',
      letterSpacing: -0.3,
    },
    catBannerSub: {
      color: colors.textSecondary,
      fontSize: 12,
      marginTop: 2,
      lineHeight: 16,
    },
    restoList: {
      gap: 24,
      marginTop: 12,
    },
    restoCard: {
      position: 'relative',
      backgroundColor: colors.bgCard,
      borderRadius: 20,
      padding: 15,
      paddingTop: 20,
      borderWidth: 1.4,
      borderColor: colors.neonYellowBorder,
      gap: 8,
      overflow: 'visible',
      ...shadows.card,
    },
    restoCardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
    },
    restoCardTopMeta: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 2,
    },
    restoCardDistrict: {
      color: colors.neonYellowSoft,
      fontSize: 11.5,
      fontWeight: '800',
    },
    restoCardTier: {
      color: colors.textMuted,
      fontSize: 11.5,
      fontWeight: '700',
    },
    restoCardName: {
      color: colors.textPrimary,
      fontSize: 17.5,
      fontWeight: '900',
      letterSpacing: -0.2,
    },
    restoCardTagline: {
      color: colors.textSecondary,
      fontSize: 12.5,
      lineHeight: 17.5,
    },
    restoCardDivider: {
      height: 1,
      backgroundColor: colors.border,
      marginVertical: 2,
    },
    restoCardBottom: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    bestPreviewLabel: {
      color: colors.neonYellowSoft,
      fontSize: 9.5,
      fontWeight: '900',
      letterSpacing: 0.7,
    },
    bestPreviewName: {
      color: colors.textPrimary,
      fontSize: 12.5,
      fontWeight: '600',
      marginTop: 1,
    },
    cardAlertsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
    },
    bestBadgesRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: 4,
      flex: 1,
    },
    spicyCountBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: colors.spicyBg,
      borderColor: colors.spicyBorder,
      borderWidth: 1,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 999,
    },
    spicyCountText: {
      color: colors.spicy,
      fontSize: 11,
      fontWeight: '800',
    },
    shrimpCountBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.shrimpBg,
      borderColor: colors.shrimpBorder,
      borderWidth: 1,
      paddingHorizontal: 7,
      paddingVertical: 4,
      borderRadius: 999,
    },
    shrimpCountText: {
      color: colors.shrimp,
      fontSize: 11,
      fontWeight: '800',
    },
    // Restaurant Detail View
    detailTopBar: {
      width: '100%',
      maxWidth: 720,
      alignSelf: 'center',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 18,
      paddingVertical: 10,
    },
    detailTopActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    logAteBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: colors.neonYellow,
      paddingHorizontal: 13,
      paddingVertical: 9,
      borderRadius: 13,
    },
    logAteBtnText: {
      color: colors.textOnYellow,
      fontSize: 12.5,
      fontWeight: '900',
    },
    detailContent: {
      width: '100%',
      maxWidth: 720,
      alignSelf: 'center',
      paddingHorizontal: 18,
      paddingBottom: 115,
      gap: 20,
    },
    restoHeroOuter: {
      position: 'relative',
      marginTop: 18,
      overflow: 'visible',
    },
    restoHeroCard: {
      borderRadius: 22,
      padding: 18,
      paddingTop: 22,
      borderWidth: 1.4,
      borderColor: colors.neonYellowBorder,
      gap: 10,
      ...shadows.neonSoft,
    },
    restoHeroTop: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    districtTag: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      backgroundColor: colors.neonYellowDim,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: colors.neonYellowBorder,
    },
    districtTagText: {
      color: colors.textPrimary,
      fontSize: 11.5,
      fontWeight: '800',
    },
    priceTierBadge: {
      color: colors.neonYellowSoft,
      fontSize: 14,
      fontWeight: '900',
    },
    restoHeroTitle: {
      color: colors.textPrimary,
      fontSize: 23,
      fontWeight: '900',
      letterSpacing: -0.3,
    },
    restoHeroTagline: {
      color: colors.textSecondary,
      fontSize: 13.5,
      lineHeight: 19,
    },
    metaList: {
      gap: 6,
      marginTop: 2,
    },
    metaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 7,
    },
    metaText: {
      color: colors.textMuted,
      fontSize: 12.5,
      flex: 1,
    },
    gfTipBox: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      backgroundColor: colors.bgCard,
      borderColor: colors.neonYellowBorder,
      borderWidth: 1,
      borderRadius: 16,
      padding: 12,
      marginTop: 4,
    },
    gfTipHeading: {
      color: colors.neonYellowSoft,
      fontSize: 11.5,
      fontWeight: '800',
      marginBottom: 2,
    },
    gfTipText: {
      color: colors.textPrimary,
      fontSize: 12.5,
      lineHeight: 17,
    },
    sectionBlock: {
      gap: 12,
    },
    sectionHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    sectionTitle: {
      color: colors.textPrimary,
      fontSize: 17.5,
      fontWeight: '800',
    },
    bestSellerScroll: {
      gap: 12,
      paddingRight: 10,
    },
    bestSellerCard: {
      width: 230,
      backgroundColor: colors.bgCard,
      borderRadius: 18,
      overflow: 'hidden',
      borderWidth: 1.3,
      borderColor: colors.neonYellowBorder,
      ...shadows.card,
    },
    bestSellerImgWrap: {
      width: '100%',
      height: 124,
      backgroundColor: colors.bgElevated,
    },
    bestSellerImg: {
      width: '100%',
      height: '100%',
    },
    bestSellerBody: {
      padding: 14,
      flex: 1,
    },
    bestSellerTop: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8,
    },
    bestSellerBottom: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 'auto',
      paddingTop: 10,
    },
    bestPhotoBtn: {
      width: 28,
      height: 28,
      borderRadius: 10,
      backgroundColor: colors.neonYellowDim,
      borderWidth: 1,
      borderColor: colors.neonYellowBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },
    dishActionRow: {
      flexDirection: 'row',
      gap: 8,
      marginTop: 4,
    },
    dishMiniBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      backgroundColor: colors.bgElevated,
      borderColor: colors.borderLight,
      borderWidth: 1,
      paddingHorizontal: 9,
      paddingVertical: 5,
      borderRadius: 10,
    },
    dishMiniBtnText: {
      color: colors.neonYellowSoft,
      fontSize: 11,
      fontWeight: '700',
    },
    dishMiniBtnMuted: {
      color: colors.textSecondary,
      fontSize: 11,
      fontWeight: '700',
    },
    bestSellerCrown: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: colors.neonYellow,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 999,
    },
    bestSellerCrownText: {
      color: colors.textOnYellow,
      fontSize: 9.5,
      fontWeight: '900',
      letterSpacing: 0.4,
    },
    bestSellerPrice: {
      color: colors.neonYellowSoft,
      fontSize: 13.5,
      fontWeight: '900',
    },
    bestSellerName: {
      color: colors.textPrimary,
      fontSize: 14.5,
      fontWeight: '800',
      marginBottom: 4,
    },
    bestSellerDesc: {
      color: colors.textSecondary,
      fontSize: 12,
      lineHeight: 16.5,
    },
    filterPillsRow: {
      flexDirection: 'row',
      gap: 8,
      paddingRight: 8,
    },
    filterPill: {
      paddingHorizontal: 13,
      paddingVertical: 8,
      borderRadius: 999,
      backgroundColor: colors.bgCard,
      borderWidth: 1.2,
      borderColor: colors.borderLight,
    },
    filterPillActive: {
      backgroundColor: colors.neonYellow,
      borderColor: colors.neonYellow,
    },
    filterPillText: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: '700',
    },
    filterPillTextActive: {
      color: colors.textOnYellow,
      fontWeight: '900',
    },
    menuList: {
      gap: 11,
    },
    menuCard: {
      backgroundColor: colors.bgCard,
      borderRadius: 18,
      padding: 13,
      borderWidth: 1.2,
      borderColor: colors.borderLight,
    },
    menuCardRow: {
      flexDirection: 'row',
      gap: 12,
      alignItems: 'flex-start',
    },
    menuPhoto: {
      width: 84,
      height: 84,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.neonYellowBorder,
      backgroundColor: colors.bgElevated,
    },
    menuCardBestSeller: {
      borderColor: colors.neonYellowBorder,
    },
    menuCardSpicyTint: {
      borderColor: colors.spicyBorder,
    },
    menuTopRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
    },
    menuName: {
      color: colors.textPrimary,
      fontSize: 15.5,
      fontWeight: '800',
    },
    bestSellerMiniTag: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 3,
      backgroundColor: colors.neonYellow,
      alignSelf: 'flex-start',
      paddingHorizontal: 7,
      paddingVertical: 2,
      borderRadius: 999,
      marginTop: 5,
    },
    bestSellerMiniTagText: {
      color: colors.textOnYellow,
      fontSize: 9.5,
      fontWeight: '900',
    },
    pricePill: {
      backgroundColor: colors.neonYellowDim,
      borderColor: colors.neonYellowBorder,
      borderWidth: 1,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 12,
    },
    priceText: {
      color: colors.textPrimary,
      fontSize: 13.5,
      fontWeight: '900',
    },
    menuDesc: {
      color: colors.textSecondary,
      fontSize: 13,
      lineHeight: 18.5,
    },
    menuFooter: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 6,
      marginTop: 2,
    },
    spiceNoteText: {
      color: colors.textMuted,
      fontSize: 11.5,
      fontStyle: 'italic',
      flexShrink: 1,
    },
  });
