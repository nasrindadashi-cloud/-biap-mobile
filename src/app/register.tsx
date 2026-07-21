import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  useColorScheme,
} from 'react-native';
import { router } from 'expo-router';
import { Colors, Brand, Fonts, Spacing } from '@/constants/theme';
import { API_BASE } from '@/lib/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

type Props = { onLogin?: () => void };

export default function RegisterScreen({ onLogin }: Props) {
  const scheme = useColorScheme() ?? 'dark';
  const colors = Colors[scheme];

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [success, setSuccess] = useState(false);

  const validate = (): string | null => {
    if (!name.trim()) return 'نام را وارد کنید';
    if (!email.trim()) return 'ایمیل را وارد کنید';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'ایمیل معتبر وارد کنید';
    if (password.length < 6) return 'رمز عبور باید حداقل ۶ کاراکتر باشد';
    if (password !== confirm) return 'رمز عبور و تکرار آن یکسان نیستند';
    return null;
  };

  const handleRegister = async () => {
    const err = validate();
    if (err) { setErrorMsg(err); return; }
    setErrorMsg('');
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? 'خطا در ثبت‌نام');
        return;
      }
      // If register returns a token, log in automatically
      if (data.accessToken) {
        await AsyncStorage.setItem('accessToken', data.accessToken);
        if (data.user) await AsyncStorage.setItem('user', JSON.stringify(data.user));
        onLogin?.();
      } else {
        setSuccess(true);
      }
    } catch {
      setErrorMsg('اتصال به سرور برقرار نشد');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={[styles.logo, { color: Brand.saffron }]}>BIAP</Text>
        <Text style={[styles.successTitle, { color: colors.text }]}>ثبت‌نام موفق!</Text>
        <Text style={[styles.successSub, { color: colors.textSecondary }]}>
          حساب شما ایجاد شد. اکنون می‌توانید وارد شوید.
        </Text>
        <Pressable
          style={[styles.button, { backgroundColor: Brand.saffron }]}
          onPress={() => router.replace('/')}
        >
          <Text style={styles.buttonText}>ورود به حساب</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.logo, { color: Brand.saffron }]}>BIAP</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          ایجاد حساب کاربری جدید
        </Text>

        <View style={{ height: 32 }} />

        <TextInput
          placeholder="نام و نام خانوادگی"
          placeholderTextColor={colors.textSecondary}
          value={name}
          onChangeText={setName}
          style={[styles.input, { color: colors.text, backgroundColor: colors.backgroundElement, borderColor: colors.backgroundSelected }]}
          textAlign="right"
        />
        <TextInput
          placeholder="ایمیل"
          placeholderTextColor={colors.textSecondary}
          value={email}
          onChangeText={setEmail}
          style={[styles.input, { color: colors.text, backgroundColor: colors.backgroundElement, borderColor: colors.backgroundSelected }]}
          keyboardType="email-address"
          autoCapitalize="none"
          textAlign="right"
        />
        <TextInput
          placeholder="رمز عبور"
          placeholderTextColor={colors.textSecondary}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          style={[styles.input, { color: colors.text, backgroundColor: colors.backgroundElement, borderColor: colors.backgroundSelected }]}
          textAlign="right"
        />
        <TextInput
          placeholder="تکرار رمز عبور"
          placeholderTextColor={colors.textSecondary}
          value={confirm}
          onChangeText={setConfirm}
          secureTextEntry
          style={[styles.input, { color: colors.text, backgroundColor: colors.backgroundElement, borderColor: colors.backgroundSelected }]}
          textAlign="right"
        />

        {errorMsg ? (
          <Text style={styles.error}>{errorMsg}</Text>
        ) : null}

        <Pressable
          style={[styles.button, { backgroundColor: Brand.saffron, opacity: loading ? 0.7 : 1 }]}
          onPress={handleRegister}
          disabled={loading}
        >
          {loading
            ? <ActivityIndicator color="#0B1220" />
            : <Text style={styles.buttonText}>ثبت‌نام</Text>
          }
        </Pressable>

        <Pressable onPress={() => router.back()} style={{ marginTop: Spacing.three }}>
          <Text style={[styles.link, { color: colors.textSecondary }]}>
            حساب دارید؟ وارد شوید
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: Spacing.four, paddingVertical: Spacing.six },
  logo: { fontSize: 40, fontWeight: '900', letterSpacing: 2 },
  subtitle: { fontSize: 14, marginTop: 8, textAlign: 'center', fontFamily: Fonts.sans },
  input: { width: '100%', borderWidth: 1, borderRadius: 12, paddingHorizontal: Spacing.three, paddingVertical: 14, marginBottom: 14, fontSize: 16, fontFamily: Fonts.sans },
  button: { width: '100%', borderRadius: 12, paddingVertical: 16, alignItems: 'center', marginTop: 8 },
  buttonText: { color: '#0B1220', fontSize: 16, fontWeight: '700', fontFamily: Fonts.sans },
  link: { fontSize: 13, fontFamily: Fonts.sans },
  error: { color: '#E15B5B', fontSize: 13, marginBottom: 8, textAlign: 'center', fontFamily: Fonts.sans },
  successTitle: { fontSize: 24, fontFamily: Fonts.sans, marginTop: Spacing.three },
  successSub: { fontSize: 14, fontFamily: Fonts.sans, textAlign: 'center', marginTop: Spacing.two, paddingHorizontal: Spacing.four },
});
