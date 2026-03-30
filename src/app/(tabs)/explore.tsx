import React, { useState, useEffect } from "react";
import {
View,
Text,
StyleSheet,
TextInput,
Image,
TouchableOpacity,
ScrollView,
Modal,
Alert,
KeyboardAvoidingView,
Platform,
ActivityIndicator
} from "react-native";

import { MaterialIcons as Icon } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { DocumentReference } from "firebase/firestore";
import { useRouter } from "expo-router";

import { db } from "@/firebase";

import {
collection,
query,
where,
getDocs,
updateDoc
} from "firebase/firestore";

export default function Profile(){

const router = useRouter();

const [fullName,setFullName] = useState("");
const [birthday,setBirthday] = useState("");
const [email,setEmail] = useState("");
const [contact,setContact] = useState("");
const [location,setLocation] = useState("");

const [imageUri,setImageUri] = useState<string | null>(null);

const [isEditing,setIsEditing] = useState(false);
const [modalVisible,setModalVisible] = useState(false);

const [docRef,setDocRef] = useState<DocumentReference | null>(null);
const [loading,setLoading] = useState(true);

useEffect(()=>{

const loadUserProfile = async()=>{

try{

const storedEmail = await AsyncStorage.getItem("email");

if(!storedEmail){
setLoading(false);
Alert.alert("Error","User email not found");
return;
}

const q = query(
collection(db,"users"),
where("email","==",storedEmail)
);

const snapshot = await getDocs(q);

if(snapshot.empty){
setLoading(false);
Alert.alert("Error","User not found in database");
return;
}

const doc = snapshot.docs[0];
const data = doc.data();

setDocRef(doc.ref);

setFullName(data.username || "");
setEmail(data.email || "");
setBirthday(data.birthday || "");
setContact(data.contact || "");
setLocation(data.location || "");
setImageUri(data.profileImage || null);

}catch(error){

console.log(error);
Alert.alert("Error","Failed to load profile");

}

setLoading(false);

};

loadUserProfile();

},[]);

const handleSave = async()=>{

if(!docRef) return;

try{

await updateDoc(docRef,{
  username:fullName,
  birthday:birthday,
  contact:contact,
  location:location,
  profileImage:imageUri || ""
});

await AsyncStorage.setItem("username", fullName);
await AsyncStorage.setItem("profileImage", imageUri || "");

setIsEditing(false);

Alert.alert("Success","Profile updated successfully");

}catch(error){

console.log(error);
Alert.alert("Error","Profile update failed");

}

};

const openGallery = async()=>{

if(!isEditing) return;

setModalVisible(false);

const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

if(!permission.granted){

Alert.alert("Permission required to access gallery");
return;

}

const result = await ImagePicker.launchImageLibraryAsync({
mediaTypes:ImagePicker.MediaTypeOptions.Images,
quality:1
});

if(!result.canceled && result.assets.length>0){
setImageUri(result.assets[0].uri);
}

};

const removeImage = ()=>{

if(!isEditing) return;

setImageUri(null);
setModalVisible(false);

};

const confirmLogout = ()=>{

Alert.alert(
"Logout",
"Are you sure you want to logout?",
[
{ text:"Cancel", style:"cancel" },
{
text:"Logout",
style:"destructive",
onPress: async()=>{

try{

await AsyncStorage.multiRemove([
"username",
"email",
"isLoggedIn"
]);

router.replace("/login");

}catch(error){

Alert.alert("Error","Logout failed");

}

}
}
]
);

};

if(loading){
return(
<View style={styles.loading}>
<ActivityIndicator size="large" color="#4C0000"/>
</View>
);
}

return(

<KeyboardAvoidingView
style={{flex:1}}
behavior={Platform.OS==="ios"?"padding":"height"}
>

<View style={styles.container}>

<TouchableOpacity
style={styles.iconButton}
onPress={()=> isEditing ? handleSave() : setIsEditing(true)}
>
<Icon name={isEditing ? "check" : "edit"} size={24} color="#fff"/>
</TouchableOpacity>

<ScrollView
style={styles.scrollContainer}
contentContainerStyle={styles.contentContainer}
showsVerticalScrollIndicator={false}
>

<Text style={styles.title}>Profile Settings</Text>

<TouchableOpacity
style={styles.avatar}
disabled={!isEditing}
onPress={()=>setModalVisible(true)}
>

<Image
source={
imageUri
? {uri:imageUri}
: require("@/assets/images/profile.jpg")
}
style={styles.avatarImage}
/>

</TouchableOpacity>

<View style={styles.line}/>

<Input
label="Full Name"
iconName="person"
value={fullName}
onChangeText={setFullName}
editable={isEditing}
/>

<Input
label="Birthday"
iconName="cake"
value={birthday}
onChangeText={setBirthday}
editable={isEditing}
/>

<Input
label="Email Address"
iconName="email"
value={email}
onChangeText={setEmail}
editable={false}
/>

<Input
label="Contact Number"
iconName="call"
value={contact}
onChangeText={setContact}
editable={isEditing}
/>

<Input
label="Location"
iconName="location-on"
value={location}
onChangeText={setLocation}
editable={isEditing}
/>

<TouchableOpacity style={styles.logoutButton} onPress={confirmLogout}>
<Icon name="logout" size={22} color="#fff"/>
<Text style={styles.logoutText}>Logout</Text>
</TouchableOpacity>

</ScrollView>

<Modal visible={modalVisible} transparent animationType="fade">

<View style={styles.modalContainer}>

<View style={styles.modalBox}>

<Text style={styles.modalTitle}>Profile Photo</Text>

<View style={styles.modalButtons}>

<TouchableOpacity style={styles.option} onPress={openGallery}>
<Icon name="photo-library" size={28} color="#4C0000"/>
<Text style={styles.optionText}>Gallery</Text>
</TouchableOpacity>

<TouchableOpacity style={styles.option} onPress={removeImage}>
<Icon name="delete" size={28} color="#4C0000"/>
<Text style={styles.optionText}>Remove</Text>
</TouchableOpacity>

</View>

</View>

</View>

</Modal>

</View>

</KeyboardAvoidingView>

);

}

type InputProps = {
label: string
iconName: keyof typeof Icon.glyphMap
value: string
onChangeText: (text:string)=>void
editable: boolean
}

function Input({
label,
iconName,
value,
onChangeText,
editable
}:InputProps){

return(

<View style={styles.inputRow}>

<Icon name={iconName} size={20} color="#555" style={styles.icon}/>

<TextInput
placeholder={label}
value={value}
onChangeText={onChangeText}
style={styles.input}
editable={editable}
/>

</View>

);

}

const styles = StyleSheet.create({

container:{
flex:1,
backgroundColor:"#F5F5F5"
},

scrollContainer:{
flex:1
},

contentContainer:{
padding:20,
paddingBottom:120
},

title:{
fontSize:20,
fontWeight:"bold",
marginTop:50,
alignSelf:"center"
},

avatar:{
width:130,
height:130,
borderRadius:65,
backgroundColor:"#D0D0D0",
alignSelf:"center",
marginVertical:20,
overflow:"hidden"
},

avatarImage:{
width:"100%",
height:"100%",
resizeMode:"cover"
},

line:{
height:1,
backgroundColor:"#888",
marginBottom:20
},

iconButton:{
position:"absolute",
right:25,
top:80,
width:50,
height:50,
borderRadius:25,
backgroundColor:"#4C0000",
justifyContent:"center",
alignItems:"center",
zIndex:10
},

inputRow:{
flexDirection:"row",
alignItems:"center",
backgroundColor:"#fff",
borderRadius:25,
paddingHorizontal:15,
paddingVertical:12,
marginVertical:8,
borderWidth:2,
borderColor:"#ccc"
},

icon:{
marginRight:10
},

input:{
flex:1,
fontSize:16
},

modalContainer:{
flex:1,
backgroundColor:"rgba(0,0,0,0.4)",
justifyContent:"center",
alignItems:"center"
},

modalBox:{
width:260,
backgroundColor:"#fff",
borderRadius:20,
padding:20,
alignItems:"center"
},

modalTitle:{
fontSize:18,
fontWeight:"bold",
marginBottom:15
},

modalButtons:{
flexDirection:"row",
justifyContent:"space-around",
width:"100%"
},

option:{
alignItems:"center"
},

optionText:{
marginTop:5,
fontSize:14
},

logoutButton:{
flexDirection:"row",
backgroundColor:"#8B0000",
paddingVertical:14,
borderRadius:25,
justifyContent:"center",
alignItems:"center",
marginTop:40
},

logoutText:{
color:"#fff",
fontSize:16,
marginLeft:10,
fontWeight:"bold"
},

loading:{
flex:1,
justifyContent:"center",
alignItems:"center"
}

});