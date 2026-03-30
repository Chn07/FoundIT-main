import React, { useState, useRef } from "react";
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Animated,
  Text,
  PanResponder
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { useRouter } from "expo-router";
import Svg, { Path } from "react-native-svg";

const { width } = Dimensions.get("window");

export default function CustomTabBar({ state }: BottomTabBarProps) {

  const router = useRouter();
  const activeIndex = state.index;

  const [menuVisible, setMenuVisible] = useState(false);

  const slideAnim = useRef(new Animated.Value(300)).current;

  const openMenu = () => {
    setMenuVisible(true);

    Animated.spring(slideAnim,{
      toValue:0,
      useNativeDriver:true
    }).start();
  };

  const closeMenu = () => {
    Animated.timing(slideAnim,{
      toValue:300,
      duration:200,
      useNativeDriver:true
    }).start(()=>{
      setMenuVisible(false);
    });
  };

  const panResponder = useRef(
    PanResponder.create({

      onStartShouldSetPanResponder: () => true,

      onMoveShouldSetPanResponder: (_,gestureState)=>{
        return Math.abs(gestureState.dy) > 15;
      },

      onPanResponderRelease: (_,gestureState)=>{

        if(gestureState.dy < -40){
          openMenu(); 
        }

        if(gestureState.dy > 40){
          closeMenu(); 
        }

      }

    })
  ).current;

  return (
    <View style={styles.wrapper}>

  
      <Svg width={width} height={90} style={styles.svg}>
        <Path
          d={`
            M0 0
            H${width / 2 - 60}
            C${width / 2 - 30} 0 ${width / 2 - 30} 45 ${width / 2} 45
            C${width / 2 + 30} 45 ${width / 2 + 30} 0 ${width / 2 + 60} 0
            H${width}
            V90
            H0
            Z
          `}
          fill="#7A1C1C"
        />
      </Svg>


      <View style={styles.iconRow}>

        <TouchableOpacity
          style={styles.iconButton}
          onPress={()=>router.replace("/(tabs)")}
        >
          <Ionicons
            name="home"
            size={28}
            color={activeIndex === 0 ? "#FFD700" : "#fff"}
          />
        </TouchableOpacity>

        <View style={{width:70}}/>

        <TouchableOpacity
          style={styles.iconButton}
          onPress={()=>router.push("/explore")}
        >
          <Ionicons
            name="person-outline"
            size={28}
            color={activeIndex === 1 ? "#FFD700" : "#fff"}
          />
        </TouchableOpacity>

      </View>

    
      <View
        style={styles.addButton}
        {...panResponder.panHandlers}
      >
        <TouchableOpacity onPress={openMenu}>
          <Ionicons name="add" size={36} color="#000"/>
        </TouchableOpacity>
      </View>


   
      {menuVisible && (

        <TouchableOpacity
          style={styles.overlay}
          activeOpacity={1}
          onPress={closeMenu}
        >

          <Animated.View
            style={[
              styles.menuContainer,
              {transform:[{translateY:slideAnim}]}
            ]}
          >

            <TouchableOpacity
              onPress={()=>{
                closeMenu();
                router.push("/report-lost");
              }}
            >
              <Text style={styles.menuText}>
                Report a Lost Item
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={()=>{
                closeMenu();
                router.push("/register-found");
              }}
            >
              <Text style={styles.menuText}>
                Register a Found Item
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={()=>{
                closeMenu();
                router.push("/view-matches");
              }}
            >
              <Text style={styles.menuText}>
                View Matches
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.closeButton}
              onPress={closeMenu}
            >
              <Ionicons name="close" size={24} color="#000"/>
            </TouchableOpacity>

          </Animated.View>

        </TouchableOpacity>
      )}

    </View>
  );
}

const styles = StyleSheet.create({

  wrapper:{
    position:"absolute",
    bottom:0,
    width:"100%",
    height:95,
    alignItems:"center"
  },

  svg:{
    position:"absolute",
    bottom:0
  },

  iconRow:{
    width:"100%",
    flexDirection:"row",
    justifyContent:"space-around",
    alignItems:"center",
    position:"absolute",
    bottom:25
  },

  iconButton:{
    padding:10
  },

  addButton:{
    position:"absolute",
    bottom:35,
    width:72,
    height:72,
    borderRadius:36,
    backgroundColor:"#fff",
    justifyContent:"center",
    alignItems:"center",

    shadowColor:"#000",
    shadowOpacity:0.3,
    shadowOffset:{width:0,height:8},
    shadowRadius:10,
    elevation:12
  },


overlay:{
  position:"absolute",
  top:-1000,
  bottom:0,
  left:0,
  right:0,
  backgroundColor:"rgba(0,0,0,0.35)",
  justifyContent:"flex-end", 
  alignItems:"center",
  paddingBottom:220 
},

menuContainer:{
  width:260,
  backgroundColor:"#7A1C1C",
  borderRadius:30,
  padding:30,
  alignItems:"center"
},

  menuText:{
    color:"#fff",
    fontSize:18,
    marginVertical:12,
    fontWeight:"600"
  },

  closeButton:{
    marginTop:20,
    backgroundColor:"#fff",
    padding:8,
    borderRadius:10
  }

});