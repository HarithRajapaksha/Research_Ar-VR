import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  ActivityIndicator,
  Platform,
  Dimensions,
  StatusBar,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../../context/AppContext';
import { api, Item } from '../../api/api';

const { width } = Dimensions.get('window');

const sizes = ['5.0', '6.0', '7.0', '8.0', '9.0'];

const metalColors = {
  yellow: { name: '18K Yellow Gold', color: '#e5c185', border: '#c5a880' },
  white: { name: '18K White Gold', color: '#e5e5e5', border: '#b5b5b5' },
  rose: { name: '18K Rose Gold', color: '#dcae96', border: '#c29b84' },
};

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { wishlist, toggleWishlist, addToCart } = useApp();
  const router = useRouter();

  const [product, setProduct] = useState<Item | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Customization States
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [activeMetal, setActiveMetal] = useState<'yellow' | 'white' | 'rose'>('yellow');
  const [selectedSize, setSelectedSize] = useState('7.0');

  useEffect(() => {
    async function loadProduct() {
      if (!id) return;
      setLoading(true);
      try {
        const itemId = parseInt(id);
        if (isNaN(itemId)) {
          setError('Invalid product code.');
          return;
        }
        const data = await api.items.get(itemId);
        setProduct(data);
      } catch (err: any) {
        setError(err.message || 'Failed to load product details.');
      } finally {
        setLoading(false);
      }
    }
    loadProduct();
  }, [id]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#c5a880" />
        <Text style={styles.loadingText}>LOADING RANRU DESIGN...</Text>
      </View>
    );
  }

  if (error || !product) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={64} color="#ef4444" />
        <Text style={styles.errorTitle}>Precious Design Not Found</Text>
        <Text style={styles.errorText}>
          {error || 'This ring configuration may have been retired or is currently unavailable.'}
        </Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.replace('/')}>
          <Text style={styles.backButtonText}>RETURN TO STOREFRONT</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const isFavorited = wishlist.includes(product.id);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      
      {/* Header Navigation */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerIconBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color="#122b27" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{product.name}</Text>
        <TouchableOpacity onPress={() => router.push('/cart')} style={styles.headerIconBtn} activeOpacity={0.7}>
          <Ionicons name="bag-handle-outline" size={22} color="#122b27" />
        </TouchableOpacity>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* --- MAIN PRODUCT IMAGE FRAME --- */}
        <View style={styles.imageFrame}>
          <Image 
            source={{ uri: product.imageUrls[activeImageIndex] || 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80' }} 
            style={styles.mainImage}
            contentFit="cover"
          />
          {/* Wishlist Button */}
          <TouchableOpacity 
            style={styles.wishlistFloatButton} 
            onPress={() => toggleWishlist(product.id)}
            activeOpacity={0.8}
          >
            <Ionicons 
              name={isFavorited ? "heart" : "heart-outline"} 
              size={20} 
              color={isFavorited ? "#ef4444" : "#122b27"} 
            />
          </TouchableOpacity>
        </View>

        {/* Thumbnail Selector */}
        {product.imageUrls.length > 1 ? (
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.thumbnailsContainer}
          >
            {product.imageUrls.map((url, idx) => (
              <TouchableOpacity
                key={idx}
                onPress={() => setActiveImageIndex(idx)}
                style={[
                  styles.thumbnailBtn,
                  activeImageIndex === idx && styles.thumbnailBtnActive
                ]}
                activeOpacity={0.8}
              >
                <Image source={{ uri: url }} style={styles.thumbnailImage} />
              </TouchableOpacity>
            ))}
          </ScrollView>
        ) : null}

        {/* --- PRODUCT SPEC INFO --- */}
        <View style={styles.detailsContainer}>
          <Text style={styles.categoryBadge}>{product.categoryName.toUpperCase()}</Text>
          <Text style={styles.productTitle}>{product.name}</Text>
          
          {/* Rating */}
          <View style={styles.ratingsRow}>
            <View style={styles.starsContainer}>
              {[...Array(5)].map((_, i) => (
                <Ionicons key={i} name="star" size={13} color="#c5a880" />
              ))}
            </View>
            <Text style={styles.ratingsText}>4.9 (12 reviews)</Text>
          </View>

          {/* Price */}
          <Text style={styles.priceText}>
            ${product.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </Text>

          {/* Description */}
          <Text style={styles.descriptionText}>{product.description}</Text>

          {/* Metal Customizer */}
          <View style={styles.customizerSection}>
            <Text style={styles.customizerLabel}>
              SELECT METAL: <Text style={styles.customizerLabelValue}>{metalColors[activeMetal].name}</Text>
            </Text>
            <View style={styles.swatchRow}>
              {(Object.keys(metalColors) as Array<keyof typeof metalColors>).map((metal) => (
                <TouchableOpacity
                  key={metal}
                  onPress={() => setActiveMetal(metal)}
                  style={[
                    styles.swatchOutter,
                    activeMetal === metal && styles.swatchOutterActive
                  ]}
                  activeOpacity={0.8}
                >
                  <View style={[styles.swatchInner, { backgroundColor: metalColors[metal].color, borderColor: metalColors[metal].border }]} />
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Ring Sizing Customizer */}
          <View style={styles.customizerSection}>
            <Text style={styles.customizerLabel}>SELECT RING SIZE (US):</Text>
            <View style={styles.sizesRow}>
              {sizes.map((size) => (
                <TouchableOpacity
                  key={size}
                  onPress={() => setSelectedSize(size)}
                  style={[
                    styles.sizeBox,
                    selectedSize === size && styles.sizeBoxActive
                  ]}
                  activeOpacity={0.8}
                >
                  <Text style={[
                    styles.sizeBoxText,
                    selectedSize === size && styles.sizeBoxTextActive
                  ]}>Size {size}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* CTA Add to Cart */}
          <TouchableOpacity 
            style={styles.addToCartBtn} 
            onPress={async () => {
              try {
                await addToCart(product.id);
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
            activeOpacity={0.8}
          >
            <Ionicons name="bag-handle" size={18} color="#faf9f6" />
            <Text style={styles.addToCartBtnText}>ADD TO SHOPPING BAG</Text>
          </TouchableOpacity>

          {/* Trust Value Badges */}
          <View style={styles.trustBadgesRow}>
            <View style={styles.trustBadge}>
              <Ionicons name="shield-checkmark-outline" size={22} color="#c5a880" />
              <Text style={styles.trustBadgeText}>Certified Ethical</Text>
            </View>
            <View style={styles.trustBadge}>
              <Ionicons name="airplane-outline" size={22} color="#c5a880" />
              <Text style={styles.trustBadgeText}>Free Shipping</Text>
            </View>
            <View style={styles.trustBadge}>
              <Ionicons name="sync-outline" size={22} color="#c5a880" />
              <Text style={styles.trustBadgeText}>30-Day Returns</Text>
            </View>
          </View>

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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 32,
  },
  errorTitle: {
    fontFamily: Platform.OS === 'ios' ? 'Cormorant Garamond' : 'serif',
    fontSize: 22,
    color: '#122b27',
    marginTop: 16,
    marginBottom: 8,
    fontWeight: '600',
  },
  errorText: {
    fontSize: 13,
    color: '#666',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 24,
  },
  backButton: {
    backgroundColor: '#122b27',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 2,
  },
  backButtonText: {
    color: '#faf9f6',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
  header: {
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#f4f3ef',
  },
  headerIconBtn: {
    padding: 8,
  },
  headerTitle: {
    fontFamily: Platform.OS === 'ios' ? 'Cormorant Garamond' : 'serif',
    fontSize: 16,
    fontWeight: '600',
    color: '#122b27',
    maxWidth: '65%',
    letterSpacing: 0.5,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  imageFrame: {
    width: width,
    aspectRatio: 1,
    backgroundColor: '#faf9f6',
    position: 'relative',
    borderBottomWidth: 1,
    borderBottomColor: '#f4f3ef',
  },
  mainImage: {
    width: '100%',
    height: '100%',
  },
  wishlistFloatButton: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    backgroundColor: '#ffffff',
    padding: 10,
    borderRadius: 24,
    shadowColor: '#122b27',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#f4f3ef',
  },
  thumbnailsContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
  },
  thumbnailBtn: {
    width: 68,
    height: 68,
    borderWidth: 1,
    borderColor: '#f4f3ef',
    borderRadius: 2,
    overflow: 'hidden',
    backgroundColor: '#faf9f6',
  },
  thumbnailBtnActive: {
    borderColor: '#c5a880',
    borderWidth: 2,
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
  },
  detailsContainer: {
    paddingHorizontal: 20,
    marginTop: 10,
  },
  categoryBadge: {
    fontSize: 9,
    color: '#c5a880',
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  productTitle: {
    fontFamily: Platform.OS === 'ios' ? 'Cormorant Garamond' : 'serif',
    fontSize: 28,
    color: '#122b27',
    fontWeight: '500',
    marginTop: 4,
    letterSpacing: 0.5,
  },
  ratingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f4f3ef',
  },
  starsContainer: {
    flexDirection: 'row',
    marginRight: 8,
  },
  ratingsText: {
    fontSize: 12,
    color: '#666',
  },
  priceText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#122b27',
    marginVertical: 14,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  descriptionText: {
    fontSize: 13,
    color: '#60646C',
    lineHeight: 20,
    fontWeight: '300',
    marginBottom: 20,
  },
  customizerSection: {
    borderTopWidth: 1,
    borderTopColor: '#f4f3ef',
    paddingVertical: 18,
  },
  customizerLabel: {
    fontSize: 9,
    color: '#c5a880',
    fontWeight: 'bold',
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  customizerLabelValue: {
    color: '#122b27',
  },
  swatchRow: {
    flexDirection: 'row',
    gap: 12,
  },
  swatchOutter: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchOutterActive: {
    borderColor: '#c5a880',
  },
  swatchInner: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1,
  },
  sizesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  sizeBox: {
    borderWidth: 1,
    borderColor: '#f4f3ef',
    backgroundColor: '#faf9f6',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 2,
    minWidth: 72,
    alignItems: 'center',
  },
  sizeBoxActive: {
    borderColor: '#122b27',
    backgroundColor: '#122b27',
  },
  sizeBoxText: {
    fontSize: 11,
    color: '#60646C',
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  sizeBoxTextActive: {
    color: '#faf9f6',
  },
  addToCartBtn: {
    backgroundColor: '#122b27',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 2,
    gap: 10,
    marginTop: 16,
    shadowColor: '#122b27',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  addToCartBtnText: {
    color: '#faf9f6',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  trustBadgesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 28,
    borderTopWidth: 1,
    borderTopColor: '#f4f3ef',
    paddingTop: 20,
    gap: 8,
  },
  trustBadge: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#faf9f6',
    paddingVertical: 12,
    borderRadius: 2,
    borderWidth: 1,
    borderColor: '#f4f3ef',
  },
  trustBadgeText: {
    fontSize: 9,
    color: '#666',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
});
