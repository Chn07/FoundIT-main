import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Dimensions } from 'react-native';
import { useFonts, Poppins_400Regular, Poppins_600SemiBold } from '@expo-google-fonts/poppins';
import { ActivityIndicator } from 'react-native';
const width = Dimensions.get('window').width;
export default function GetStartedScreen() {
  const router = useRouter();
  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_600SemiBold,
  });

  if (!fontsLoaded) {
    return <ActivityIndicator style={{ flex: 1 }} />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.logoContainer}>
        <Image
        source={require('@/assets/images/LogoNative.png')}
         style={styles.logo}
        contentFit="contain"
        />
      </View>

<View style={styles.card}>
   <View style={styles.cardContent}>
         <Text style={styles.title}>Description</Text>

     <Text style={styles.description}>
    FoundIT is a smart lost-and-found 
    mobile application designed to help 
    reunite lost items with their rightful 
    owners. The system allows individuals 
    who have lost an item and those who 
    have found one to submit photos and 
    details to help match items efficiently.
       </Text>

<TouchableOpacity
  style={styles.button}
  onPress={() => router.replace('/login')}
>
  <Text style={styles.buttonText}>Get Started →</Text>
</TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
container: {
  flex: 1,
  backgroundColor: '#F5F5F5',
  
},

logoContainer: {
  flex: 1.2,             
  alignItems: 'center',
  justifyContent: 'center',
  marginLeft: 15,
},
logo: {
  width: width * 1.3,  
  height: width * 1.1,  
},
card: {
  backgroundColor: '#5A0E07',
  borderTopLeftRadius: 90,
  borderTopRightRadius: 90,
  paddingHorizontal: 30,
  paddingTop: 30,
  paddingBottom: 70,   
},
  cardContent: {
    alignItems: 'center',
  },

title: {
  fontSize: 22,
  fontFamily: 'Poppins_600SemiBold',
  color: '#FFFFFF',
  marginBottom: 20,
  letterSpacing: 1,
},

description: {
  fontSize: 16,
  fontFamily: 'Poppins_400Regular',
  color: '#FFFFFF',
  textAlign: 'center',
  lineHeight: 26,
  marginBottom: 40,
},


  button: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 25,
  },

buttonText: {
  color: '#5A0E07',
  fontFamily: 'Poppins_600SemiBold',
  fontSize: 16,
},
});