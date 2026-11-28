import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing } from 'react-native';
import { ImpactFeedbackStyle, NotificationFeedbackType, impactAsync, notificationAsync, selectionAsync } from 'expo-haptics';

export const ReduceMotion = createContext(true);

export function useSystemReduceMotion() {
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    let listening = true;
    void AccessibilityInfo.isReduceMotionEnabled().then(value => { if (listening) setReduced(value); }).catch(() => {});
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => { listening = false; subscription.remove(); };
  }, []);
  return reduced;
}

export function usePressMotion() {
  const reduced = useContext(ReduceMotion);
  const scale = useRef(new Animated.Value(1)).current;
  function spring(value: number) {
    if (reduced) return scale.setValue(1);
    Animated.spring(scale, { toValue: value, stiffness: 360, damping: 25, mass: 0.75, useNativeDriver: true }).start();
  }
  return { scale, pressIn: () => spring(0.975), pressOut: () => spring(1) };
}

export function useTransition(active: boolean, duration = 180, native = true) {
  const reduced = useContext(ReduceMotion);
  const value = useRef(new Animated.Value(Number(active))).current;
  useEffect(() => {
    if (reduced) return value.setValue(Number(active));
    const animation = Animated.timing(value, {
      toValue: Number(active), duration, easing: Easing.out(Easing.cubic), useNativeDriver: native,
    });
    animation.start();
    return () => animation.stop();
  }, [active, duration, native, reduced, value]);
  return value;
}

export const feedback = {
  record: () => { void impactAsync(ImpactFeedbackStyle.Light).catch(() => {}); },
  selection: () => { void selectionAsync().catch(() => {}); },
  saved: () => { void notificationAsync(NotificationFeedbackType.Success).catch(() => {}); },
};
