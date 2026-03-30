import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { db } from '@/firebase';
import { collection, addDoc, Timestamp } from 'firebase/firestore';

export default function ReportLost() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Step 1 - Image & Owner Info
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  // Step 2 - Item & Location Info
  const [itemName, setItemName] = useState('');
  const [category, setCategory] = useState('');
  const [color, setColor] = useState('');
  const [distinctiveFeatures, setDistinctiveFeatures] = useState('');
  const [lastSeenLocation, setLastSeenLocation] = useState('');
  const [timeAndDate, setTimeAndDate] = useState('');
  const [additionalNotes, setAdditionalNotes] = useState('');

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission required', 'Please allow access to your photo library.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (!result.canceled && result.assets.length > 0) {
      setImageUri(result.assets[0].uri);
    }
  };

  const handleNext = () => {
    if (!firstName.trim() || !lastName.trim() || !email.trim() || !phone.trim()) {
      Alert.alert('Missing Info', 'Please fill in all owner information fields.');
      return;
    }
    setStep(2);
  };

  const handleSubmit = async () => {
    if (!itemName.trim() || !category.trim() || !lastSeenLocation.trim()) {
      Alert.alert('Missing Info', 'Please fill in the item name, category, and last seen location.');
      return;
    }

    setLoading(true);
    try {
      const userEmail = await AsyncStorage.getItem('email');
      await addDoc(collection(db, 'lostItems'), {
        imageUri: imageUri || '',
        firstName,
        lastName,
        email,
        phone,
        itemName,
        category,
        color,
        distinctiveFeatures,
        lastSeenLocation,
        timeAndDate,
        additionalNotes,
        status: 'Waiting for match',
        reportedBy: userEmail || '',
        createdAt: Timestamp.now(),
      });

      Alert.alert('Success', 'Your lost item report has been submitted.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error) {
      console.log(error);
      Alert.alert('Error', 'Failed to submit report. Please try again.');
    }
    setLoading(false);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => (step === 2 ? setStep(1) : router.back())}>
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
        </View>

        <View style={styles.titleBadge}>
          <Text style={styles.titleText}>Register your missing Item</Text>
        </View>

        {step === 1 ? (
          /* ===== STEP 1: Image + Owner Info ===== */
          <View>
            {/* Image Upload */}
            <TouchableOpacity style={styles.imageUpload} onPress={pickImage}>
              {imageUri ? (
                <Image source={{ uri: imageUri }} style={styles.uploadedImage} />
              ) : (
                <View style={styles.imagePlaceholder}>
                  <Ionicons name="image-outline" size={48} color="#999" />
                  <Text style={styles.imagePlaceholderText}>
                    Drag an image here{'\n'}or upload a file
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            <Text style={styles.sectionTitle}>Owner's Information</Text>

            <TextInput
              style={styles.input}
              placeholder="First Name"
              placeholderTextColor="#999"
              value={firstName}
              onChangeText={setFirstName}
            />
            <TextInput
              style={styles.input}
              placeholder="Last Name"
              placeholderTextColor="#999"
              value={lastName}
              onChangeText={setLastName}
            />
            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor="#999"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <TextInput
              style={styles.input}
              placeholder="Phone Number"
              placeholderTextColor="#999"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
            />

            <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
              <Text style={styles.nextButtonText}>Next</Text>
            </TouchableOpacity>
          </View>
        ) : (
          /* ===== STEP 2: Item Info + Location ===== */
          <View>
            <Text style={styles.sectionTitle}>Item Information</Text>

            <TextInput
              style={styles.input}
              placeholder="What item was lost?"
              placeholderTextColor="#999"
              value={itemName}
              onChangeText={setItemName}
            />
            <TextInput
              style={styles.input}
              placeholder="Category"
              placeholderTextColor="#999"
              value={category}
              onChangeText={setCategory}
            />
            <TextInput
              style={styles.input}
              placeholder="Color"
              placeholderTextColor="#999"
              value={color}
              onChangeText={setColor}
            />
            <TextInput
              style={styles.input}
              placeholder="Distinctive Features"
              placeholderTextColor="#999"
              value={distinctiveFeatures}
              onChangeText={setDistinctiveFeatures}
            />

            <Text style={styles.sectionTitle}>Where it was last seen</Text>

            <TextInput
              style={styles.input}
              placeholder="Last Seen Location"
              placeholderTextColor="#999"
              value={lastSeenLocation}
              onChangeText={setLastSeenLocation}
            />
            <TextInput
              style={styles.input}
              placeholder="Time and Date"
              placeholderTextColor="#999"
              value={timeAndDate}
              onChangeText={setTimeAndDate}
            />
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Additional Notes"
              placeholderTextColor="#999"
              value={additionalNotes}
              onChangeText={setAdditionalNotes}
              multiline
              numberOfLines={4}
            />

            <TouchableOpacity
              style={styles.submitButton}
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.submitButtonText}>Submit</Text>
              )}
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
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
  header: {
    marginTop: 40,
    marginBottom: 15,
  },
  titleBadge: {
    backgroundColor: '#7A1C1C',
    borderRadius: 25,
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignSelf: 'center',
    marginBottom: 25,
  },
  titleText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  imageUpload: {
    width: '100%',
    height: 180,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderStyle: 'dashed',
    overflow: 'hidden',
    marginBottom: 25,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9F9F9',
  },
  uploadedImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  imagePlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  imagePlaceholderText: {
    color: '#999',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#222',
    marginBottom: 12,
    marginTop: 5,
  },
  input: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: '#333',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E8E8E8',
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  nextButton: {
    backgroundColor: '#7A1C1C',
    borderRadius: 25,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 15,
    width: 140,
  },
  nextButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  submitButton: {
    backgroundColor: '#7A1C1C',
    borderRadius: 25,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 15,
    alignSelf: 'center',
    width: 160,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
