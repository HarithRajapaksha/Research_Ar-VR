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
  Dimensions,
  StatusBar,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useApp } from '../context/AppContext';
import { api, Item } from '../api/api';

const { width } = Dimensions.get('window');

export default function WishlistScreen() {
  const { wishlist, toggleWishlist, addToCart } = useApp();
  const router = useRouter();

  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const allItems = await api.items.list();
      setItems(allItems);
    } catch (err) {
      console.error('Error fetching items on explore:', err);
    } finally {
      setLoading(false);
    }
  };

  // Filter items
  const wishlistedItems = items.filter(item => wishlist.includes(item.id));
  
  const searchedItems = searchQuery ? items.filter(item => 
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.categoryName.toLowerCase().includes(searchQuery.toLowerCase())
  ) : [];

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#c5a880" />
        <Text style={styles.loadingText}>LOADING BOUTIQUE...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      
      {/* Search Input Bar */}
      <View style={styles.searchBar}>
        <Ionicons name="search-outline" size={18} color="#c5a880" style={styles.searchIcon} />
        <TextInput
          placeholder="Search collections, stones, metals..."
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

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {searchQuery ? (
          // --- SEARCH RESULTS MODE ---
          <View style={styles.section}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>Search Results</Text>
              <Text style={styles.itemCountText}>{searchedItems.length} found</Text>
            </View>
            
            {searchedItems.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Ionicons name="alert-circle-outline" size={40} color="#c5a880" style={styles.emptyIcon} />
                <Text style={styles.emptyText}>No creations found for "{searchQuery}"</Text>
              </View>
            ) : (
              <View style={styles.gridContainer}>
                {searchedItems.map(item => (
                  <ProductItem 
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
        ) : (
          // --- WISHLIST MODE ---
          <View style={styles.section}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionTitle}>My Wishlist</Text>
              <Text style={styles.itemCountText}>{wishlistedItems.length} items</Text>
            </View>

            {wishlistedItems.length === 0 ? (
              <View style={styles.emptyBoutiqueContainer}>
                <Ionicons name="heart-outline" size={56} color="#c5a880" style={styles.emptyHeart} />
                <Text style={styles.emptyTitle}>YOUR WISHLIST IS EMPTY</Text>
                <Text style={styles.emptyDesc}>
                  Discover our exclusive selection of engagement rings and diamonds, and tap the heart icon to save your favorites here.
                </Text>
                <TouchableOpacity 
                  style={styles.exploreButton} 
                  onPress={() => router.push('/')}
                  activeOpacity={0.8}
                >
                  <Text style={styles.exploreButtonText}>DISCOVER THE COLLECTIONS</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.gridContainer}>
                {wishlistedItems.map(item => (
                  <ProductItem 
                    key={item.id} 
                    item={item} 
                    isWishlisted={true}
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
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

// Inner Component for Grid Product Item
interface ProductItemProps {
  item: Item;
  isWishlisted: boolean;
  onWishlistToggle: () => void;
  onAddToCart: () => void;
  onPress: () => void;
}

function ProductItem({ item, isWishlisted, onWishlistToggle, onAddToCart, onPress }: ProductItemProps) {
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
        </View>
      </TouchableOpacity>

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
    marginTop: 12,
    fontSize: 9,
    letterSpacing: 3,
    color: '#c5a880',
    fontWeight: 'bold',
  },
  searchBar: {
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
  scrollContent: {
    paddingBottom: 40,
  },
  section: {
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
    paddingVertical: 80,
    width: '100%',
  },
  emptyIcon: {
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 12,
    color: '#c5a880',
    fontWeight: '500',
  },
  emptyBoutiqueContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 72,
    paddingHorizontal: 28,
    borderWidth: 1,
    borderColor: '#f4f3ef',
    borderRadius: 4,
    backgroundColor: '#faf9f6',
    marginTop: 10,
  },
  emptyHeart: {
    marginBottom: 16,
  },
  emptyTitle: {
    fontFamily: Platform.OS === 'ios' ? 'Cormorant Garamond' : 'serif',
    fontSize: 18,
    color: '#122b27',
    fontWeight: '600',
    letterSpacing: 1,
    textAlign: 'center',
  },
  emptyDesc: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    lineHeight: 18,
    marginTop: 8,
    marginBottom: 24,
    fontWeight: '300',
  },
  exploreButton: {
    backgroundColor: '#122b27',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 2,
    borderWidth: 1,
    borderColor: '#122b27',
  },
  exploreButtonText: {
    color: '#faf9f6',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
});
