import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Platform,
  Alert,
  StatusBar,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';

const { width } = Dimensions.get('window');

export default function ProfileScreen() {
  const {
    user,
    isReady,
    login,
    register,
    logout,
    wishlist,
    cart,
  } = useApp();

  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async () => {
    if (!username.trim() || !password.trim()) {
      setError('Please fill in all fields.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      if (authMode === 'login') {
        await login(username.trim(), password.trim());
      } else {
        await register(username.trim(), password.trim());
      }
      setUsername('');
      setPassword('');
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out of your account?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: logout },
      ]
    );
  };

  // ─── LOADING STATE ───────────────────────────────────────────────
  if (!isReady) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
        <View style={styles.centeredLoader}>
          <ActivityIndicator size="large" color="#c5a880" />
          <Text style={styles.loaderText}>RESTORING SESSION...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // ─── AUTHENTICATED ────────────────────────────────────────────────
  if (user) {
    const initials = user.username.slice(0, 2).toUpperCase();
    const cartCount = cart.items.reduce((sum, i) => sum + i.quantity, 0);

    return (
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <StatusBar barStyle="light-content" backgroundColor="#122b27" />

        {/* ── HERO BANNER ── */}
        <View style={styles.heroBanner}>
          <View style={styles.heroAvatar}>
            <Text style={styles.heroAvatarText}>{initials}</Text>
          </View>
          <Text style={styles.heroGreeting}>WELCOME BACK</Text>
          <Text style={styles.heroName}>{user.username}</Text>
          <View style={styles.heroBadge}>
            <Ionicons name="shield-checkmark" size={10} color="#c5a880" />
            <Text style={styles.heroBadgeText}>{user.role.toUpperCase()} MEMBER</Text>
          </View>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.authScrollContent}
        >
          {/* ── STATS ROW ── */}
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Ionicons name="heart" size={20} color="#c5a880" />
              <Text style={styles.statNumber}>{wishlist.length}</Text>
              <Text style={styles.statLabel}>Wishlist</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statCard}>
              <Ionicons name="bag-handle" size={20} color="#c5a880" />
              <Text style={styles.statNumber}>{cartCount}</Text>
              <Text style={styles.statLabel}>In Bag</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statCard}>
              <Ionicons name="star" size={20} color="#c5a880" />
              <Text style={styles.statNumber}>0</Text>
              <Text style={styles.statLabel}>Orders</Text>
            </View>
          </View>

          {/* ── QUICK LINKS ── */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>MY ACCOUNT</Text>

            {[
              { icon: 'heart-outline', label: 'My Wishlist', sub: `${wishlist.length} saved items` },
              { icon: 'bag-handle-outline', label: 'Shopping Bag', sub: `${cartCount} item${cartCount !== 1 ? 's' : ''}` },
              { icon: 'receipt-outline', label: 'Order History', sub: 'View past orders' },
              { icon: 'location-outline', label: 'Delivery Address', sub: 'Manage addresses' },
            ].map((item, idx) => (
              <View key={idx} style={styles.menuRow}>
                <View style={styles.menuIcon}>
                  <Ionicons name={item.icon as any} size={18} color="#122b27" />
                </View>
                <View style={styles.menuText}>
                  <Text style={styles.menuLabel}>{item.label}</Text>
                  <Text style={styles.menuSub}>{item.sub}</Text>
                </View>
                <Ionicons name="chevron-forward" size={16} color="#c5a880" />
              </View>
            ))}
          </View>

          {/* ── SIGN OUT ── */}
          <TouchableOpacity
            style={styles.signOutBtn}
            onPress={handleLogout}
            activeOpacity={0.8}
          >
            <Ionicons name="log-out-outline" size={18} color="#ef4444" />
            <Text style={styles.signOutText}>SIGN OUT OF ACCOUNT</Text>
          </TouchableOpacity>

          {/* ── BRAND FOOTER ── */}
          <View style={styles.brandFooter}>
            <Text style={styles.brandName}>RANRU JEWELLERS</Text>
            <Text style={styles.brandTagline}>Crafted with love, worn forever</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // ─── GUEST / SIGN-IN ─────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.guestScrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* ── BRAND HERO ── */}
        <View style={styles.guestHero}>
          <View style={styles.guestLogoRing}>
            <Ionicons name="diamond-outline" size={32} color="#c5a880" />
          </View>
          <Text style={styles.guestBrand}>RANRU JEWELLERS</Text>
          <Text style={styles.guestTagline}>
            Sign in to access your wishlist,{'\n'}shopping bag and exclusive offers
          </Text>
        </View>

        {/* ── TABS ── */}
        <View style={styles.tabRow}>
          <TouchableOpacity
            style={[styles.tab, authMode === 'login' && styles.tabActive]}
            onPress={() => { setAuthMode('login'); setError(''); }}
          >
            <Text style={[styles.tabText, authMode === 'login' && styles.tabTextActive]}>
              SIGN IN
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, authMode === 'register' && styles.tabActive]}
            onPress={() => { setAuthMode('register'); setError(''); }}
          >
            <Text style={[styles.tabText, authMode === 'register' && styles.tabTextActive]}>
              REGISTER
            </Text>
          </TouchableOpacity>
        </View>

        {/* ── FORM CARD ── */}
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>
            {authMode === 'login' ? 'Welcome back' : 'Create your account'}
          </Text>
          <Text style={styles.formSub}>
            {authMode === 'login'
              ? 'Enter your credentials to continue'
              : 'Join thousands of jewellery lovers'}
          </Text>

          {error ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle-outline" size={15} color="#ef4444" />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {/* Username */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>USERNAME</Text>
            <View style={styles.fieldRow}>
              <Ionicons name="person-outline" size={16} color="#c5a880" style={styles.fieldIcon} />
              <TextInput
                style={styles.fieldInput}
                placeholder="e.g. guestuser"
                placeholderTextColor="#bbb"
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
          </View>

          {/* Password */}
          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>PASSWORD</Text>
            <View style={styles.fieldRow}>
              <Ionicons name="lock-closed-outline" size={16} color="#c5a880" style={styles.fieldIcon} />
              <TextInput
                style={styles.fieldInput}
                placeholder="••••••••"
                placeholderTextColor="#bbb"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <TouchableOpacity onPress={() => setShowPassword(p => !p)}>
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={18}
                  color="#aaa"
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Submit */}
          <TouchableOpacity
            style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
            onPress={handleSubmit}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#faf9f6" />
            ) : (
              <>
                <Ionicons name={authMode === 'login' ? 'log-in-outline' : 'person-add-outline'} size={16} color="#faf9f6" />
                <Text style={styles.submitBtnText}>
                  {authMode === 'login' ? 'ACCESS BOUTIQUE' : 'CREATE ACCOUNT'}
                </Text>
              </>
            )}
          </TouchableOpacity>

          {/* Toggle */}
          <View style={styles.toggleRow}>
            <Text style={styles.toggleText}>
              {authMode === 'login' ? "Don't have an account? " : 'Already registered? '}
            </Text>
            <TouchableOpacity onPress={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setError(''); }}>
              <Text style={styles.toggleLink}>
                {authMode === 'login' ? 'Register here' : 'Sign in here'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── BENEFITS ROW ── */}
        <View style={styles.benefitsRow}>
          {[
            { icon: 'heart-outline', label: 'Wishlist' },
            { icon: 'bag-handle-outline', label: 'Fast Checkout' },
            { icon: 'notifications-outline', label: 'Exclusive Offers' },
          ].map((b, i) => (
            <View key={i} style={styles.benefit}>
              <Ionicons name={b.icon as any} size={20} color="#c5a880" />
              <Text style={styles.benefitLabel}>{b.label}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#ffffff',
  },

  // Loader
  centeredLoader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loaderText: {
    marginTop: 12,
    fontSize: 9,
    letterSpacing: 3,
    color: '#c5a880',
    fontWeight: 'bold',
  },

  // ── AUTHENTICATED ──────────────────────────────
  heroBanner: {
    backgroundColor: '#122b27',
    alignItems: 'center',
    paddingTop: 32,
    paddingBottom: 36,
    paddingHorizontal: 24,
  },
  heroAvatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(197,168,128,0.15)',
    borderWidth: 2,
    borderColor: '#c5a880',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  heroAvatarText: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#c5a880',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  heroGreeting: {
    fontSize: 9,
    color: 'rgba(197,168,128,0.7)',
    letterSpacing: 3,
    fontWeight: 'bold',
  },
  heroName: {
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    fontSize: 28,
    color: '#faf9f6',
    fontWeight: '600',
    marginTop: 4,
    letterSpacing: 0.5,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(197,168,128,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(197,168,128,0.3)',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 20,
    marginTop: 10,
  },
  heroBadgeText: {
    fontSize: 9,
    color: '#c5a880',
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },

  authScrollContent: {
    paddingBottom: 48,
  },

  // Stats
  statsRow: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    marginHorizontal: 20,
    marginTop: -18,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#f0ede6',
    padding: 16,
    shadowColor: '#122b27',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 6,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  statNumber: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#122b27',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  statLabel: {
    fontSize: 9,
    color: '#999',
    letterSpacing: 1,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  statDivider: {
    width: 1,
    backgroundColor: '#f0ede6',
    marginVertical: 4,
  },

  // Menu section
  section: {
    marginHorizontal: 20,
    marginBottom: 24,
  },
  sectionLabel: {
    fontSize: 9,
    color: '#c5a880',
    fontWeight: 'bold',
    letterSpacing: 2,
    marginBottom: 12,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f8f6f2',
    gap: 14,
  },
  menuIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#faf9f6',
    borderWidth: 1,
    borderColor: '#f0ede6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuText: {
    flex: 1,
  },
  menuLabel: {
    fontSize: 13,
    color: '#122b27',
    fontWeight: '600',
  },
  menuSub: {
    fontSize: 11,
    color: '#aaa',
    marginTop: 2,
  },

  // Sign out
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginHorizontal: 20,
    paddingVertical: 14,
    borderWidth: 1.5,
    borderColor: '#fee2e2',
    borderRadius: 8,
    backgroundColor: '#fff5f5',
    marginBottom: 32,
  },
  signOutText: {
    color: '#ef4444',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },

  // Brand footer
  brandFooter: {
    alignItems: 'center',
    paddingBottom: 8,
  },
  brandName: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#c5a880',
    letterSpacing: 3,
  },
  brandTagline: {
    fontSize: 10,
    color: '#ccc',
    marginTop: 4,
    fontStyle: 'italic',
  },

  // ── GUEST ──────────────────────────────────────
  guestScrollContent: {
    paddingBottom: 48,
  },

  guestHero: {
    alignItems: 'center',
    paddingTop: 40,
    paddingBottom: 32,
    paddingHorizontal: 24,
    backgroundColor: '#faf9f6',
    borderBottomWidth: 1,
    borderBottomColor: '#f0ede6',
  },
  guestLogoRing: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 1.5,
    borderColor: '#c5a880',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    marginBottom: 16,
  },
  guestBrand: {
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    fontSize: 18,
    fontWeight: '700',
    color: '#122b27',
    letterSpacing: 3,
    marginBottom: 10,
  },
  guestTagline: {
    fontSize: 13,
    color: '#888',
    textAlign: 'center',
    lineHeight: 20,
    fontWeight: '300',
  },

  // Tabs
  tabRow: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginTop: 24,
    marginBottom: 4,
    borderRadius: 8,
    backgroundColor: '#f4f3ef',
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 6,
  },
  tabActive: {
    backgroundColor: '#122b27',
    shadowColor: '#122b27',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  tabText: {
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1.5,
    color: '#aaa',
  },
  tabTextActive: {
    color: '#faf9f6',
  },

  // Form card
  formCard: {
    marginHorizontal: 20,
    marginTop: 16,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#f0ede6',
    padding: 24,
    shadowColor: '#122b27',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  formTitle: {
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    fontSize: 22,
    color: '#122b27',
    fontWeight: '600',
    marginBottom: 4,
  },
  formSub: {
    fontSize: 12,
    color: '#aaa',
    marginBottom: 20,
    fontWeight: '300',
  },

  // Error
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fca5a5',
    borderRadius: 8,
    padding: 10,
    marginBottom: 16,
  },
  errorText: {
    fontSize: 12,
    color: '#b91c1c',
    flex: 1,
    lineHeight: 16,
  },

  // Field
  fieldGroup: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#c5a880',
    letterSpacing: 1.5,
    marginBottom: 6,
  },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#f0ede6',
    borderRadius: 10,
    backgroundColor: '#faf9f6',
    paddingHorizontal: 14,
    height: 50,
    gap: 10,
  },
  fieldIcon: {},
  fieldInput: {
    flex: 1,
    fontSize: 14,
    color: '#122b27',
  },

  // Submit
  submitBtn: {
    backgroundColor: '#122b27',
    height: 50,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 8,
    shadowColor: '#122b27',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  submitBtnDisabled: {
    opacity: 0.7,
  },
  submitBtnText: {
    color: '#faf9f6',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 2,
  },

  // Toggle
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#f0ede6',
  },
  toggleText: {
    fontSize: 13,
    color: '#999',
  },
  toggleLink: {
    fontSize: 13,
    color: '#c5a880',
    fontWeight: 'bold',
  },

  // Benefits
  benefitsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginHorizontal: 20,
    marginTop: 28,
    backgroundColor: '#faf9f6',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#f0ede6',
    padding: 20,
  },
  benefit: {
    alignItems: 'center',
    gap: 8,
  },
  benefitLabel: {
    fontSize: 10,
    color: '#888',
    fontWeight: '600',
    letterSpacing: 0.5,
  },
});
