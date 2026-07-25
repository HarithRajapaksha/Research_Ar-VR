import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  ScrollView, 
  TextInput, 
  TouchableOpacity, 
  ActivityIndicator, 
  Platform,
  ImageBackground,
  Dimensions,
  StatusBar,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useApp } from '../context/AppContext';
import { api, Category, Item } from '../api/api';

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const { wishlist, toggleWishlist, addToCart, apiBaseUrl } = useApp();
  const router = useRouter();

  // API Data States
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [connError, setConnError] = useState(false);

  useEffect(() => {
    fetchData();
  }, [apiBaseUrl]); // Re-fetch when API base URL changes

  const fetchData = async () => {
    setLoading(true);
    setConnError(false);
    try {
      const cats = await api.categories.list();
      setCategories(cats);
      const allItems = await api.items.list();
      setItems(allItems);
    } catch (err) {
      console.error('Error fetching storefront data:', err);
      setConnError(true);
    } finally {
      setLoading(false);
    }
  };

  // Filter items based on category and search query
  const filteredItems = items.filter(item => {
    const matchesCategory = selectedCategory === null || item.categoryId === selectedCategory;
    const matchesSearch = searchQuery === '' || 
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.categoryName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="dark-content" />
        <ActivityIndicator size="large" color="#c5a880" />
        <Text style={styles.loadingText}>LOADING RANRU BOUTIQUE...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      
      {/* --- LUXURY HEADER --- */}
      <View style={styles.header}>
        <View>
          <Text style={styles.brandTitle}>RANRU</Text>
          <Text style={styles.brandSubtitle}>FINE JEWELRY</Text>
        </View>
        <TouchableOpacity 
          onPress={() => router.push('/cart')} 
          style={styles.cartHeaderButton}
          activeOpacity={0.7}
        >
          <Ionicons name="bag-handle-outline" size={22} color="#122b27" />
          <View style={styles.cartBadgeDot} />
        </TouchableOpacity>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* --- CONNECTION FAILURE CALLOUT --- */}
        {connError ? (
          <View style={styles.connErrorCard}>
            <View style={styles.connErrorHeader}>
              <Ionicons name="wifi-outline" size={24} color="#a88d65" />
              <Text style={styles.connErrorTitle}>Offline Mode / Connection Failed</Text>
            </View>
            <Text style={styles.connErrorDesc}>
              Could not communicate with the backend server at: {"\n"}
              <Text style={styles.urlHighlight}>{apiBaseUrl || "not configured"}</Text>. {"\n\n"}
              Please ensure your C# backend is running. You can update the API server URL in the settings.
            </Text>
            <TouchableOpacity 
              style={styles.connErrorBtn}
              onPress={() => router.push('/profile')}
            >
              <Text style={styles.connErrorBtnText}>CONFIGURE SERVER CONNECTION</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {/* --- HERO BANNER --- */}
        <ImageBackground
          source={{ uri: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=800&q=80' }}
          style={styles.heroBanner}
          imageStyle={styles.heroImage}
        >
          <View style={styles.heroOverlay}>
            <Text style={styles.heroSubtitle}>EXQUISITE CREATIONS</Text>
            <Text style={styles.heroTitle}>The Eternal Diamond</Text>
            <Text style={styles.heroDesc}>
              Sourced responsibly and styled meticulously. Find the perfect ring configuration that reflects your lifelong devotion.
            </Text>
            <TouchableOpacity 
              style={styles.heroButton}
              onPress={() => setSelectedCategory(null)}
              activeOpacity={0.8}
            >
              <Text style={styles.heroButtonText}>DISCOVER THE COLLECTION</Text>
            </TouchableOpacity>
          </View>
        </ImageBackground>

        {/* --- SEARCH BAR --- */}
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={18} color="#c5a880" style={styles.searchIcon} />
          <TextInput
            placeholder="Search our boutique catalog..."
            placeholderTextColor="#a88d65"
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => setSearchQuery('')} style={styles.clearSearchBtn}>
              <Ionicons name="close-circle" size={16} color="#c5a880" />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* --- CATEGORIES SELECTOR --- */}
        <View style={styles.categoriesSection}>
          <Text style={styles.sectionLabel}>COLLECTIONS</Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesScroll}
          >
            <TouchableOpacity
              onPress={() => setSelectedCategory(null)}
              style={[
                styles.categoryTab,
                selectedCategory === null && styles.categoryTabActive
              ]}
              activeOpacity={0.8}
            >
              <Text style={[
                styles.categoryTabText,
                selectedCategory === null && styles.categoryTabTextActive
              ]}>All Jewelry</Text>
            </TouchableOpacity>

            {categories.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                onPress={() => setSelectedCategory(cat.id)}
                style={[
                  styles.categoryTab,
                  selectedCategory === cat.id && styles.categoryTabActive
                ]}
                activeOpacity={0.8}
              >
                <Text style={[
                  styles.categoryTabText,
                  selectedCategory === cat.id && styles.categoryTabTextActive
                ]}>{cat.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* --- ITEMS LISTING GRID --- */}
        <View style={styles.itemsSection}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>
              {selectedCategory 
                ? categories.find(c => c.id === selectedCategory)?.name 
                : 'Signature Settings'}
            </Text>
            <Text style={styles.itemCountText}>{filteredItems.length} styles</Text>
          </View>

          {filteredItems.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons name="sparkles-outline" size={40} color="#c5a880" />
              <Text style={styles.emptyText}>No creations found in this collection.</Text>
            </View>
          ) : (
            <View style={styles.gridContainer}>
              {filteredItems.map((item) => (
                <ProductCard 
                  key={item.id} 
                  item={item} 
                  isWishlisted={wishlist.includes(item.id)}
                  onWishlistToggle={() => toggleWishlist(item.id)}
                  onAddToCart={async () => {
                    try {
                      await addToCart(item.id);
                      Alert.alert("Success", "Item added to your shopping bag!");
                    } catch (err: any) {
                      if (err.message === "AUTH_REQUIRED") {
                        Alert.alert(
                          "Sign In Required",
                          "Please sign in or register to add items to your shopping bag.",
                          [
                            { text: "Cancel", style: "cancel" },
                            { text: "Sign In", onPress: () => router.navigate('/profile') }
                          ]
                        );
                      } else {
                        Alert.alert("Error", err.message || "Failed to add item to bag");
                      }
                    }
                  }}
                  onPress={() => router.push(`/product/${item.id}` as any)}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// Inner Product Card Component
interface ProductCardProps {
  item: Item;
  isWishlisted: boolean;
  onWishlistToggle: () => void;
  onAddToCart: () => void;
  onPress: () => void;
}

function ProductCard({ item, isWishlisted, onWishlistToggle, onAddToCart, onPress }: ProductCardProps) {
  return (
    <View style={styles.card}>
      <TouchableOpacity onPress={onPress} activeOpacity={0.95}>
        <View style={styles.cardImageContainer}>
          <Image 
            source={{ uri: item.imageUrls[0] || 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=400&q=80' }} 
            style={styles.cardImage}
          />
          <TouchableOpacity 
            style={styles.wishlistButton} 
            onPress={onWishlistToggle}
            activeOpacity={0.7}
          >
            <Ionicons 
              name={isWishlisted ? "heart" : "heart-outline"} 
              size={18} 
              color={isWishlisted ? "#ef4444" : "#122b27"} 
            />
          </TouchableOpacity>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>PERFECT MATCH</Text>
          </View>
        </View>
      </TouchableOpacity>

      {/* Swatches Indicators */}
      <View style={styles.swatchContainer}>
        <View style={[styles.swatch, { backgroundColor: '#e5c185', borderColor: '#c5a880' }]} />
        <View style={[styles.swatch, { backgroundColor: '#e5e5e5', borderColor: '#b5b5b5' }]} />
        <View style={[styles.swatch, { backgroundColor: '#dcae96', borderColor: '#c29b84' }]} />
      </View>

      <View style={styles.cardInfo}>
        <Text style={styles.cardCategory}>{item.categoryName.toUpperCase()}</Text>
        <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
          <Text style={styles.cardTitle} numberOfLines={1}>{item.name}</Text>
        </TouchableOpacity>
        <Text style={styles.cardPrice}>
          ${item.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
        </Text>
      </View>

      <TouchableOpacity 
        style={styles.addToCartButton} 
        onPress={onAddToCart}
        activeOpacity={0.8}
      >
        <Ionicons name="bag-handle" size={13} color="#faf9f6" />
        <Text style={styles.addToCartText}>ADD TO BAG</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  loadingText: {
    marginTop: 14,
    fontSize: 9,
    letterSpacing: 3,
    color: '#c5a880',
    fontWeight: 'bold',
  },
  header: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#f4f3ef',
  },
  brandTitle: {
    fontFamily: Platform.OS === 'ios' ? 'Cormorant Garamond' : 'serif',
    fontSize: 22,
    fontWeight: '700',
    color: '#122b27',
    letterSpacing: 4,
  },
  brandSubtitle: {
    fontSize: 7,
    color: '#c5a880',
    fontWeight: 'bold',
    letterSpacing: 2,
    marginTop: -2,
    alignSelf: 'center',
  },
  cartHeaderButton: {
    padding: 8,
    position: 'relative',
  },
  cartBadgeDot: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#c5a880',
  },
  scrollContent: {
    paddingBottom: 40,
  },
  connErrorCard: {
    backgroundColor: '#faf9f6',
    borderWidth: 1,
    borderColor: '#c5a880',
    borderRadius: 4,
    marginHorizontal: 16,
    marginTop: 16,
    padding: 16,
  },
  connErrorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  connErrorTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#122b27',
  },
  connErrorDesc: {
    fontSize: 11,
    color: '#666',
    lineHeight: 16,
  },
  urlHighlight: {
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    fontWeight: 'bold',
    color: '#a88d65',
  },
  connErrorBtn: {
    backgroundColor: '#122b27',
    paddingVertical: 10,
    borderRadius: 2,
    alignItems: 'center',
    marginTop: 12,
  },
  connErrorBtnText: {
    color: '#faf9f6',
    fontSize: 9,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
  heroBanner: {
    width: '100%',
    height: 280,
    justifyContent: 'center',
  },
  heroImage: {
    resizeMode: 'cover',
  },
  heroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(18, 43, 39, 0.5)',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  heroSubtitle: {
    fontSize: 8,
    color: '#c5a880',
    fontWeight: 'bold',
    letterSpacing: 3,
    marginBottom: 6,
  },
  heroTitle: {
    fontFamily: Platform.OS === 'ios' ? 'Cormorant Garamond' : 'serif',
    fontSize: 32,
    color: '#faf9f6',
    fontWeight: '400',
    marginBottom: 10,
    letterSpacing: 1,
  },
  heroDesc: {
    fontSize: 12,
    color: '#f4f3ef',
    lineHeight: 18,
    marginBottom: 20,
    maxWidth: '90%',
    fontWeight: '300',
  },
  heroButton: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: '#c5a880',
    backgroundColor: 'transparent',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 2,
  },
  heroButtonText: {
    color: '#faf9f6',
    fontSize: 9,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#faf9f6',
    borderWidth: 1,
    borderColor: '#f4f3ef',
    borderRadius: 4,
    marginHorizontal: 16,
    marginVertical: 16,
    paddingHorizontal: 14,
    height: 48,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#122b27',
  },
  clearSearchBtn: {
    padding: 4,
  },
  categoriesSection: {
    marginBottom: 20,
  },
  sectionLabel: {
    fontSize: 8,
    color: '#c5a880',
    fontWeight: 'bold',
    letterSpacing: 2.5,
    marginHorizontal: 16,
    marginBottom: 10,
  },
  categoriesScroll: {
    paddingHorizontal: 16,
    gap: 10,
  },
  categoryTab: {
    backgroundColor: '#faf9f6',
    borderWidth: 1,
    borderColor: '#f4f3ef',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 2,
  },
  categoryTabActive: {
    backgroundColor: '#122b27',
    borderColor: '#122b27',
  },
  categoryTabText: {
    fontSize: 12,
    color: '#60646C',
    fontWeight: '500',
    letterSpacing: 0.5,
  },
  categoryTabTextActive: {
    color: '#faf9f6',
    fontWeight: 'bold',
  },
  itemsSection: {
    paddingHorizontal: 16,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#f4f3ef',
    paddingBottom: 10,
    marginBottom: 16,
  },
  sectionTitle: {
    fontFamily: Platform.OS === 'ios' ? 'Cormorant Garamond' : 'serif',
    fontSize: 22,
    color: '#122b27',
    fontWeight: '500',
  },
  itemCountText: {
    fontSize: 10,
    color: '#888',
    fontStyle: 'italic',
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 16,
  },
  card: {
    width: (width - 48) / 2,
    backgroundColor: '#ffffff',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(244, 243, 239, 0.7)',
    padding: 8,
    borderRadius: 4,
    shadowColor: '#122b27',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  cardImageContainer: {
    position: 'relative',
    width: '100%',
    aspectRatio: 1,
    backgroundColor: '#faf9f6',
    borderRadius: 2,
    overflow: 'hidden',
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  wishlistButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#ffffff',
    padding: 6,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  badge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: '#c5a880',
    paddingVertical: 3,
    paddingHorizontal: 6,
    borderRadius: 1,
  },
  badgeText: {
    fontSize: 6,
    color: '#faf9f6',
    fontWeight: 'bold',
    letterSpacing: 1.2,
  },
  swatchContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginTop: 10,
  },
  swatch: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
    borderWidth: 1,
  },
  cardInfo: {
    marginTop: 8,
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  cardCategory: {
    fontSize: 8,
    color: '#c5a880',
    letterSpacing: 1.5,
    fontWeight: 'bold',
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: '500',
    color: '#122b27',
    marginTop: 4,
    textAlign: 'center',
  },
  cardPrice: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#60646C',
    marginTop: 4,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  addToCartButton: {
    backgroundColor: '#122b27',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    marginTop: 12,
    borderRadius: 2,
    gap: 6,
  },
  addToCartText: {
    color: '#faf9f6',
    fontSize: 9,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
    width: '100%',
  },
  emptyText: {
    marginTop: 12,
    fontSize: 12,
    color: '#c5a880',
    fontWeight: '500',
    letterSpacing: 0.5,
  },
});
