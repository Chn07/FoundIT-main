import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback } from 'react';
import { db } from '@/firebase';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';

type ReportItem = {
  id: string;
  itemName: string;
  status: string;
  imageUri?: string;
  type: 'lost' | 'found';
};

export default function Dashboard() {
  const router = useRouter();
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [username, setUsername] = useState('');
  const [recentReports, setRecentReports] = useState<ReportItem[]>([]);

  const handleNotificationPress = () => {
    Alert.alert('Notifications', 'No new notifications.');
  };

  const goReportLost = () => {
    router.push('/report-lost');
  };

  const goRegisterFound = () => {
    router.push('/register-found');
  };

  const goMatches = () => {
    router.push('/view-matches');
  };

  useFocusEffect(
    useCallback(() => {
      const loadData = async () => {
        const storedName = await AsyncStorage.getItem('username');
        const storedImage = await AsyncStorage.getItem('profileImage');
        const storedEmail = await AsyncStorage.getItem('email');

        if (storedName) setUsername(storedName);
        if (storedImage) setProfileImage(storedImage);

        if (storedEmail) {
          try {
            const reports: ReportItem[] = [];

            const lostQuery = query(
              collection(db, 'lostItems'),
              where('reportedBy', '==', storedEmail)
            );
            const lostSnapshot = await getDocs(lostQuery);
            lostSnapshot.docs.forEach((doc) => {
              const data = doc.data();
              reports.push({
                id: doc.id,
                itemName: data.itemName || 'Lost Item',
                status: data.status || 'Waiting for match',
                imageUri: data.imageUri || '',
                type: 'lost',
              });
            });

            const foundQuery = query(
              collection(db, 'foundItems'),
              where('reportedBy', '==', storedEmail)
            );
            const foundSnapshot = await getDocs(foundQuery);
            foundSnapshot.docs.forEach((doc) => {
              const data = doc.data();
              reports.push({
                id: doc.id,
                itemName: data.itemName || 'Found Item',
                status: data.status || 'Pending verification',
                imageUri: data.imageUri || '',
                type: 'found',
              });
            });

            setRecentReports(reports.slice(0, 10));
          } catch (error) {
            console.log('Error loading reports:', error);
          }
        }
      };

      loadData();
    }, [])
  );

  return (
    <ScrollView
      style={styles.scrollContainer}
      contentContainerStyle={[styles.contentContainer, { paddingBottom: 120 }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Image
              source={
                profileImage
                  ? { uri: profileImage }
                  : require('@/assets/images/avatars.png')
              }
              style={styles.avatar}
            />
            <View style={styles.headerTextContainer}>
              <Text style={styles.welcome}>Welcome back</Text>
              <Text style={styles.user}>{username} 👋</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.notificationButton}
            onPress={handleNotificationPress}
          >
            <Ionicons name="notifications-outline" size={22} color="#fff" />
          </TouchableOpacity>
        </View>

        <Text style={styles.subtitle}>
          Manage your lost and found items easily.
        </Text>

        {/* Quick Action Card */}
        <View style={styles.card}>
          <TouchableOpacity style={styles.cardButton} onPress={goReportLost}>
            <Ionicons name="alert-circle-outline" size={22} color="#fff" />
            <View>
              <Text style={styles.cardTitle}>Report Lost Item</Text>
              <Text style={styles.cardDesc}>Submit details about your lost item</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.cardButton} onPress={goRegisterFound}>
            <Ionicons name="search-outline" size={22} color="#fff" />
            <View>
              <Text style={styles.cardTitle}>Register Found Item</Text>
              <Text style={styles.cardDesc}>Add an item you have found</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.cardButton} onPress={goMatches}>
            <Ionicons name="checkmark-circle-outline" size={22} color="#fff" />
            <View>
              <Text style={styles.cardTitle}>View Matches</Text>
              <Text style={styles.cardDesc}>Check if your lost item was found</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Recent Reports */}
        <Text style={styles.section}>Recent Reports</Text>

        {recentReports.length > 0 ? (
          recentReports.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.report}
              onPress={() => {
                if (item.type === 'lost') {
                  router.push('/view-matches');
                }
              }}
            >
              {item.imageUri ? (
                <Image source={{ uri: item.imageUri }} style={styles.reportImage} />
              ) : (
                <View style={[styles.reportImage, styles.reportImagePlaceholder]}>
                  <Ionicons
                    name={item.type === 'lost' ? 'alert-circle-outline' : 'checkmark-circle-outline'}
                    size={28}
                    color="#999"
                  />
                </View>
              )}
              <View style={styles.reportInfo}>
                <Text style={styles.reportTitle}>{item.itemName}</Text>
                <Text style={styles.reportStatus}>{item.status}</Text>
              </View>
              <View
                style={[
                  styles.reportTypeBadge,
                  { backgroundColor: item.type === 'lost' ? '#FFF3E0' : '#E8F5E9' },
                ]}
              >
                <Text
                  style={[
                    styles.reportTypeText,
                    { color: item.type === 'lost' ? '#E65100' : '#2E7D32' },
                  ]}
                >
                  {item.type === 'lost' ? 'Lost' : 'Found'}
                </Text>
              </View>
            </TouchableOpacity>
          ))
        ) : (
          <>
            {/* Fallback static reports when no Firestore data */}
            <View style={styles.report}>
              <Image
                source={require('@/assets/images/lost_item.jpg')}
                style={styles.reportImage}
              />
              <View style={styles.reportInfo}>
                <Text style={styles.reportTitle}>Lost Wallet</Text>
                <Text style={styles.reportStatus}>Waiting for match</Text>
              </View>
            </View>

            <View style={styles.report}>
              <Image
                source={require('@/assets/images/found_item.jpg')}
                style={styles.reportImage}
              />
              <View style={styles.reportInfo}>
                <Text style={styles.reportTitle}>Found Backpack</Text>
                <Text style={styles.reportStatus}>Pending verification</Text>
              </View>
            </View>

            <View style={styles.report}>
              <Image
                source={require('@/assets/images/ring.jpg')}
                style={styles.reportImage}
              />
              <View style={styles.reportInfo}>
                <Text style={styles.reportTitle}>Lost Ring</Text>
                <Text style={styles.reportStatus}>Reported yesterday</Text>
              </View>
            </View>
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  contentContainer: {
    padding: 20,
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginTop: 40,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 15,
  },
  headerTextContainer: {
    justifyContent: 'center',
  },
  welcome: {
    fontSize: 16,
    color: '#666',
  },
  user: {
    fontSize: 26,
    fontWeight: '700',
    color: '#111',
  },
  notificationButton: {
    padding: 10,
    borderRadius: 50,
    backgroundColor: '#7A1C1C',
    elevation: 3,
    marginTop: 10,
  },
  subtitle: {
    marginTop: 10,
    color: '#444',
    fontSize: 14,
  },
  card: {
    backgroundColor: '#7A1C1C',
    borderRadius: 18,
    padding: 20,
    marginTop: 20,
    elevation: 3,
  },
  cardButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 12,
    gap: 12,
  },
  cardTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  cardDesc: {
    color: '#eee',
    fontSize: 12,
  },
  section: {
    marginTop: 30,
    fontSize: 20,
    fontWeight: '700',
    color: '#111',
  },
  report: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 16,
    marginTop: 15,
    padding: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
  },
  reportImage: {
    width: 90,
    height: 70,
    borderRadius: 10,
    marginRight: 15,
  },
  reportImagePlaceholder: {
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  reportInfo: {
    flex: 1,
  },
  reportTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111',
  },
  reportStatus: {
    fontSize: 12,
    color: '#777',
    marginTop: 2,
  },
  reportTypeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  reportTypeText: {
    fontSize: 11,
    fontWeight: '600',
  },
});
