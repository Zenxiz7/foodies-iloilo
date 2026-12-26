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
import { CategoryId, MenuItem, Restaurant } from '../types';
import { Colors, Shadows } from '../theme/colors';
import { useFoodies } from '../context/FoodiesContext';
import {
  HeartButton,
  SpringButton,
  StaggerItem,
  TransitionScreen,
} from '../components/AnimatedPrimitives';
import {
  CategoryMinion,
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
    customDishPhotos,
    setDishPhoto,
    addCustomRestaurant,
    addCustomDish,
  } = useFoodies();

  const [homeQuery, setHomeQuery] = useState('');
  const [catQuery, setCatQuery] = useState('');
  const [menuFilter, setMenuFilter] = useState<MenuFilter>('all');
  const [addSpotOpen, setAddSpotOpen] = useState(false);
  const [addDishOpen, setAddDishOpen] = useState(false);
  const [rollModalState, setRollModalState] = useState<{
    open: boolean;
    pool: Restaurant[];
    scopeLabel: string;
  }>({ open: false, pool: [], scopeLabel: 'All Iloilo' });

  // Always resolve the freshest restaurant object from SQLite state (so newly added dishes appear instantly)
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

  // Global search results on home screen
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
  // 3. RESTAURANT DETAIL VIEW (Best Sellers, Full Menu, Prices, Spicy Check)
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
                        <Ionicons name="star" size={10} color={Colors.textOnYellow} />
                        <Text style={styles.bestSellerMiniTagText}>BEST SELLER</Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.pricePill}>
                    <Text style={styles.priceText}>{formatPrice(item.price)}</Text>
                  </View>
                </View>

                <Text style={styles.menuDesc}>{item.description}</Text>

                {(item.spiceLevel !== 'none' || itemHasShrimp(item) || item.spiceNote) ? (
                  <View style={styles.menuFooter}>
                    <SpiceBadge level={item.spiceLevel} compact />
                    <ShrimpBadge show={itemHasShrimp(item)} compact />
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
                    <Ionicons name="search" size={12} color={Colors.neonYellowSoft} />
                    <Text style={styles.dishMiniBtnText}>See Real Photo</Text>
                  </SpringButton>
                  <SpringButton
                    onPress={() => handleAttachDishPhoto(item.id)}
                    style={styles.dishMiniBtn}
                  >
                    <Ionicons name="camera-outline" size={12} color={Colors.textSecondary} />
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
        {/* Top Bar */}
        <View style={styles.detailTopBar}>
          <SpringButton
            onPress={() => {
              setMenuFilter('all');
              onSelectRestaurant(null);
            }}
            pullSide="left"
            style={styles.backBtn}
          >
            <Ionicons name="chevron-back" size={22} color={Colors.textPrimary} />
            <Text style={styles.backBtnText}>Back</Text>
          </SpringButton>

          <View style={styles.detailTopActions}>
            <SpringButton
              onPress={() => onOpenAteUpload(activeRestaurant)}
              style={styles.logAteBtn}
            >
              <Ionicons name="camera" size={15} color={Colors.textOnYellow} />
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
          {/* Hero Info Card */}
          <LinearGradient
            colors={['#FFE96E', '#FFF6BE']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.restoHeroCard}
          >
            <View style={styles.restoHeroTop}>
              <View style={styles.districtTag}>
                <Ionicons name="location" size={12} color={Colors.neonYellowSoft} />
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
                <Ionicons name="map-outline" size={14} color={Colors.textMuted} />
                <Text style={styles.metaText}>{activeRestaurant.address}</Text>
              </View>
              <View style={styles.metaRow}>
                <Ionicons name="time-outline" size={14} color={Colors.textMuted} />
                <Text style={styles.metaText}>{activeRestaurant.hours}</Text>
              </View>
            </View>

            {/* Spice & Shrimp Alert Banner */}
            <View style={styles.gfTipBox}>
              <SisterAvatar sister={catMeta?.sister ?? 'agnes'} size={40} />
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

          {/* Best Sellers Spotlight */}
          {bestSellers.length > 0 && (
            <View style={styles.sectionBlock}>
              <View style={styles.sectionHeaderRow}>
                <Ionicons name="sparkles" size={18} color={Colors.neonYellowSoft} />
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
                            <Ionicons name="star" size={11} color={Colors.textOnYellow} />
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
                            <Ionicons name="images-outline" size={13} color={Colors.neonYellowSoft} />
                          </SpringButton>
                        </View>
                      </View>
                    </View>
                  );
                })}
              </ScrollView>
            </View>
          )}

          {/* Full Menu Section + Spice Filters */}
          <View style={styles.sectionBlock}>
            <View style={[styles.sectionHeaderRow, { justifyContent: 'space-between' }]}>
              <View style={styles.sectionHeaderRow}>
                <Ionicons name="restaurant" size={18} color={Colors.neonYellowSoft} />
                <Text style={styles.sectionTitle}>
                  Full Menu ({activeRestaurant.menu.length} Items)
                </Text>
              </View>
              <SpringButton
                onPress={() => setAddDishOpen(true)}
                style={styles.addMiniBtn}
              >
                <Ionicons name="add" size={14} color={Colors.textOnYellow} />
                <Text style={styles.addMiniBtnText}>Add Dish</Text>
              </SpringButton>
            </View>

            <View style={styles.filterPillsRow}>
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
            </View>

            <View style={styles.menuList}>
              {filteredMenu.map((item, idx) => renderMenuCard(item, idx))}
            </View>
          </View>
        </ScrollView>

        <AddDishModal
          visible={addDishOpen}
          restaurantName={activeRestaurant.name}
          onClose={() => setAddDishOpen(false)}
          onSave={(item) => addCustomDish(activeRestaurant.id, item)}
        />
      </TransitionScreen>
    );
  }

  // =========================================================================
  // 2. CATEGORY RESTAURANT LIST VIEW (Smooth transition when clicking category)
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
        {/* Category Header */}
        <View style={styles.catHeader}>
          <SpringButton
            onPress={() => {
              setCatQuery('');
              onSelectCategory(null);
            }}
            pullSide="left"
            style={styles.backBtn}
          >
            <Ionicons name="chevron-back" size={22} color={Colors.textPrimary} />
            <Text style={styles.backBtnText}>Categories</Text>
          </SpringButton>
          <View style={styles.catHeaderRight}>
            <SpringButton
              onPress={() => setAddSpotOpen(true)}
              style={styles.addMiniBtn}
            >
              <Ionicons name="add" size={14} color={Colors.textOnYellow} />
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
          {/* Yellow-Focused Minions Category Banner + Agnes Random Roll */}
          <LinearGradient
            colors={['#FFE96E', '#FFF6BE']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.catBanner}
          >
            <View style={styles.catBannerTopRow}>
              <CategoryMinion categoryId={selectedCategory} size={64} />
              <View style={{ flex: 1 }}>
                <Text style={styles.catBannerTitle}>{catMeta.title}</Text>
                <Text style={styles.catBannerQuote}>{catMeta.sisterQuote}</Text>
                <Text style={styles.catBannerSub}>{catMeta.subtitle}</Text>
              </View>
              <SisterAvatar sister={catMeta.sister} size={40} />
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
                <Ionicons name="dice" size={16} color={Colors.textOnYellow} />
                <Text style={styles.catRollBtnText}>Random Roll!</Text>
              </SpringButton>
            </View>
          </LinearGradient>

          {/* Search inside Category */}
          <View style={styles.searchWrap}>
            <Ionicons name="search" size={18} color={Colors.neonYellowSoft} />
            <TextInput
              value={catQuery}
              onChangeText={setCatQuery}
              placeholder={`Search ${catMeta.title} or Iloilo district...`}
              placeholderTextColor={Colors.textMuted}
              style={styles.searchInput}
            />
            {catQuery.length > 0 && (
              <SpringButton onPress={() => setCatQuery('')}>
                <Ionicons name="close-circle" size={18} color={Colors.textMuted} />
              </SpringButton>
            )}
          </View>

          {/* Restaurant Cards */}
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
                              <Ionicons name="flame" size={12} color={Colors.spicy} />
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
      </TransitionScreen>
    );
  }

  // =========================================================================
  // 1. HOME / CATEGORIES EXPLORE VIEW
  // =========================================================================
  return (
    <TransitionScreen transitionKey="home-categories" direction="left">
      <ScrollView
        showsVerticalScrollIndicator={false}
        style={styles.homeScroll}
        contentContainerStyle={styles.homeScrollContent}
      >
        {/* Smooth Sunlit Yellow Top Backdrop fading cleanly into warm white */}
        <LinearGradient
          colors={['#FFE148', '#FFF2A6', '#FFFBE6']}
          locations={[0, 0.58, 1]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={styles.exploreTopWash}
          pointerEvents="none"
        />

        <View style={styles.homeContent}>
          {/* Top Minion-Goggle Wordmark + Non-Spicy Icon Switch */}
          <View style={styles.brandHeader}>
            <View style={styles.brandLeftRow}>
              <MinionBadge size={44} variant="bob" />
              <View>
                <View style={styles.brandTitleRow}>
                  <Text style={styles.brandTitle}>Foodies!</Text>
                  <View style={styles.iloiloPill}>
                    <Ionicons name="location" size={11} color={Colors.textOnYellow} />
                    <Text style={styles.iloiloPillText}>ILOILO</Text>
                  </View>
                </View>
                <Text style={styles.brandSubtitle}>
                  {restaurants.length} Iloilo spots • SQLite
                </Text>
              </View>
            </View>

            <SpringButton
              onPress={toggleGfSafeOnly}
              style={[styles.gfSwitchBtn, gfSafeOnly && styles.gfSwitchBtnActive]}
              accessibilityLabel={gfSafeOnly ? 'Non-spicy filter on' : 'Toggle non-spicy filter'}
            >
              <Ionicons
                name={gfSafeOnly ? 'shield-checkmark' : 'flame-outline'}
                size={18}
                color={gfSafeOnly ? Colors.gfSafe : Colors.neonYellowSoft}
              />
            </SpringButton>
          </View>

          {/* Gru + Three Sisters + Minions & Giant Moon Dashboard Hero Card */}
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
                <Ionicons name="dice" size={16} color={Colors.textOnYellow} />
                <Text style={styles.surpriseBtnText}>Pick Date!</Text>
              </SpringButton>
            </View>
          </View>

        {/* Minion Goggle-Styled Search Bar */}
        <View style={styles.searchOuter}>
          <View style={styles.searchStrap} />
          <View style={styles.searchWrap}>
            <Ionicons name="search" size={18} color={Colors.neonYellowSoft} />
            <TextInput
              value={homeQuery}
              onChangeText={setHomeQuery}
              placeholder="Search Iloilo resto, district (Jaro, Atria, Molo), or dish..."
              placeholderTextColor={Colors.textMuted}
              style={styles.searchInput}
            />
            {homeQuery.length > 0 && (
              <SpringButton onPress={() => setHomeQuery('')}>
                <Ionicons name="close-circle" size={18} color={Colors.textMuted} />
              </SpringButton>
            )}
          </View>
          <View style={styles.searchStrap} />
        </View>

        {/* Global Search Results OR 6 Category Grid */}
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
                      color={Colors.neonYellow}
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
              <Text style={styles.catGridHint}>Tap to browse menus</Text>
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
                      {/* Metallic Minion Goggle Top Strip */}
                      <View style={styles.catCardTop}>
                        <View style={styles.goggleIconWrap}>
                          <View style={styles.goggleIconStrap} />
                          <View style={styles.catIconCircle}>
                            <Ionicons
                              name={cat.icon as keyof typeof Ionicons.glyphMap}
                              size={20}
                              color={Colors.textPrimary}
                            />
                          </View>
                          <View style={styles.goggleIconStrap} />
                        </View>
                        <SisterAvatar sister={cat.sister} size={32} />
                      </View>

                      <Text style={styles.catCardTitle}>{cat.title}</Text>
                      <Text style={styles.catCardSub} numberOfLines={2}>
                        {cat.subtitle}
                      </Text>

                      <View style={styles.catCardFooter}>
                        <View>
                          <Text style={styles.catCardCount}>{count} spots</Text>
                          <View style={styles.catArrowCircle}>
                            <Ionicons
                              name="arrow-forward"
                              size={12}
                              color={Colors.textOnYellow}
                            />
                          </View>
                        </View>
                        {/* Whole, uncropped Real 3D Minion inside each category card */}
                        <CategoryMinion categoryId={cat.id} />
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
    </TransitionScreen>
  );
};

const styles = StyleSheet.create({
  homeScroll: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  homeScrollContent: {
    position: 'relative',
    paddingBottom: 110,
  },
  exploreTopWash: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 310,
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
    fontSize: 27,
    fontWeight: '900',
    color: Colors.textPrimary,
    letterSpacing: -0.5,
  },
  iloiloPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: Colors.neonYellow,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  iloiloPillText: {
    color: Colors.textOnYellow,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  brandSubtitle: {
    color: Colors.textSecondary,
    fontSize: 12.5,
    marginTop: 2,
  },
  gfSwitchBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.bgCard,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  gfSwitchBtnActive: {
    backgroundColor: Colors.gfSafeBg,
    borderColor: Colors.gfSafeBorder,
  },
  sistersCard: {
    borderRadius: 26,
    backgroundColor: Colors.bgCard,
    borderWidth: 1.8,
    borderColor: Colors.neonYellowBorder,
    overflow: 'hidden',
    ...Shadows.neonSoft,
  },
  heroSceneGradient: {
    paddingHorizontal: 10,
    paddingTop: 8,
    paddingBottom: 4,
  },
  sistersBadgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  sistersPill: {
    color: Colors.neonYellowSoft,
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  sistersFluffy: {
    color: Colors.edithStripe,
    fontSize: 11.5,
    fontWeight: '700',
    fontStyle: 'italic',
  },
  sistersFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 15,
    paddingVertical: 13,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: 'rgba(224, 178, 12, 0.22)',
  },
  sistersHeadline: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontWeight: '800',
  },
  sistersSub: {
    color: Colors.textSecondary,
    fontSize: 11.5,
    marginTop: 2,
  },
  surpriseBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.neonYellow,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
  },
  surpriseBtnText: {
    color: Colors.textOnYellow,
    fontSize: 12.5,
    fontWeight: '900',
  },
  searchOuter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchStrap: {
    width: 8,
    height: 16,
    backgroundColor: '#2B2820',
    borderRadius: 3,
  },
  searchWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.bgCard,
    borderRadius: 22,
    borderWidth: 2.6,
    borderColor: '#AEB6C4',
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  searchInput: {
    flex: 1,
    color: Colors.textPrimary,
    fontSize: 14,
    padding: 0,
  },
  catGridHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: 12,
  },
  sectionHeading: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: '800',
  },
  catGridHint: {
    color: Colors.neonYellowSoft,
    fontSize: 12,
    fontWeight: '600',
  },
  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'stretch',
    rowGap: 12,
  },
  catGridCell: {
    width: '48.2%',
  },
  catCard: {
    flex: 1,
    backgroundColor: Colors.bgCard,
    borderRadius: 22,
    paddingHorizontal: 13,
    paddingTop: 13,
    paddingBottom: 10,
    borderWidth: 1.6,
    borderColor: Colors.neonYellowBorder,
    minHeight: 196,
    justifyContent: 'space-between',
    ...Shadows.card,
  },
  catCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  goggleIconWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  goggleIconStrap: {
    width: 5,
    height: 9,
    backgroundColor: '#2B2820',
    borderRadius: 2,
  },
  catIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.denimSoft,
    borderWidth: 3,
    borderColor: '#AEB6C4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  catCardTitle: {
    color: Colors.textPrimary,
    fontSize: 15.5,
    fontWeight: '900',
    marginBottom: 3,
  },
  catCardSub: {
    color: Colors.textSecondary,
    fontSize: 11.2,
    lineHeight: 15.5,
  },
  catCardFooter: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  catCardCount: {
    color: Colors.neonYellowSoft,
    fontSize: 12,
    fontWeight: '800',
    marginBottom: 6,
  },
  catArrowCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.neonYellow,
    borderWidth: 1.2,
    borderColor: '#2B2820',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  searchResultsWrap: {
    gap: 10,
  },
  emptySearchText: {
    color: Colors.textMuted,
    fontSize: 13.5,
    textAlign: 'center',
    paddingVertical: 20,
  },
  searchResultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgCard,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  searchResultName: {
    color: Colors.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  searchResultMeta: {
    color: Colors.neonYellowSoft,
    fontSize: 12,
    marginTop: 2,
  },
  // Category List View
  catHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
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
    backgroundColor: Colors.neonYellow,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
  },
  addMiniBtnText: {
    color: Colors.textOnYellow,
    fontSize: 11.5,
    fontWeight: '900',
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.bgCard,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.neonYellowBorder,
  },
  backBtnText: {
    color: Colors.textPrimary,
    fontSize: 13.5,
    fontWeight: '800',
  },
  countPill: {
    backgroundColor: Colors.neonYellowDim,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.neonYellowBorder,
  },
  countPillText: {
    color: Colors.textPrimary,
    fontSize: 12,
    fontWeight: '800',
  },
  catListContent: {
    paddingHorizontal: 18,
    paddingBottom: 110,
    gap: 14,
  },
  catBanner: {
    flexDirection: 'column',
    gap: 12,
    padding: 15,
    borderRadius: 22,
    borderWidth: 1.4,
    borderColor: Colors.neonYellowBorder,
    ...Shadows.card,
  },
  catBannerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  catBannerRollRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingTop: 11,
    borderTopWidth: 1,
    borderTopColor: 'rgba(196, 152, 0, 0.24)',
  },
  catRollHeadline: {
    color: Colors.textPrimary,
    fontSize: 13.5,
    fontWeight: '800',
  },
  catRollSub: {
    color: Colors.textSecondary,
    fontSize: 11.5,
    marginTop: 1,
  },
  catRollBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.neonYellow,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1.2,
    borderColor: 'rgba(154, 116, 0, 0.35)',
    ...Shadows.card,
  },
  catRollBtnText: {
    color: Colors.textOnYellow,
    fontSize: 12.5,
    fontWeight: '900',
  },
  catBannerTitle: {
    color: Colors.textPrimary,
    fontSize: 22,
    fontWeight: '900',
  },
  catBannerQuote: {
    color: Colors.edithStripe,
    fontSize: 12.5,
    fontWeight: '700',
    marginTop: 2,
  },
  catBannerSub: {
    color: Colors.textSecondary,
    fontSize: 12,
    marginTop: 3,
  },
  restoList: {
    gap: 12,
  },
  restoCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    ...Shadows.card,
  },
  restoCardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  restoCardTopMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  restoCardDistrict: {
    color: Colors.neonYellowSoft,
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  restoCardTier: {
    color: Colors.textMuted,
    fontSize: 11.5,
    fontWeight: '700',
  },
  restoCardName: {
    color: Colors.textPrimary,
    fontSize: 17.5,
    fontWeight: '800',
  },
  restoCardTagline: {
    color: Colors.textSecondary,
    fontSize: 12.5,
    lineHeight: 18,
    marginTop: 6,
  },
  restoCardDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 11,
  },
  restoCardBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  restoThumb: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.neonYellowBorder,
    backgroundColor: Colors.bgElevated,
  },
  bestPreviewLabel: {
    color: Colors.neonYellowSoft,
    fontSize: 9.5,
    fontWeight: '900',
    letterSpacing: 0.7,
  },
  bestPreviewName: {
    color: Colors.textPrimary,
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
    backgroundColor: Colors.spicyBg,
    borderColor: Colors.spicyBorder,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  spicyCountText: {
    color: Colors.spicy,
    fontSize: 11,
    fontWeight: '800',
  },
  shrimpCountBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF0E6',
    borderColor: 'rgba(234, 88, 12, 0.38)',
    borderWidth: 1,
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 999,
  },
  shrimpCountText: {
    color: '#C2410C',
    fontSize: 11,
    fontWeight: '800',
  },
  // Restaurant Detail View
  detailTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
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
    backgroundColor: Colors.neonYellow,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 14,
  },
  logAteBtnText: {
    color: Colors.textOnYellow,
    fontSize: 12.5,
    fontWeight: '900',
  },
  detailContent: {
    paddingHorizontal: 18,
    paddingBottom: 115,
    gap: 20,
  },
  restoHeroCard: {
    borderRadius: 24,
    padding: 18,
    borderWidth: 1.3,
    borderColor: Colors.neonYellowBorder,
    gap: 10,
    ...Shadows.neonSoft,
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
    backgroundColor: Colors.neonYellowDim,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.neonYellowBorder,
  },
  districtTagText: {
    color: Colors.textPrimary,
    fontSize: 11.5,
    fontWeight: '800',
  },
  priceTierBadge: {
    color: Colors.neonYellowSoft,
    fontSize: 14,
    fontWeight: '900',
  },
  restoHeroTitle: {
    color: Colors.textPrimary,
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: -0.3,
  },
  restoHeroTagline: {
    color: Colors.textSecondary,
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
    color: Colors.textMuted,
    fontSize: 12.5,
    flex: 1,
  },
  gfTipBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.gfSafeBg,
    borderColor: Colors.gfSafeBorder,
    borderWidth: 1,
    borderRadius: 16,
    padding: 12,
    marginTop: 4,
  },
  gfTipHeading: {
    color: Colors.gfSafe,
    fontSize: 11.5,
    fontWeight: '800',
    marginBottom: 2,
  },
  gfTipText: {
    color: Colors.textPrimary,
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
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: '800',
  },
  bestSellerScroll: {
    gap: 12,
    paddingRight: 10,
  },
  bestSellerCard: {
    width: 232,
    backgroundColor: Colors.bgCard,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1.4,
    borderColor: Colors.neonYellowBorder,
    ...Shadows.card,
  },
  bestSellerImgWrap: {
    width: '100%',
    height: 128,
    position: 'relative',
    backgroundColor: Colors.bgElevated,
  },
  bestSellerImg: {
    width: '100%',
    height: '100%',
  },
  bestSellerImgOverlay: {
    position: 'absolute',
    top: 8,
    left: 8,
    right: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bestSellerPriceChip: {
    backgroundColor: 'rgba(18, 18, 23, 0.85)',
    borderColor: Colors.neonYellowBorder,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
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
    backgroundColor: Colors.neonYellowDim,
    borderWidth: 1,
    borderColor: Colors.neonYellowBorder,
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
    backgroundColor: Colors.bgElevated,
    borderColor: Colors.borderLight,
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 10,
  },
  dishMiniBtnText: {
    color: Colors.neonYellowSoft,
    fontSize: 11,
    fontWeight: '700',
  },
  dishMiniBtnMuted: {
    color: Colors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
  },
  bestSellerCrown: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.neonYellow,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  bestSellerCrownText: {
    color: Colors.textOnYellow,
    fontSize: 9.5,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  bestSellerPrice: {
    color: Colors.neonYellowSoft,
    fontSize: 13.5,
    fontWeight: '900',
  },
  bestSellerName: {
    color: Colors.textPrimary,
    fontSize: 14.5,
    fontWeight: '800',
    marginBottom: 4,
  },
  bestSellerDesc: {
    color: Colors.textSecondary,
    fontSize: 12,
    lineHeight: 16.5,
  },
  filterPillsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterPill: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: Colors.bgCard,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  filterPillActive: {
    backgroundColor: Colors.neonYellow,
    borderColor: Colors.neonYellow,
  },
  filterPillText: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
  },
  filterPillTextActive: {
    color: Colors.textOnYellow,
    fontWeight: '900',
  },
  menuList: {
    gap: 11,
  },
  menuCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: 18,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  menuCardRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  menuPhoto: {
    width: 86,
    height: 86,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.neonYellowBorder,
    backgroundColor: Colors.bgElevated,
  },
  menuCardBestSeller: {
    borderColor: Colors.neonYellowBorder,
  },
  menuCardSpicyTint: {
    borderColor: Colors.spicyBorder,
  },
  menuTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  menuTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  menuName: {
    color: Colors.textPrimary,
    fontSize: 15.5,
    fontWeight: '800',
  },
  bestSellerMiniTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: Colors.neonYellow,
    alignSelf: 'flex-start',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
    marginTop: 5,
  },
  bestSellerMiniTagText: {
    color: Colors.textOnYellow,
    fontSize: 9.5,
    fontWeight: '900',
  },
  pricePill: {
    backgroundColor: Colors.neonYellowDim,
    borderColor: Colors.neonYellowBorder,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  priceText: {
    color: Colors.textPrimary,
    fontSize: 13.5,
    fontWeight: '900',
  },
  menuDesc: {
    color: Colors.textSecondary,
    fontSize: 13,
    lineHeight: 18.5,
  },
  menuFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 2,
  },
  spiceNoteText: {
    color: Colors.textMuted,
    fontSize: 11.5,
    fontStyle: 'italic',
    flexShrink: 1,
  },
});
