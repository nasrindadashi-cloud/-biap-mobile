import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator, useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { Colors, Brand, Fonts } from '@/constants/theme';

const API_BASE = 'https://biap.dadashi.no/api';

type Props = { onLogin: () => void };

export default function LoginScreen({ onLogin }: Props) {
  const scheme = useColorScheme() ?? 'dark';
  const colors = Colors[scheme];
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async () => {
    setErrorMsg('');
    if (!email || !password) {
      setErrorMsg('لطفاً ایمیل و رمز عبور را وارد کنید');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'خطا در ورود');
        return;
      }
      await AsyncStorage.setItem('accessToken', data.accessToken);
      await AsyncStorage.setItem('user', JSON.stringify(data.user));
      onLogin();
    } catch (e) {
      setErrorMsg('اتصال به سرور برقرار نشد');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Text style={[styles.logo, { color: Brand.saffron }]}>BIAP</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        پلتفرم هوشمند تحلیل مالی و کسب‌وکار
      </Text>

      <View style={{ height: 40 }} />

      <TextInput
        placeholder="ایمیل"
        placeholderTextColor={colors.textSecondary}
        value={email}
        onChangeText={setEmail}
        style={[styles.input, { color: colors.text, backgroundColor: colors.backgroundElement, borderColor: colors.backgroundSelected }]}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <TextInput
        placeholder="رمز عبور"
        placeholderTextColor={colors.textSecondary}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        style={[styles.input, { color: colors.text, backgroundColor: colors.backgroundElement, borderColor: colors.backgroundSelected }]}
      />

      {errorMsg ? <Text style={styles.error}>{errorMsg}</Text> : null}

      <Pressable
        style={[styles.button, { backgroundColor: Brand.saffron, opacity: loading ? 0.7 : 1 }]}
        onPress={handleLogin}
        disabled={loading}
      >
        {loading ? <ActivityIndicator color="#0B1220" /> : <Text style={styles.buttonText}>ورود</Text>}
      </Pressable>

      <Pressable onPress={() => router.push('/register')}>
        <Text style={[styles.link, { color: colors.textSecondary }]}>حساب کاربری ندارید؟ ثبت‌نام</Text>
      </Pressable>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  logo: { fontSize: 40, fontWeight: '900', letterSpacing: 2 },
  subtitle: { fontSize: 14, marginTop: 8, textAlign: 'center', fontFamily: Fonts.sans },
  input: { width: '100%', borderWidth: 1, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, marginBottom: 14, textAlign: 'right', fontSize: 16, fontFamily: Fonts.sans },
  button: { width: '100%', borderRadius: 12, paddingVertical: 16, alignItems: 'center', marginTop: 8 },
  buttonText: { color: '#0B1220', fontSize: 16, fontWeight: '700', fontFamily: Fonts.sans },
  link: { marginTop: 20, fontSize: 13, fontFamily: Fonts.sans },
  error: { color: '#E15B5B', fontSize: 13, marginBottom: 8, textAlign: 'center', fontFamily: Fonts.sans },
});
