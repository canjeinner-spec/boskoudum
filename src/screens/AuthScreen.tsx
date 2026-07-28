import React from 'react';
import {KeyboardAvoidingView, Platform, StyleSheet, View} from 'react-native';
import type {NativeStackScreenProps} from '@react-navigation/native-stack';
import Animated, {FadeIn, FadeInDown, FadeOut} from 'react-native-reanimated';
import {
  Button,
  CitySkyline,
  Crest,
  Divider,
  Gradient,
  Input,
  Screen,
  SegmentedControl,
  Text,
  useToast,
} from '@/components';
import {palette, spacing} from '@/theme';
import type {RootStackParamList} from '@/navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Auth'>;

type Mode = 'login' | 'register';

const MODES = [
  {value: 'login' as const, label: 'Giriş Yap'},
  {value: 'register' as const, label: 'Kayıt Ol'},
];

/**
 * Screen 2 — Login / Register.
 *
 * One form that morphs between the two modes rather than two screens: the
 * segmented control swaps the fields in place, so switching never costs a
 * navigation transition.
 */
export const AuthScreen = ({navigation}: Props) => {
  const toast = useToast();
  const [mode, setMode] = React.useState<Mode>('login');
  const [email, setEmail] = React.useState('patron@pusu.com');
  const [password, setPassword] = React.useState('••••••••••');
  const [nickname, setNickname] = React.useState('');
  const [busy, setBusy] = React.useState(false);

  const submit = () => {
    setBusy(true);
    // Stands in for the auth request; the real call replaces this.
    setTimeout(() => {
      setBusy(false);
      navigation.replace('Main', {screen: 'Dashboard'});
    }, 700);
  };

  const notImplemented = (provider: string) => {
    toast.show({
      title: `${provider} ile giriş`,
      message: 'Bu sağlayıcı yakında etkinleşecek.',
      tone: 'amber',
      icon: 'info',
    });
  };

  return (
    <Screen scrollable tabBarInset={false} ambient={false} gutter={spacing.xl}>
      <View style={styles.backdrop} pointerEvents="none">
        <CitySkyline height={260} seed={23} style={styles.skyline} />
        <Gradient
          colors={[
            {offset: 0, color: palette.crimson.base, opacity: 0.16},
            {offset: 0.45, color: palette.neutral.void, opacity: 0.9},
            {offset: 1, color: palette.neutral.void, opacity: 1},
          ]}
          start={{x: 0.5, y: 0}}
          end={{x: 0.5, y: 1}}
        />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}>
        <View style={styles.masthead}>
          <Crest size={40} />
          <Text
            accessibilityRole="header"
            variant="wordmark"
            color="bright"
            style={styles.wordmark}>
            PUSU
          </Text>
          <Text variant="cardTitle" color="bright" uppercase style={styles.welcome}>
            Hoş Geldin, Patron.
          </Text>
          <Text variant="bodySmall" color="tertiary" style={styles.subtitle}>
            İmparatorluğunu kurmaya hazır mısın?
          </Text>
        </View>

        <SegmentedControl
          options={MODES}
          value={mode}
          onChange={setMode}
          style={styles.modes}
        />

        <View style={styles.form}>
          {mode === 'register' ? (
            <Animated.View entering={FadeInDown.duration(240)} exiting={FadeOut.duration(140)}>
              <Input
                label="Takma Ad"
                icon="more"
                value={nickname}
                onChangeText={setNickname}
                placeholder="Şehirde bilineceğin isim"
                autoCapitalize="words"
                autoCorrect={false}
                containerStyle={styles.field}
              />
            </Animated.View>
          ) : null}

          <Input
            label="E-Posta"
            icon="idCard"
            value={email}
            onChangeText={setEmail}
            placeholder="patron@pusu.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect={false}
            containerStyle={styles.field}
          />

          <Input
            label="Şifre"
            icon="lock"
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••••"
            secure
            autoCapitalize="none"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            action={
              mode === 'login'
                ? {
                    label: 'Şifremi Unuttum?',
                    onPress: () =>
                      toast.show({
                        title: 'Sıfırlama bağlantısı gönderildi',
                        message: email,
                        tone: 'green',
                        icon: 'check',
                      }),
                  }
                : undefined
            }
            containerStyle={styles.field}
          />

          <Button
            label={mode === 'login' ? 'Giriş Yap' : 'Hesabı Oluştur'}
            onPress={submit}
            loading={busy}
            variant="primary"
            size="lg"
            style={styles.submit}
          />
        </View>

        <View style={styles.dividerRow}>
          <Divider style={styles.dividerLine} gap={0} />
          <Text variant="caption" color="tertiary" style={styles.dividerLabel}>
            veya
          </Text>
          <Divider style={styles.dividerLine} gap={0} />
        </View>

        <Animated.View entering={FadeIn.delay(160).duration(320)} style={styles.providers}>
          <Button
            label="Google ile Devam Et"
            icon="grid"
            onPress={() => notImplemented('Google')}
            variant="secondary"
            size="md"
            fullWidth
          />
          <Button
            label="Apple ile Devam Et"
            icon="star"
            onPress={() => notImplemented('Apple')}
            variant="secondary"
            size="md"
            fullWidth
          />
        </Animated.View>

        <Text variant="caption" color="tertiary" style={styles.legal}>
          {"Devam ederek Kullanım Koşulları ve Gizlilik Politikası'nı kabul edersin."}
        </Text>
      </KeyboardAvoidingView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  skyline: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    opacity: 0.7,
  },
  masthead: {
    alignItems: 'center',
    paddingTop: spacing.huge,
    paddingBottom: spacing.xxl,
  },
  wordmark: {
    marginTop: spacing.sm,
    textShadowColor: palette.crimson.glow,
    textShadowOffset: {width: 0, height: 0},
    textShadowRadius: 24,
  },
  welcome: {
    marginTop: spacing.lg,
    letterSpacing: 1.6,
  },
  subtitle: {
    marginTop: spacing.xxs,
  },
  modes: {
    marginBottom: spacing.xl,
  },
  form: {
    gap: spacing.md,
  },
  field: {
    marginBottom: 0,
  },
  submit: {
    marginTop: spacing.xs,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing.xl,
  },
  dividerLine: {
    flex: 1,
    width: undefined,
  },
  dividerLabel: {
    marginHorizontal: spacing.md,
  },
  providers: {
    gap: spacing.sm,
  },
  legal: {
    textAlign: 'center',
    marginTop: spacing.xl,
    lineHeight: 16,
  },
});
