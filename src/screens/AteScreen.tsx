import React, { useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AteMemory } from '../types';
import { Colors, Shadows } from '../theme/colors';
import { useFoodies } from '../context/FoodiesContext';
import {
  HeartButton,
  SpringButton,
  StaggerItem,
  TransitionScreen,
} from '../components/AnimatedPrimitives';
import { FluffyEmptyArt, MinionBadge } from '../components/ThreeSistersArt';

interface AteScreenProps {
  onOpenUpload: () => void;
}

const formatDate = (iso: string) => {
  try {
    return new Date(iso).toLocaleDateString('en-PH', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return 'Recent Date';
  }
};

export const AteScreen: React.FC<AteScreenProps> = ({ onOpenUpload }) => {
  const { ateMemories, toggleFavoriteMemory, deleteAteMemory } = useFoodies();
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [selectedMemory, setSelectedMemory] = useState<AteMemory | null>(null);

  const displayed = onlyFavs
    ? ateMemories.filter((m) => m.isFavorite)
    : ateMemories;

  const confirmDelete = (memory: AteMemory) => {
    Alert.alert(
      'Delete Memory?',
      `Remove your photo from ${memory.restaurantName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteAteMemory(memory.id);
            setSelectedMemory(null);
          },
        },
      ]
    );
  };

  const renderVerdictBadge = (verdict: AteMemory['spicyVerdict']) => {
    if (verdict === 'gf-safe') {
      return (
        <View style={[styles.verdictPill, { backgroundColor: Colors.gfSafeBg, borderColor: Colors.gfSafeBorder }]}>
          <Text style={[styles.verdictText, { color: Colors.gfSafe }]}>Not Spicy</Text>
        </View>
      );
    }
    if (verdict === 'mild') {
      return (
        <View style={[styles.verdictPill, { backgroundColor: Colors.mildSpiceBg, borderColor: Colors.mildSpiceBorder }]}>
          <Text style={[styles.verdictText, { color: Colors.mildSpice }]}>Mildly Spicy</Text>
        </View>
      );
    }
    return (
      <View style={[styles.verdictPill, { backgroundColor: Colors.spicyBg, borderColor: Colors.spicyBorder }]}>
        <Text style={[styles.verdictText, { color: Colors.spicy }]}>Spicy</Text>
      </View>
    );
  };

  return (
    <TransitionScreen transitionKey="tab-ate" direction="up">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <MinionBadge size={46} variant="hungry" />
            <View>
              <Text style={styles.title}>Ate!</Text>
              <Text style={styles.subtitle}>
                Our Iloilo food photo diary ({ateMemories.length})
              </Text>
            </View>
          </View>

          <SpringButton onPress={onOpenUpload} style={styles.uploadBtn}>
            <Ionicons name="add" size={18} color={Colors.textOnYellow} />
            <Text style={styles.uploadBtnText}>Upload</Text>
          </SpringButton>
        </View>

        {/* All vs Favorite Ate! Filter */}
        <View style={styles.filterBar}>
          <SpringButton
            onPress={() => setOnlyFavs(false)}
            style={[styles.filterTab, !onlyFavs && styles.filterTabActive]}
          >
            <Text
              style={[
                styles.filterTabText,
                !onlyFavs && styles.filterTabTextActive,
              ]}
            >
              All Ate! ({ateMemories.length})
            </Text>
          </SpringButton>
          <SpringButton
            onPress={() => setOnlyFavs(true)}
            style={[styles.filterTab, onlyFavs && styles.filterTabActive]}
          >
            <Ionicons
              name="heart"
              size={13}
              color={onlyFavs ? Colors.textOnYellow : Colors.heart}
            />
            <Text
              style={[
                styles.filterTabText,
                onlyFavs && styles.filterTabTextActive,
              ]}
            >
              Favorites ({ateMemories.filter((m) => m.isFavorite).length})
            </Text>
          </SpringButton>
        </View>

        {/* Empty State or Photo Gallery */}
        {displayed.length === 0 ? (
          <View style={styles.emptyCard}>
            <FluffyEmptyArt />
            <Text style={styles.emptyTitle}>
              {onlyFavs ? 'No Favorite Ate! Photos Yet' : 'Your Ate! Diary is Ready!'}
            </Text>
            <Text style={styles.emptyDesc}>
              {onlyFavs
                ? 'Tap the heart button on any food date photo to save it as a favorite memory!'
                : 'Snap photos of your Iloilo cafe dates, batchoy bowls, or samgyup nights and save them right here in Ate!'}
            </Text>
            {!onlyFavs && (
              <SpringButton onPress={onOpenUpload} style={styles.emptyUploadBtn}>
                <Ionicons name="camera" size={18} color={Colors.textOnYellow} />
                <Text style={styles.emptyUploadBtnText}>Upload First Food Photo</Text>
              </SpringButton>
            )}
          </View>
        ) : (
          <View style={styles.galleryList}>
            {displayed.map((mem, idx) => (
              <StaggerItem key={mem.id} index={idx}>
                <SpringButton
                  onPress={() => setSelectedMemory(mem)}
                  style={styles.memoryCard}
                  scaleTo={0.98}
                >
                  <View style={styles.photoWrap}>
                    <Image source={{ uri: mem.photoUri }} style={styles.photo} />
                    <View style={styles.photoOverlayTop}>
                      <View style={styles.dateBadge}>
                        <Text style={styles.dateBadgeText}>
                          {formatDate(mem.dateIso)}
                        </Text>
                      </View>
                      <HeartButton
                        isFavorite={mem.isFavorite}
                        onToggle={() => toggleFavoriteMemory(mem.id)}
                        size={19}
                      />
                    </View>
                  </View>

                  <View style={styles.memoryBody}>
                    <View style={styles.memoryTitleRow}>
                      <Text style={styles.memoryResto} numberOfLines={1}>
                        {mem.restaurantName}
                      </Text>
                      <View style={styles.starsMini}>
                        <Ionicons name="star" size={13} color={Colors.neonYellow} />
                        <Text style={styles.starsMiniText}>{mem.rating}.0</Text>
                      </View>
                    </View>

                    <Text style={styles.memoryDish}>{mem.dishOrdered}</Text>
                    <Text style={styles.memoryCaption} numberOfLines={2}>
                      "{mem.caption}"
                    </Text>

                    <View style={styles.memoryBottomRow}>
                      {renderVerdictBadge(mem.spicyVerdict)}
                      {mem.categoryLabel ? (
                        <Text style={styles.memoryCat}>{mem.categoryLabel}</Text>
                      ) : null}
                    </View>
                  </View>
                </SpringButton>
              </StaggerItem>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Memory Detail Modal */}
      <Modal
        visible={Boolean(selectedMemory)}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedMemory(null)}
      >
        {selectedMemory && (
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              <Image
                source={{ uri: selectedMemory.photoUri }}
                style={styles.modalPhoto}
              />
              <View style={styles.modalInfo}>
                <View style={styles.modalTopRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.modalResto}>
                      {selectedMemory.restaurantName}
                    </Text>
                    <Text style={styles.modalDate}>
                      {formatDate(selectedMemory.dateIso)}
                    </Text>
                  </View>
                  <HeartButton
                    isFavorite={
                      ateMemories.find((m) => m.id === selectedMemory.id)
                        ?.isFavorite ?? selectedMemory.isFavorite
                    }
                    onToggle={() => toggleFavoriteMemory(selectedMemory.id)}
                    size={21}
                  />
                </View>

                <Text style={styles.modalDish}>{selectedMemory.dishOrdered}</Text>
                <Text style={styles.modalCaption}>"{selectedMemory.caption}"</Text>

                <View style={styles.modalActions}>
                  <SpringButton
                    onPress={() => confirmDelete(selectedMemory)}
                    style={styles.deleteBtn}
                  >
                    <Ionicons name="trash-outline" size={16} color={Colors.spicy} />
                    <Text style={styles.deleteBtnText}>Delete</Text>
                  </SpringButton>
                  <SpringButton
                    onPress={() => setSelectedMemory(null)}
                    style={styles.doneBtn}
                  >
                    <Text style={styles.doneBtnText}>Close</Text>
                  </SpringButton>
                </View>
              </View>
            </View>
          </View>
        )}
      </Modal>
    </TransitionScreen>
  );
};

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 115,
    gap: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: 28,
    fontWeight: '900',
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: 12.5,
  },
  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.neonYellow,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 15,
    ...Shadows.neonSoft,
  },
  uploadBtnText: {
    color: Colors.textOnYellow,
    fontSize: 13.5,
    fontWeight: '900',
  },
  filterBar: {
    flexDirection: 'row',
    backgroundColor: Colors.bgElevated,
    borderRadius: 16,
    padding: 4,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    gap: 6,
  },
  filterTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
  },
  filterTabActive: {
    backgroundColor: Colors.neonYellow,
  },
  filterTabText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontWeight: '700',
  },
  filterTabTextActive: {
    color: Colors.textOnYellow,
    fontWeight: '900',
  },
  emptyCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: 24,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1.2,
    borderColor: Colors.neonYellowBorder,
    gap: 10,
    marginTop: 8,
  },
  emptyTitle: {
    color: Colors.textPrimary,
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
  },
  emptyDesc: {
    color: Colors.textSecondary,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  emptyUploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.neonYellow,
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: 16,
    marginTop: 6,
    ...Shadows.neonSoft,
  },
  emptyUploadBtnText: {
    color: Colors.textOnYellow,
    fontSize: 14,
    fontWeight: '900',
  },
  galleryList: {
    gap: 16,
  },
  memoryCard: {
    backgroundColor: Colors.bgCard,
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 1.2,
    borderColor: Colors.neonYellowBorder,
    ...Shadows.card,
  },
  photoWrap: {
    position: 'relative',
  },
  photo: {
    width: '100%',
    height: 220,
    resizeMode: 'cover',
  },
  photoOverlayTop: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateBadge: {
    backgroundColor: 'rgba(18, 18, 23, 0.78)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  dateBadgeText: {
    color: Colors.textPrimary,
    fontSize: 11.5,
    fontWeight: '700',
  },
  memoryBody: {
    padding: 15,
    gap: 6,
  },
  memoryTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  memoryResto: {
    color: Colors.textPrimary,
    fontSize: 17,
    fontWeight: '800',
    flex: 1,
  },
  starsMini: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.neonYellowDim,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  starsMiniText: {
    color: Colors.textPrimary,
    fontSize: 12,
    fontWeight: '800',
  },
  memoryDish: {
    color: Colors.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  memoryCaption: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontStyle: 'italic',
    lineHeight: 18,
  },
  memoryBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  verdictPill: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  verdictText: {
    fontSize: 11,
    fontWeight: '800',
  },
  memoryCat: {
    color: Colors.textMuted,
    fontSize: 11.5,
    fontWeight: '600',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(6, 6, 10, 0.85)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: Colors.bgModal,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: Colors.neonYellowBorder,
  },
  modalPhoto: {
    width: '100%',
    height: 280,
    resizeMode: 'cover',
  },
  modalInfo: {
    padding: 18,
    gap: 8,
  },
  modalTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  modalResto: {
    color: Colors.textPrimary,
    fontSize: 19,
    fontWeight: '900',
  },
  modalDate: {
    color: Colors.textMuted,
    fontSize: 12,
  },
  modalDish: {
    color: Colors.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  modalCaption: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontStyle: 'italic',
    lineHeight: 20,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.spicyBg,
    borderColor: Colors.spicyBorder,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  deleteBtnText: {
    color: Colors.spicy,
    fontSize: 13,
    fontWeight: '800',
  },
  doneBtn: {
    backgroundColor: Colors.neonYellow,
    paddingHorizontal: 22,
    paddingVertical: 10,
    borderRadius: 12,
  },
  doneBtnText: {
    color: Colors.textOnYellow,
    fontSize: 13.5,
    fontWeight: '900',
  },
});
