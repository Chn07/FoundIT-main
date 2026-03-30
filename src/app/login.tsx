import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, Dimensions,
  Modal
} from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { db } from '../firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';

const { width } = Dimensions.get('window');

export default function LoginScreen() {

  const router = useRouter();

  const [passwordVisible, setPasswordVisible] = useState(false);
const [messageColor,setMessageColor] = useState('#e74c3c')
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
const [messageVisible,setMessageVisible] = useState(false)
const [messageTitle,setMessageTitle] = useState('')
const [messageText,setMessageText] = useState('')
const [messageIcon,setMessageIcon] =
useState<keyof typeof Ionicons.glyphMap>('alert-circle')

const showMessage = (
  title: string,
  text: string,
  icon: keyof typeof Ionicons.glyphMap = 'alert-circle',
  color: string = '#e74c3c'
) => {

  setMessageTitle(title)
  setMessageText(text)
  setMessageIcon(icon)
  setMessageColor(color)
  setMessageVisible(true)

}
  const handleLogin = async () => {

    if (!email || !password) {
      showMessage(
  "Missing Information",
  "Please enter email and password",
  "warning",
  "#f39c12"
)
      return;
    }

    try {

      const q = query(
        collection(db, "users"),
        where("email", "==", email)
      );

      const snapshot = await getDocs(q);

      if (snapshot.empty) {
       showMessage(
  "Account Not Found",
  "This email is not registered",
  "person",
  "#e74c3c"
)
        return;
      }

      const userData = snapshot.docs[0].data();

if (userData.password === password) {

showMessage(
"Login Successful",
`Welcome back ${userData.username}!`,
"checkmark-circle",
"#2ecc71"
);

await AsyncStorage.multiSet([
["username", userData.username || "User"],
["email", email],
["isLoggedIn","true"]
]);

setTimeout(()=>{
router.replace('/(tabs)');
},1200);

}else {

       showMessage(
  "Login Failed",
  "Incorrect password",
  "lock-closed",
  "#e74c3c"
)

      }

    } catch (error) {

    showMessage("Error","Something went wrong")
    }

  };

  return (

<KeyboardAvoidingView
  behavior={Platform.OS === 'ios' ? 'padding' :'height'}
  style={styles.container}
>

<ScrollView
  contentContainerStyle={{ flexGrow: 1 }}
  keyboardShouldPersistTaps="handled"
  keyboardDismissMode="on-drag"
  showsVerticalScrollIndicator={false}
>

<View style={styles.content}>

<Text style={styles.welcome}>Welcome back!</Text>

<Image
  source={require('@/assets/images/LogoNative.png')}
  style={styles.logo}
  contentFit="contain"
/>

<Text style={styles.subtitle}>LOG IN TO YOUR ACCOUNT!</Text>

<View style={styles.divider} />

<View style={styles.inputContainer}>
  <Ionicons name="person-outline" size={20} color="#444" />
  <TextInput
    placeholder="Email"
    style={styles.input}
    placeholderTextColor="#888"
    value={email}
    onChangeText={setEmail}
    keyboardType="email-address"
    autoCapitalize="none"
  />
</View>

<View style={styles.inputContainer}>
  <Ionicons name="lock-closed-outline" size={20} color="#444" />
  <TextInput
    placeholder="Password"
    secureTextEntry={!passwordVisible}
    style={styles.input}
    placeholderTextColor="#888"
    value={password}
    onChangeText={setPassword}
  />

  <TouchableOpacity onPress={() => setPasswordVisible(!passwordVisible)}>
    <Ionicons
      name={passwordVisible ? 'eye-off-outline' : 'eye-outline'}
      size={20}
      color="#444"
    />
  </TouchableOpacity>
</View>

<TouchableOpacity>
  <Text style={styles.forgot}>Forgot Password?</Text>
</TouchableOpacity>

<TouchableOpacity
  style={styles.button}
  onPress={handleLogin}
>
  <Text style={styles.buttonText}>LOGIN</Text>
</TouchableOpacity>

<Text style={styles.signupText}>
  Don’t have an account?{' '}
  <Text
    style={styles.signupLink}
    onPress={() => router.push('/signup')}
  >
    Sign Up!
  </Text>
</Text>

</View>

</ScrollView>
<Modal visible={messageVisible} transparent animationType="fade">

<View style={styles.modalOverlay}>

<View style={styles.modalBox}>

<Ionicons name={messageIcon} size={70} color={messageColor}/>

<Text style={styles.modalTitle}>
{messageTitle}
</Text>

<Text style={styles.modalText}>
{messageText}
</Text>

<TouchableOpacity
style={styles.modalButton}
onPress={()=>setMessageVisible(false)}
>

<Text style={styles.modalButtonText}>
OK
</Text>

</TouchableOpacity>

</View>

</View>

</Modal>
</KeyboardAvoidingView>

  );
}

const styles = StyleSheet.create({
modalOverlay:{
flex:1,
justifyContent:'center',
alignItems:'center',
backgroundColor:'rgba(0,0,0,0.5)'
},

modalBox:{
width:260,
backgroundColor:'#fff',
padding:25,
borderRadius:18,
alignItems:'center',
elevation:10
},

modalTitle:{
fontSize:20,
fontWeight:'bold',
marginTop:10
},

modalText:{
marginTop:6,
textAlign:'center',
color:'#555'
},

modalButton:{
marginTop:20,
backgroundColor:'#5A0E07',
paddingVertical:10,
paddingHorizontal:40,
borderRadius:20
},

modalButtonText:{
color:'#fff',
fontWeight:'bold'
},

container: {
  flex: 1,
  backgroundColor: '#F5F5F5',
  alignItems: 'center',
},

content: {
  width: '100%',
  maxWidth: 370,
  paddingHorizontal: 25,
  paddingTop: 60,
},

welcome: {
  fontSize: 30,
  marginTop: 15,
  marginBottom: 15,
  fontWeight: '500',
},

logo: {
  width: width * 1.0,
  height: width * 0.80,
  alignSelf: 'center',
  marginVertical: 10,
},

subtitle: {
  textAlign: 'center',
  fontWeight: '600',
  marginBottom: 20,
},

divider: {
  height: 1,
  backgroundColor: '#000',
  marginVertical: 15,
},

inputContainer: {
  flexDirection: 'row',
  alignItems: 'center',
  backgroundColor: '#EDEDED',
  borderRadius: 15,
  paddingHorizontal: 15,
  paddingVertical: 12,
  marginBottom: 15,
  elevation: 3,
},

input: {
  flex: 1,
  marginLeft: 10,
},

forgot: {
  color: '#8B0000',
  textAlign: 'right',
  marginBottom: 30,
  fontSize: 13,
},

button: {
  backgroundColor: '#5A0E07',
  paddingVertical: 14,
  borderRadius: 25,
  alignItems: 'center',
  elevation: 5,
},

buttonText: {
  color: '#FFF',
  fontWeight: 'bold',
  fontSize: 16,
},

signupText: {
  textAlign: 'center',
  marginTop: 30,
},

signupLink: {
  color: 'green',
  fontWeight: '600',
},

});
