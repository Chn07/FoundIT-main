import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, ScrollView, Dimensions,
  Modal, ActivityIndicator, Animated
} from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import emailjs from '@emailjs/browser';
import { NativeSyntheticEvent, TextInputKeyPressEventData } from 'react-native';
import { db } from '../firebase';
import { collection, addDoc, query, where, getDocs} from 'firebase/firestore';
const { width } = Dimensions.get('window');
export default function SignupScreen() {
 const router = useRouter();
 
 const [successVisible, setSuccessVisible] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
const [name, setName] = useState<string>("")
const [email, setEmail] = useState<string>("")
const [password, setPassword] = useState<string>("")
 const [otpDigits, setOtpDigits] = useState(['','','','','','']);
const [generatedOTP, setGeneratedOTP] = useState<string>("")
 const [otpExpiry, setOtpExpiry] = useState<number>(0)
const [verifying,setVerifying] = useState(false);
  const [otpModalVisible, setOtpModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);
const successScale = useRef(new Animated.Value(0)).current;
const [timer, setTimer] = useState<number>(900)
 const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
 const otpInputs = useRef<(TextInput | null)[]>([]);
  const shakeAnim = useRef(new Animated.Value(0)).current;
const [messageVisible,setMessageVisible] = useState(false)
const [messageTitle,setMessageTitle] = useState<string>("")
const [messageText,setMessageText] = useState<string>("")
const [messageIcon,setMessageIcon] = useState<keyof typeof Ionicons.glyphMap>('alert-circle')
  useEffect(()=>{
    if(!otpModalVisible) return;
    const interval = setInterval(()=>{
      setTimer(prev=>{
        if(prev<=0){
          clearInterval(interval);
          return 0;
        }
        return prev-1;
      })

    },1000)

    return ()=>clearInterval(interval)

  },[otpModalVisible])

  const formatTime = (seconds:number)=>{

    const m=Math.floor(seconds/60)
    const s=seconds%60

    return `${m}:${s<10?'0':''}${s}`

  }

  const triggerShake=()=>{
    Animated.sequence([
      Animated.timing(shakeAnim,{toValue:10,duration:50,useNativeDriver:true}),
      Animated.timing(shakeAnim,{toValue:-10,duration:50,useNativeDriver:true}),
      Animated.timing(shakeAnim,{toValue:10,duration:50,useNativeDriver:true}),
      Animated.timing(shakeAnim,{toValue:0,duration:50,useNativeDriver:true})
    ]).start()

  }

const handleOTPChange = (value:string,index:number)=>{
  const clean=value.replace(/[^0-9]/g,'');
  const newOTP=[...otpDigits];
  newOTP[index]=clean;
  setOtpDigits(newOTP);
  if(clean && index<5){
    otpInputs.current[index+1]?.focus();
  }
  const fullOTP=newOTP.join('');

  if(fullOTP.length===6){
   setTimeout(()=>verifyOTP(fullOTP),200);
  }

}
const handleKeyPress = (
  e: NativeSyntheticEvent<TextInputKeyPressEventData>,
  index: number
) => {
    if(e.nativeEvent.key==="Backspace" && !otpDigits[index] && index>0){
      otpInputs.current[index-1]?.focus()
    }
  }
const handleSignup = async () => {
  if (!name || !email || !password) {
    showMessage("Error","Please fill in all fields")
    return
  }
    const emailRegex = /\S+@\S+\.\S+/

  if (!emailRegex.test(email)) {
    showMessage("Invalid Email","Please enter a valid email address")
    return
  }
  try {
    setLoading(true)
    const q = query(
      collection(db, "users"),
      where("email", "==", email)
    )

    const snapshot = await getDocs(q)

    if (!snapshot.empty) {
      setLoading(false)
      showMessage("Account Exists","Please login instead")
      return
    }
    const generated = String(Math.floor(100000 + Math.random() * 900000))

    const expiry = Date.now() + 15 * 60 * 1000
    const expiryTime = new Date(expiry).toLocaleTimeString()

    setGeneratedOTP(generated)
    setOtpExpiry(expiry)
    setTimer(900)

    await emailjs.send(
      "service_c501zud",
      "template_t74sxuh",
      {
        email: email,
        passcode: generated,
        time: expiryTime
      },
      "ZshMPLpMEJPWha24m"
    )

    setLoading(false)

    setOtpDigits(['','','','','',''])
    setOtpModalVisible(true)

    setTimeout(() => otpInputs.current[0]?.focus(), 300)

  } catch (error) {

    setLoading(false)
    console.log(error)

    showMessage("Signup Error","Failed to send OTP")

  }

}
const verifyOTP = async (otpValue?: string) => {

  const enteredOTP = otpValue ?? otpDigits.join('');

  if (Date.now() > otpExpiry) {
    showMessage("OTP Expired","Please request a new OTP")
    return;
  }

  if (enteredOTP === generatedOTP) {

    try {

      setVerifying(true);
      setLoading(true);

      await addDoc(collection(db, "users"), {
        username: name,
        email: email,
        password: password,
        is_verified: true
      });

      setVerifying(false);
      setLoading(false);

setOtpModalVisible(false);
setSuccessVisible(true);

successScale.setValue(0);

Animated.spring(successScale,{
  toValue:1,
  friction:6,
  useNativeDriver:true
}).start();

    } catch (err) {

      setVerifying(false);
      setLoading(false);

      showMessage("Error","Failed to create account")

    }

  } else {

    triggerShake();
    setOtpDigits(['','','','','','']);
    otpInputs.current[0]?.focus();

  }

};
const showMessage = (
  title: string,
  text: string,
  icon: keyof typeof Ionicons.glyphMap = 'alert-circle'
) => {
  setMessageTitle(title)
  setMessageText(text)
  setMessageIcon(icon)
  setMessageVisible(true)
}
  const resendOTP=async()=>{

    try{

      const generated=String(Math.floor(100000+Math.random()*900000))

      const expiry=Date.now()+15*60*1000
      const expiryTime=new Date(expiry).toLocaleTimeString()

      setGeneratedOTP(generated)
      setOtpExpiry(expiry)
      setTimer(900)

      setOtpDigits(['','','','','',''])

      await emailjs.send(
        "service_c501zud",
        "template_t74sxuh",
        {
          email:email,
          passcode:generated,
          time:expiryTime
        },
        "ZshMPLpMEJPWha24m"
      )

      setTimeout(()=>otpInputs.current[0]?.focus(),300)

    showMessage("OTP Sent","A new OTP has been sent","mail")

    }catch(err){

     showMessage("Error","Failed to resend OTP")
    }

  }

  return(

<KeyboardAvoidingView
behavior={Platform.OS==='ios'?'padding':'height'}
style={styles.container}
>
<ScrollView contentContainerStyle={{flexGrow:1}}>
<View style={styles.content}>
<TouchableOpacity onPress={()=>router.back()}>
<Ionicons name="arrow-back" size={24}/>
</TouchableOpacity>

<Text style={styles.welcome}>Welcome to,</Text>

<Image
source={require('@/assets/images/LogoNative.png')}
style={styles.logo}
/>

<Text style={styles.subtitle}>
Create your account and have fun in finding!
</Text>

<View style={styles.divider}/>

<View style={styles.inputContainer}>

<Ionicons name="person-outline" size={20}/>
<TextInput
placeholder="Full Name"
style={styles.input}
value={name}
onChangeText={setName}
/>
</View>

<View style={styles.inputContainer}>
<Ionicons name="mail-outline" size={20}/>
<TextInput
placeholder="Email Address"
style={styles.input}
value={email}
onChangeText={setEmail}
/>
</View>

<View style={styles.inputContainer}>
<Ionicons name="lock-closed-outline" size={20}/>
<TextInput
placeholder="Password"
secureTextEntry={!passwordVisible}
style={styles.input}
value={password}
onChangeText={setPassword}
/>

<TouchableOpacity onPress={()=>setPasswordVisible(!passwordVisible)}>
<Ionicons
name={passwordVisible?'eye-off-outline':'eye-outline'}
size={20}
/>
</TouchableOpacity>
</View>

<TouchableOpacity style={styles.button} onPress={handleSignup}>
<Text style={styles.buttonText}>SIGN UP</Text>
</TouchableOpacity>

<Text style={styles.loginText}>
  Already have an account?{" "}
  <Text
    style={styles.loginLink}
    onPress={() => router.push('/login')}
  >
    Log In!
  </Text>
</Text>

</View>

</ScrollView>

<Modal visible={messageVisible} transparent animationType="fade">

<View style={styles.successOverlay}>

<View style={styles.successBox}>

<Ionicons name={messageIcon} size={80} color="#e74c3c"/>

<Text style={styles.successText}>
{messageTitle}
</Text>

<Text style={{marginTop:5,textAlign:'center'}}>
{messageText}
</Text>

<TouchableOpacity
style={styles.loginButton}
onPress={()=>setMessageVisible(false)}
>

<Text style={styles.loginButtonText}>
OK
</Text>

</TouchableOpacity>

</View>

</View>

</Modal>
<Modal visible={otpModalVisible} transparent animationType="fade">

<View style={styles.modalOverlay}>

<View style={styles.modalBox}>

<Text style={styles.modalTitle}>Verify Email</Text>

<Text style={styles.modalSubtitle}>
Enter the 6-digit code
</Text>

<Animated.View
style={[
styles.otpContainer,
{transform:[{translateX:shakeAnim}]}
]}
>

{otpDigits.map((digit,index)=>(
<TextInput
key={index}
ref={(ref: TextInput | null) => {
  otpInputs.current[index] = ref
}}
style={[
  styles.otpBox,
  focusedIndex === index && styles.otpFocused
]}
onFocus={()=>setFocusedIndex(index)}
onBlur={()=>setFocusedIndex(null)}
maxLength={1}
keyboardType="numeric"
value={digit}
onChangeText={(value)=>handleOTPChange(value,index)}
onKeyPress={(e)=>handleKeyPress(e,index)}
/>
))}

</Animated.View>

<Text style={styles.timerText}>
Expires in {formatTime(timer)}
</Text>

<TouchableOpacity
style={styles.verifyButton}
onPress={() => verifyOTP()}
disabled={verifying}
>

{verifying ? (
<ActivityIndicator color="#fff"/>
) : (
<Text style={styles.verifyText}>
Verify Code
</Text>
)}

</TouchableOpacity>

<TouchableOpacity onPress={resendOTP} disabled={timer>0}>
<Text style={[styles.resendText,{opacity:timer>0?0.4:1}]}>
Resend OTP
</Text>
</TouchableOpacity>

</View>

</View>

</Modal>

<Modal visible={loading} transparent animationType="fade">

<View style={styles.loadingOverlay}>

<View style={styles.loadingBox}>

<ActivityIndicator size="large" color="#5A0E07"/>

<Text style={{marginTop:15}}>
Sending verification code...
</Text>

</View>

</View>

</Modal>


<Modal visible={successVisible} transparent animationType="fade">

<View style={styles.successOverlay}>

<Animated.View
style={[
  styles.successBox,
  {transform:[{scale:successScale}]}
]}
>

<Ionicons name="checkmark-circle" size={80} color="#2ecc71"/>

<Text style={styles.successText}>
Account created successfully!
</Text>

<Text style={{marginTop:5}}>
Please login to continue
</Text>

<TouchableOpacity
style={styles.loginButton}
onPress={()=>router.replace('/login')}
>
<Text style={styles.loginButtonText}>
Go to Login
</Text>
</TouchableOpacity>

</Animated.View>

</View>

</Modal>

</KeyboardAvoidingView>

  )

}

const styles=StyleSheet.create({

container:{
flex:1,
backgroundColor:'#F5F5F5',
alignItems:'center'
},

content:{
width:'100%',
maxWidth:370,
paddingHorizontal:25,
paddingTop:60
},

welcome:{
fontSize:30,
marginBottom:13,
marginTop:13
},

logo:{
width:width*0.95,
height:width*0.7
},

subtitle:{
textAlign:'center',
marginBottom:10
},

divider:{
height:1,
backgroundColor:'#000',
marginVertical:20
},

inputContainer:{
flexDirection:'row',
alignItems:'center',
backgroundColor:'#EDEDED',
borderRadius:15,
paddingHorizontal:15,
paddingVertical:12,
marginBottom:15
},

input:{
flex:1,
marginLeft:10
},

button:{
backgroundColor:'#5A0E07',
paddingVertical:14,
borderRadius:25,
alignItems:'center'
},

buttonText:{
color:'#fff',
fontWeight:'bold'
},

modalOverlay:{
flex:1,
justifyContent:'center',
alignItems:'center',
backgroundColor:'rgba(0,0,0,0.5)'
},

modalBox:{
width:300,
backgroundColor:'#fff',
padding:25,
borderRadius:15,
alignItems:'center'
},

modalTitle:{
fontSize:20,
fontWeight:'bold'
},

modalSubtitle:{
marginBottom:15
},

otpContainer:{
flexDirection:'row',
justifyContent:'space-between',
width:'100%',
marginBottom:20
},

otpBox:{
width:40,
height:50,
borderWidth:1,
borderColor:'#ccc',
borderRadius:8,
textAlign:'center',
fontSize:20
},

timerText:{
marginBottom:10
},

resendText:{
marginTop:10,
color:'#5A0E07',
fontWeight:'600'
},

loadingOverlay:{
flex:1,
justifyContent:'center',
alignItems:'center',
backgroundColor:'rgba(0,0,0,0.4)'
},

loadingBox:{
backgroundColor:'#fff',
padding:30,
borderRadius:15,
alignItems:'center'
},

successOverlay:{
flex:1,
justifyContent:'center',
alignItems:'center',
backgroundColor:'rgba(0,0,0,0.4)'
},

successBox:{
backgroundColor:'#fff',
padding:40,
borderRadius:20,
alignItems:'center'
},

successText:{
fontSize:18,
fontWeight:'600',
marginTop:15
},

verifyButton:{
  backgroundColor:'#5A0E07',
  padding:12,
  borderRadius:10,
  width:'100%',
  alignItems:'center',
  marginBottom:10
},

verifyText:{
  color:'#fff',
  fontWeight:'600'
},
loginText:{
  textAlign:'center',
  marginTop:20,
  fontSize:14
},

loginLink:{
  color:'green',
  fontWeight:'600'
},
otpFocused:{
  borderColor:'#5A0E07',
  shadowColor:'#5A0E07',
  shadowOpacity:0.4,
  shadowRadius:6,
  elevation:6
},
loginButton:{
  backgroundColor:'#5A0E07',
  marginTop:20,
  paddingVertical:12,
  paddingHorizontal:30,
  borderRadius:25
},

loginButtonText:{
  color:'#fff',
  fontWeight:'bold',
  fontSize:16
}

});