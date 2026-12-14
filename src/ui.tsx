import { Ionicons } from '@expo/vector-icons';
import { useContext, type ComponentProps, type ReactNode } from 'react';
import { Animated, KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, View,
  type AccessibilityRole, type AccessibilityState } from 'react-native';
import { ReduceMotion, usePressMotion } from './motion';
import { SafeAreaView } from 'react-native-safe-area-context';

export const color = {
  paper: '#F7F5F1', white: '#FFFFFF', ink: '#211B2D', muted: '#635D6D',
  line: '#E8E2E9', purple: '#5936B4', pale: '#EFE8FF',
  hero: '#28203E', lavender: '#DED0FF', lilac: '#A789FB',
  green: '#215D49', mint: '#E1F0E8', red: '#B72E47', rose: '#F8E4E9',
};

export type Glyph = ComponentProps<typeof Ionicons>['name'];
export function Icon({ name, size = 20, tint = color.ink }: { name: Glyph; size?: number; tint?: string }) {
  return <Ionicons name={name} size={size} color={tint} accessible={false}
    accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />;
}

export function Button({ label, icon, action, variant = 'primary', disabled, accessibilityRole, accessibilityState }: {
  label: string; icon?: Glyph; action: () => void; variant?: 'primary' | 'light' | 'outline' | 'danger'; disabled?: boolean;
  accessibilityRole?: AccessibilityRole; accessibilityState?: AccessibilityState;
}) {
  const { scale, pressIn, pressOut } = usePressMotion();
  const foreground = variant === 'light' ? color.hero : variant === 'outline' ? color.purple : color.white;
  const background = variant === 'light' ? color.lavender : variant === 'outline' ? color.white
    : variant === 'danger' ? color.red : color.purple;
  return <Animated.View style={{ transform: [{ scale }] }}>
    <Pressable accessibilityRole={accessibilityRole ?? 'button'} accessibilityState={accessibilityState}
    disabled={disabled} onPress={action} onPressIn={pressIn} onPressOut={pressOut}
    style={({ pressed }) => [s.button, { backgroundColor: background, borderColor: variant === 'outline' ? color.line : background,
      opacity: disabled ? 0.48 : pressed ? 0.78 : 1 }]}>
    {icon && <Icon name={icon} tint={foreground} size={18} />}
    <Text style={[s.buttonText, { color: foreground }]}>{label}</Text>
    </Pressable>
  </Animated.View>;
}

export function IconButton({ icon, label, action }: { icon: Glyph; label: string; action: () => void }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={action}
    style={({ pressed }) => [s.iconButton, pressed && s.pressed]}>
    <Icon name={icon} tint={color.ink} />
  </Pressable>;
}

export function Tag({ children, green }: { children: ReactNode; green?: boolean }) {
  return <View style={[s.tag, green && { backgroundColor: color.mint }]}>
    <Text style={[s.tagText, green && { color: color.green }]}>{children}</Text>
  </View>;
}

export function Sheet({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const reduced = useContext(ReduceMotion);
  return <Modal transparent animationType={reduced ? "none" : "slide"} onRequestClose={close}>
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
    <SafeAreaView style={s.overlay} edges={['bottom']} accessibilityViewIsModal>
      <Pressable style={s.backdrop} onPress={close} accessible={false} />
      <View style={s.sheet}>
        <View style={s.row}><Text accessibilityRole="header" style={s.sectionTitle}>{title}</Text>
          <IconButton icon="close" label="Close" action={close} /></View>
        {children}
      </View>
    </SafeAreaView>
    </KeyboardAvoidingView>
  </Modal>;
}

export const s = StyleSheet.create({
  body: { flex: 1, backgroundColor: color.paper },
  content: { width: '100%', maxWidth: 700, alignSelf: 'center', paddingHorizontal: 22, paddingTop: 14, paddingBottom: 30, gap: 17 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  fill: { flex: 1 },
  title: { fontSize: 36, lineHeight: 41, letterSpacing: -1.6, fontWeight: '800', color: color.ink },
  sectionTitle: { fontSize: 21, lineHeight: 27, fontWeight: '800', color: color.ink, letterSpacing: -0.35, flexShrink: 1 },
  bodyText: { color: color.ink, fontSize: 15, lineHeight: 22 },
  muted: { color: color.muted, fontSize: 14, lineHeight: 20 },
  small: { color: color.muted, fontSize: 12, lineHeight: 17 },
  link: { color: color.purple, fontWeight: '700', fontSize: 13, lineHeight: 19 },
  card: { backgroundColor: color.white, borderWidth: 1, borderColor: color.line, borderRadius: 20, padding: 16, gap: 9 },
  button: { minHeight: 48, borderRadius: 15, paddingHorizontal: 14, paddingVertical: 9, flexDirection: 'row', gap: 8,
    alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  buttonText: { fontSize: 15, fontWeight: '800', textAlign: 'center', flexShrink: 1 },
  iconButton: { width: 48, height: 48, borderRadius: 15, backgroundColor: color.white, borderWidth: 1,
    borderColor: color.line, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.7 },
  tag: { backgroundColor: color.pale, borderRadius: 40, paddingHorizontal: 10, paddingVertical: 5, alignSelf: 'flex-start' },
  tagText: { color: color.purple, fontWeight: '800', fontSize: 11 },
  overlay: { flex: 1, backgroundColor: '#211B2D66', justifyContent: 'flex-end' },
  backdrop: { flex: 1 },
  sheet: { backgroundColor: color.paper, borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: 21, gap: 14, maxHeight: '82%' },
  input: { backgroundColor: color.white, borderWidth: 1, borderColor: color.line, borderRadius: 12,
    color: color.ink, padding: 12, fontSize: 16, minHeight: 48 },
  field: { gap: 5 },
  fieldLabel: { color: color.ink, fontSize: 13, fontWeight: '700' },
});
