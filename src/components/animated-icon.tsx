import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, Keyframe } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

const DURATION = 3500;

export function AnimatedSplashOverlay() {
  const [visible, setVisible] = useState(true);

  if (!visible) return null;

  const fadeOut = new Keyframe({
    0: { opacity: 1 },
    80: { opacity: 1 },
    100: { opacity: 0 },
  });

  return (
    <Animated.View
      entering={fadeOut.duration(DURATION).withCallback((finished) => {
       'worklet';
      if (finished) {
      scheduleOnRN(setVisible, false);
       }
    })}
    style={styles.background}
    >
      <AnimatedIcon />
    </Animated.View>
  );
}

const logoAnimation = new Keyframe({
  0: {
    opacity: 0,
    transform: [{ scale: 0.85 }],
  },
 100: {
    opacity: 1,
    transform: [{ scale: 1 }],
    easing: Easing.out(Easing.exp),
  },
});

export function AnimatedIcon() {
  return (
    <View style={styles.iconContainer}>
     <Animated.View entering={logoAnimation.duration(DURATION)}>
       <Image
    source={require('@/assets/images/LogoNative.png')}
    style={styles.logo}
    contentFit="contain"
        />
     </Animated.View>
   </View>
  );
}

const styles = StyleSheet.create({
background: {
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  width: '100%',
  height: '100%',
  backgroundColor: '#F5F5F5',
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: 9999,
},
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: 220,
    height: 220,
  },
});