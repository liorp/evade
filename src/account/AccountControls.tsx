import { ActivityIndicator, Alert, Platform, Text, View } from 'react-native';
import { getRemoteFlags } from '../config/flags';
import { COLORS } from '../const/colors';
import { GlassButton } from '../ui/GlassButton';
import { HelpButton } from '../ui/HelpButton';
import { isExpoGo, isWeb } from '../utils/environment';
import { deleteAccount, retrySync, signIn, signOutAccount, useAccount } from './account';

const APPLE_SIGN_IN_ENABLED = false;

export function AccountControls() {
  const account = useAccount();
  if (isWeb || isExpoGo || (!getRemoteFlags().ff_accounts && !account.uid)) return null;
  const confirmDelete = () =>
    Alert.alert(
      'Delete account',
      'Remove your account and synced data. Data on this device stays.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete account', style: 'destructive', onPress: () => void deleteAccount() },
      ],
    );
  return (
    <View style={{ gap: 12, marginBottom: 24 }} testID="settings.account">
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ color: COLORS.text, fontSize: 18 }}>Account</Text>
        <HelpButton
          topic="Account"
          testID="settings.help.account"
          text="Sign in to keep your data on all your devices. Your diamonds, cosmetics, scores and settings sync. Add Google sign-in on your iPhone to use the same account on Android. Deleting your account keeps data on this device. Delete Apple-linked accounts on an iPhone."
        />
      </View>
      {account.uid ? (
        <SignedInControls
          providers={account.providers}
          busy={account.busy}
          confirmDelete={confirmDelete}
        />
      ) : (
        <>
          <Text style={{ color: COLORS.textMuted }}>Keep your data across devices</Text>
          {APPLE_SIGN_IN_ENABLED && Platform.OS === 'ios' && (
            <AppleSignInButton disabled={account.busy} />
          )}
          <GlassButton
            title="Sign in with Google"
            testID="settings.account.google"
            disabled={account.busy}
            onPress={() => void signIn('google')}
          />
        </>
      )}
      {(account.status === 'SigningIn' || account.status === 'Deleting') && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <ActivityIndicator size="small" color={COLORS.chromeGold} />
          <Text style={{ color: COLORS.textMuted }}>
            {account.status === 'Deleting' ? 'Deleting account...' : 'Signing in...'}
          </Text>
        </View>
      )}
      {account.error && (
        <>
          <Text style={{ color: '#FF4D4D', fontSize: 14 }} testID="settings.account.error">
            {account.error}
          </Text>
          {account.uid !== null && (
            <GlassButton title="Retry sync" variant="secondary" onPress={retrySync} />
          )}
        </>
      )}
    </View>
  );
}
function SignedInControls({
  providers,
  busy,
  confirmDelete,
}: {
  providers: string[];
  busy: boolean;
  confirmDelete: () => void;
}) {
  return (
    <>
      <Text style={{ color: COLORS.textMuted }}>Signed in</Text>
      {!providers.includes('google.com') && (
        <GlassButton
          title="Add Google sign-in"
          disabled={busy}
          testID="settings.account.link-google"
          onPress={() => void signIn('google', true)}
        />
      )}
      <GlassButton
        title="Sign out"
        variant="secondary"
        disabled={busy}
        testID="settings.account.sign-out"
        onPress={() => void signOutAccount()}
      />
      <GlassButton
        title="Delete account"
        variant="danger"
        disabled={busy}
        testID="settings.account.delete"
        onPress={confirmDelete}
      />
    </>
  );
}

function AppleSignInButton({ disabled }: { disabled: boolean }) {
  const {
    AppleButton,
  }: typeof import('@invertase/react-native-apple-authentication') = require('@invertase/react-native-apple-authentication');
  return (
    <View pointerEvents={disabled ? 'none' : 'auto'} accessibilityState={{ disabled }}>
      <AppleButton
        testID="settings.account.apple"
        buttonStyle={AppleButton.Style.WHITE}
        buttonType={AppleButton.Type.SIGN_IN}
        cornerRadius={0}
        style={{ width: '100%', height: 48 }}
        onPress={() => void signIn('apple')}
      />
    </View>
  );
}
