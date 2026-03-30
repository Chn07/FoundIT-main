import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { db } from '@/firebase';
import { collection, getDocs, query, where, orderBy } from 'firebase/firestore';

type LostItem = {
  id: string;
  itemName: string;
  category: string;
  color: string;
  distinctiveFeatures: string;
  lastSeenLocation: string;
  imageUri: string;
  timeAndDate: string;
};

type FoundItem = {
  id: string;
  itemName: string;
  category: string;
  color: string;
  distinctiveFeatures: string;
  foundLocation: string;
  imageUri: string;
  timeAndDate: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
};

type MatchResult = {
  foundItem: FoundItem;
  score: number;
};

function computeMatchScore(lost: LostItem, found: FoundItem): number {
  let score = 0;
  let totalWeight = 0;

  // Category match (high weight)
  totalWeight += 40;
  if (lost.category && found.category) {
    if (lost.category.toLowerCase().trim() === found.category.toLowerCase().trim()) {
      score += 40;
    } else if (
      lost.category.toLowerCase().includes(found.category.toLowerCase()) ||
      found.category.toLowerCase().includes(lost.category.toLowerCase())
    ) {
      score += 25;
    }
  }

  // Item name similarity (high weight)
  totalWeight += 30;
  if (lost.itemName && found.itemName) {
    const lostWords = lost.itemName.toLowerCase().split(/\s+/);
    const foundWords = found.itemName.toLowerCase().split(/\s+/);
    const commonWords = lostWords.filter((w) => foundWords.some((fw) => fw.includes(w) || w.includes(fw)));
    if (commonWords.length > 0) {
      score += Math.min(30, (commonWords.length / Math.max(lostWords.length, 1)) * 30);
    }
  }

  // Color match
  totalWeight += 15;
  if (lost.color && found.color) {
    if (lost.color.toLowerCase().trim() === found.color.toLowerCase().trim()) {
      score += 15;
    } else if (
      lost.color.toLowerCase().includes(found.color.toLowerCase()) ||
      found.color.toLowerCase().includes(lost.color.toLowerCase())
    ) {
      score += 10;
    }
  }

  // Location similarity
  totalWeight += 15;
  if (lost.lastSeenLocation && found.foundLocation) {
    const lostLoc = lost.lastSeenLocation.toLowerCase().split(/\s+/);
    const foundLoc = found.foundLocation.toLowerCase().split(/\s+/);
    const commonLoc = lostLoc.filter((w) => foundLoc.some((fw) => fw.includes(w) || w.includes(fw)));
    if (commonLoc.length > 0) {
      score += Math.min(15, (commonLoc.length / Math.max(lostLoc.length, 1)) * 15);
    }
  }

  return totalWeight > 0 ? Math.round((score / totalWeight) * 100) : 0;
}

export default function ViewMatches() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [lostItems, setLostItems] = useState<LostItem[]>([]);
  const [selectedLost, setSelectedLost] = useState<LostItem | null>(null);
  const [matches, setMatches] = useState<MatchResult[]>([]);
  const [detailModal, setDetailModal] = useState<FoundItem | null>(null);

  useEffect(() => {
    loadLostItems();
  }, []);

  const loadLostItems = async () => {
    try {
      const userEmail = await AsyncStorage.getItem('email');
      if (!userEmail) {
        setLoading(false);
        return;
      }
      const q = query(
        collection(db, 'lostItems'),
        where('reportedBy', '==', userEmail)
      );
      const snapshot = await getDocs(q);
      const items: LostItem[] = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as LostItem[];
      setLostItems(items);

      if (items.length > 0) {
        await findMatches(items[0]);
      }
    } catch (error) {
      console.log(error);
      Alert.alert('Error', 'Failed to load your lost items.');
    }
    setLoading(false);
  };

  const findMatches = async (lostItem: LostItem) => {
    setSelectedLost(lostItem);
    try {
      const snapshot = await getDocs(collection(db, 'foundItems'));
      const foundItems: FoundItem[] = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as FoundItem[];

      const results: MatchResult[] = foundItems
        .map((found) => ({
          foundItem: found,
          score: computeMatchScore(lostItem, found),
        }))
        .filter((r) => r.score > 0)
        .sort((a, b) => b.score - a.score);

      setMatches(results);
    } catch (error) {
      console.log(error);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return '#2E7D32';
    if (score >= 50) return '#F57F17';
    return '#C62828';
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#7A1C1C" />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Matching Results</Text>
        <View style={{ width: 24 }} />
      </View>

      {lostItems.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="search-outline" size={64} color="#ccc" />
          <Text style={styles.emptyTitle}>No Lost Items</Text>
          <Text style={styles.emptyDesc}>
            You haven't reported any lost items yet. Report a lost item first to see matching results.
          </Text>
          <TouchableOpacity
            style={styles.reportButton}
            onPress={() => router.push('/report-lost')}
          >
            <Text style={styles.reportButtonText}>Report Lost Item</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          {/* Lost Item Selector (if multiple) */}
          {lostItems.length > 1 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.itemSelector}>
              {lostItems.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.selectorChip,
                    selectedLost?.id === item.id && styles.selectorChipActive,
                  ]}
                  onPress={() => findMatches(item)}
                >
                  <Text
                    style={[
                      styles.selectorChipText,
                      selectedLost?.id === item.id && styles.selectorChipTextActive,
                    ]}
                  >
                    {item.itemName}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}

          <Text style={styles.subtitle}>
            We found possible matches for your item
          </Text>

          {matches.length === 0 ? (
            <View style={styles.noMatches}>
              <Ionicons name="sad-outline" size={48} color="#ccc" />
              <Text style={styles.noMatchesText}>No matches found yet</Text>
              <Text style={styles.noMatchesDesc}>
                We'll keep looking. Check back later.
              </Text>
            </View>
          ) : (
            <>
              {/* Top Match */}
              {matches.length > 0 && (
                <View style={styles.topMatchContainer}>
                  <View style={styles.topMatchBadge}>
                    <Text style={styles.topMatchBadgeText}>
                      Top Match - {matches[0].score}% Match
                    </Text>
                  </View>
                  <View style={styles.topMatchCard}>
                    <View style={styles.topMatchContent}>
                      {matches[0].foundItem.imageUri ? (
                        <Image
                          source={{ uri: matches[0].foundItem.imageUri }}
                          style={styles.topMatchImage}
                        />
                      ) : (
                        <View style={[styles.topMatchImage, styles.noImage]}>
                          <Ionicons name="image-outline" size={30} color="#999" />
                        </View>
                      )}
                      <View style={styles.topMatchInfo}>
                        <Text style={styles.topMatchName}>
                          {matches[0].foundItem.itemName}
                        </Text>
                        <Text style={styles.topMatchDetail}>
                          Category: {matches[0].foundItem.category}
                        </Text>
                        <Text style={styles.topMatchDetail}>
                          Color: {matches[0].foundItem.color || 'N/A'}
                        </Text>
                        <Text style={styles.topMatchDetail}>
                          Location: {matches[0].foundItem.foundLocation}
                        </Text>
                        {matches[0].foundItem.timeAndDate ? (
                          <Text style={styles.topMatchDetail}>
                            Date: {matches[0].foundItem.timeAndDate}
                          </Text>
                        ) : null}
                      </View>
                      <View
                        style={[
                          styles.scoreBadgeLarge,
                          { backgroundColor: getScoreColor(matches[0].score) + '20' },
                        ]}
                      >
                        <Text
                          style={[
                            styles.scoreBadgeLargeText,
                            { color: getScoreColor(matches[0].score) },
                          ]}
                        >
                          {matches[0].score}%
                        </Text>
                      </View>
                    </View>
                    <View style={styles.topMatchActions}>
                      <TouchableOpacity
                        style={styles.viewDetailsButton}
                        onPress={() => setDetailModal(matches[0].foundItem)}
                      >
                        <Text style={styles.viewDetailsText}>View Details</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.contactButton}
                        onPress={() =>
                          Alert.alert(
                            'Contact Owner',
                            `Name: ${matches[0].foundItem.firstName} ${matches[0].foundItem.lastName}\nEmail: ${matches[0].foundItem.email}\nPhone: ${matches[0].foundItem.phone}`
                          )
                        }
                      >
                        <Text style={styles.contactText}>Contact Owner</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              )}

              {/* Other Matches */}
              {matches.length > 1 && (
                <>
                  <Text style={styles.otherMatchesTitle}>Other Matches</Text>
                  {matches.slice(1).map((match, index) => (
                    <View key={index} style={styles.otherMatchCard}>
                      {match.foundItem.imageUri ? (
                        <Image
                          source={{ uri: match.foundItem.imageUri }}
                          style={styles.otherMatchImage}
                        />
                      ) : (
                        <View style={[styles.otherMatchImage, styles.noImage]}>
                          <Ionicons name="image-outline" size={22} color="#999" />
                        </View>
                      )}
                      <View style={styles.otherMatchInfo}>
                        <Text style={styles.otherMatchName}>
                          {match.foundItem.itemName}
                        </Text>
                        <Text style={styles.otherMatchDetail}>
                          Color: {match.foundItem.color || 'N/A'}
                        </Text>
                        <Text style={styles.otherMatchDetail}>
                          Location: {match.foundItem.foundLocation}
                        </Text>
                      </View>
                      <View style={styles.otherMatchRight}>
                        <Text
                          style={[
                            styles.otherMatchScore,
                            { color: getScoreColor(match.score) },
                          ]}
                        >
                          {match.score}%
                        </Text>
                        <TouchableOpacity
                          style={styles.viewButton}
                          onPress={() => setDetailModal(match.foundItem)}
                        >
                          <Text style={styles.viewButtonText}>View</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))}
                </>
              )}

              {/* Submit / Done */}
              <TouchableOpacity
                style={styles.doneButton}
                onPress={() => router.back()}
              >
                <Text style={styles.doneButtonText}>Submit</Text>
              </TouchableOpacity>
            </>
          )}
        </>
      )}

      {/* Detail Modal */}
      <Modal visible={detailModal !== null} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <TouchableOpacity
              style={styles.modalClose}
              onPress={() => setDetailModal(null)}
            >
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>

            {detailModal && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <Text style={styles.modalTitle}>{detailModal.itemName}</Text>

                {detailModal.imageUri ? (
                  <Image
                    source={{ uri: detailModal.imageUri }}
                    style={styles.modalImage}
                  />
                ) : null}

                <View style={styles.modalDetailRow}>
                  <Text style={styles.modalLabel}>Category:</Text>
                  <Text style={styles.modalValue}>{detailModal.category}</Text>
                </View>
                <View style={styles.modalDetailRow}>
                  <Text style={styles.modalLabel}>Color:</Text>
                  <Text style={styles.modalValue}>{detailModal.color || 'N/A'}</Text>
                </View>
                <View style={styles.modalDetailRow}>
                  <Text style={styles.modalLabel}>Features:</Text>
                  <Text style={styles.modalValue}>
                    {detailModal.distinctiveFeatures || 'N/A'}
                  </Text>
                </View>
                <View style={styles.modalDetailRow}>
                  <Text style={styles.modalLabel}>Found At:</Text>
                  <Text style={styles.modalValue}>{detailModal.foundLocation}</Text>
                </View>
                <View style={styles.modalDetailRow}>
                  <Text style={styles.modalLabel}>Date/Time:</Text>
                  <Text style={styles.modalValue}>
                    {detailModal.timeAndDate || 'N/A'}
                  </Text>
                </View>

                <View style={styles.modalDivider} />

                <Text style={styles.modalSectionTitle}>Finder's Contact</Text>
                <View style={styles.modalDetailRow}>
                  <Text style={styles.modalLabel}>Name:</Text>
                  <Text style={styles.modalValue}>
                    {detailModal.firstName} {detailModal.lastName}
                  </Text>
                </View>
                <View style={styles.modalDetailRow}>
                  <Text style={styles.modalLabel}>Email:</Text>
                  <Text style={styles.modalValue}>{detailModal.email}</Text>
                </View>
                <View style={styles.modalDetailRow}>
                  <Text style={styles.modalLabel}>Phone:</Text>
                  <Text style={styles.modalValue}>{detailModal.phone}</Text>
                </View>

                <TouchableOpacity
                  style={styles.modalContactButton}
                  onPress={() => {
                    setDetailModal(null);
                    Alert.alert(
                      'Contact Sent',
                      `You can reach out to ${detailModal.firstName} at ${detailModal.email} or ${detailModal.phone}`
                    );
                  }}
                >
                  <Text style={styles.modalContactText}>Contact Finder</Text>
                </TouchableOpacity>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  header: {
    marginTop: 40,
    marginBottom: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#222',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
  },
  itemSelector: {
    marginBottom: 15,
  },
  selectorChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
    marginRight: 10,
  },
  selectorChipActive: {
    backgroundColor: '#7A1C1C',
  },
  selectorChipText: {
    fontSize: 13,
    color: '#555',
    fontWeight: '500',
  },
  selectorChipTextActive: {
    color: '#fff',
  },
  // Empty State
  emptyState: {
    alignItems: 'center',
    marginTop: 60,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#333',
    marginTop: 15,
  },
  emptyDesc: {
    fontSize: 14,
    color: '#777',
    textAlign: 'center',
    marginTop: 8,
    paddingHorizontal: 30,
  },
  reportButton: {
    backgroundColor: '#7A1C1C',
    borderRadius: 25,
    paddingVertical: 14,
    paddingHorizontal: 30,
    marginTop: 25,
  },
  reportButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  // No matches
  noMatches: {
    alignItems: 'center',
    marginTop: 40,
  },
  noMatchesText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#555',
    marginTop: 12,
  },
  noMatchesDesc: {
    fontSize: 13,
    color: '#888',
    marginTop: 6,
  },
  // Top Match
  topMatchContainer: {
    marginBottom: 20,
  },
  topMatchBadge: {
    backgroundColor: '#7A1C1C',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  topMatchBadgeText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  topMatchCard: {
    backgroundColor: '#FFF',
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    borderWidth: 1,
    borderTopWidth: 0,
    borderColor: '#E0E0E0',
    padding: 15,
  },
  topMatchContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  topMatchImage: {
    width: 70,
    height: 70,
    borderRadius: 12,
    marginRight: 12,
  },
  noImage: {
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  topMatchInfo: {
    flex: 1,
  },
  topMatchName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#222',
    marginBottom: 4,
  },
  topMatchDetail: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  scoreBadgeLarge: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scoreBadgeLargeText: {
    fontSize: 16,
    fontWeight: '800',
  },
  topMatchActions: {
    flexDirection: 'row',
    marginTop: 12,
    gap: 10,
  },
  viewDetailsButton: {
    flex: 1,
    backgroundColor: '#7A1C1C',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  viewDetailsText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  contactButton: {
    flex: 1,
    backgroundColor: '#7A1C1C',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  contactText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  // Other Matches
  otherMatchesTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#222',
    marginBottom: 12,
  },
  otherMatchCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#ECECEC',
  },
  otherMatchImage: {
    width: 55,
    height: 55,
    borderRadius: 10,
    marginRight: 12,
  },
  otherMatchInfo: {
    flex: 1,
  },
  otherMatchName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#222',
  },
  otherMatchDetail: {
    fontSize: 11,
    color: '#777',
  },
  otherMatchRight: {
    alignItems: 'center',
  },
  otherMatchScore: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 6,
  },
  viewButton: {
    backgroundColor: '#7A1C1C',
    borderRadius: 6,
    paddingVertical: 5,
    paddingHorizontal: 14,
  },
  viewButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  doneButton: {
    backgroundColor: '#7A1C1C',
    borderRadius: 25,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 25,
    alignSelf: 'center',
    width: 160,
  },
  doneButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    maxHeight: '80%',
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
  },
  modalClose: {
    alignSelf: 'flex-end',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#222',
    marginBottom: 15,
    textAlign: 'center',
  },
  modalImage: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    marginBottom: 15,
    resizeMode: 'cover',
  },
  modalDetailRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  modalLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#555',
    width: 90,
  },
  modalValue: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  modalDivider: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginVertical: 15,
  },
  modalSectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#222',
    marginBottom: 10,
  },
  modalContactButton: {
    backgroundColor: '#7A1C1C',
    borderRadius: 25,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 10,
  },
  modalContactText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
});
