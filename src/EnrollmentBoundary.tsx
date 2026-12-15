import { useEffect, useState, type ReactNode } from 'react';
import { AppState, Text, TextInput, View } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { getRandomBytes } from 'expo-crypto';
import { SafeAreaView } from 'react-native-safe-area-context';
import { validOrganizationConfig, verifyEnrollment, type EnrollmentResult } from './enrollment.mjs';
import { Button, color, s } from './ui';

const config = {
  orgId: process.env.EXPO_PUBLIC_ORG_ID ?? '',
  publicKey: process.env.EXPO_PUBLIC_ORG_PUBLIC_KEY ?? '',
};
const mode = process.env.EXPO_PUBLIC_ACCESS_MODE ?? (__DEV__ ? 'demo' : 'locked');
export const isDemoBuild = mode === 'demo';
const options = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };
const deviceKey = 'afterword.enrollment.device.v1';
const tokenKey = 'afterword.enrollment.token.v1';
const memberKey = 'afterword.enrollment.member.v1';
const seenKey = 'afterword.enrollment.last-seen.v1';

type Access = { kind: 'allowed'; member: string; expires: number } |
  { kind: 'locked'; message: string; device?: string };

function deviceId() {
  let id = SecureStore.getItem(deviceKey);
  if (id && !/^[0-9a-f]{64}$/.test(id)) throw new Error('Invalid device enrollment identifier.');
  if (!id) {
    id = Array.from(getRandomBytes(32), b => b.toString(16).padStart(2, '0')).join('');
    SecureStore.setItem(deviceKey, id, options);
  }
  return id;
}

function readAccess(candidate?: string, expectedMember?: string): Access {
  if (mode !== 'organization' || !validOrganizationConfig(config.orgId, config.publicKey)) {
    return { kind: 'locked', message: 'This build has no valid institute access configuration. Contact your release administrator.' };
  }
  try {
    const device = deviceId();
    const saved = candidate ?? SecureStore.getItem(tokenKey) ?? undefined;
    const rawSeen = SecureStore.getItem(seenKey);
    const seen = rawSeen === null ? 0 : Number(rawSeen);
    const now = Math.floor(Date.now() / 1000);
    const result: EnrollmentResult = verifyEnrollment(saved, config, device, now, seen);
    if (!result.ok) {
      const messages = {
        configuration: 'This build is missing institute access configuration.',
        clock: 'The device clock needs attention. Check automatic date and time with IT.',
        invalid: saved ? 'The enrollment code is invalid. Request a new code from your institute.' : 'Request an enrollment code from your institute administrator.',
        mismatch: 'This code belongs to a different institute or device.',
        expired: 'Your enrollment expired. Request a new code from your institute.',
      };
      return { kind: 'locked', message: messages[result.reason], device };
    }
    const assignedMember = SecureStore.getItem(memberKey);
    if ((expectedMember !== undefined && result.member !== expectedMember) ||
        (assignedMember !== null && result.member !== assignedMember)) {
      return { kind: 'locked', message: 'Renewal must be for the same institute member. Ask IT to reassign or wipe the device.', device };
    }
    if (assignedMember === null) SecureStore.setItem(memberKey, result.member, options);
    if (candidate !== undefined) SecureStore.setItem(tokenKey, candidate, options);
    if (now > seen + 60) SecureStore.setItem(seenKey, String(now), options);
    return { kind: 'allowed', member: result.member, expires: result.expires };
  } catch {
    return { kind: 'locked', message: 'Secure device storage is unavailable. Contact your institute administrator.' };
  }
}

export function EnrollmentBoundary({ children }: {
  children: (onWorkActiveChange: (active: boolean) => void, accessEnding: boolean,
    identity?: { org: string; member: string }, renew?: (code: string) => string | undefined) => ReactNode;
}) {
  const [access, setAccess] = useState<Access>(() => mode === 'demo'
    ? { kind: 'allowed', member: 'demo', expires: 0 } : readAccess());
  const [workActive, setWorkActive] = useState(false);
  const [code, setCode] = useState('');
  useEffect(() => {
    if (mode !== 'organization') return;
    const check = () => setAccess(readAccess());
    const timer = setInterval(check, 10_000);
    const subscription = AppState.addEventListener('change', state => { if (state === 'active') check(); });
    return () => { clearInterval(timer); subscription.remove(); };
  }, []);
  function renew(value: string): string | undefined {
    if (mode !== 'organization' || access.kind !== 'allowed' || workActive) return 'Finish active work before renewing enrollment.';
    const next = readAccess(value.trim(), access.member);
    if (next.kind !== 'allowed') return next.message;
    setAccess(next);
    return undefined;
  }
  if (access.kind === 'allowed' || workActive) {
    const identity = mode === 'organization' && access.kind === 'allowed'
      ? { org: config.orgId, member: access.member } : undefined;
    return <>{children(setWorkActive, access.kind === 'locked', identity, identity ? renew : undefined)}</>;
  }
  return <SafeAreaView style={s.body}>
    <View style={[s.content, { flex: 1, justifyContent: 'center' }]}>
      <Text accessibilityRole="header" style={s.title}>Institute access</Text>
      <Text style={s.muted}>{access.message}</Text>
      {access.device && <>
        <View style={s.card}>
          <Text style={s.fieldLabel}>Device enrollment ID</Text>
          <Text style={s.small}>Institute {config.orgId}. Give this ID to your authorized administrator to request a signed code.</Text>
          <Text selectable style={[s.bodyText, { color: color.purple }]}>{access.device}</Text>
        </View>
        <TextInput accessibilityLabel="Signed enrollment code" style={s.input} value={code} onChangeText={setCode}
          autoCapitalize="none" autoCorrect={false} multiline maxLength={1200} placeholder="Paste signed enrollment code"
          placeholderTextColor={color.muted} />
        <Button label="Activate institute access" disabled={!code.trim()} action={() => {
          const next = readAccess(code.trim());
          setAccess(next);
          if (next.kind === 'allowed') setCode('');
        }} />
      </>}
      {!access.device && <Button label="Retry access check" variant="outline" action={() => setAccess(readAccess())} />}
      <Text style={s.small}>Meeting data stays on this device. Enrollment is checked locally and expires at the time set by your administrator.</Text>
    </View>
  </SafeAreaView>;
}
