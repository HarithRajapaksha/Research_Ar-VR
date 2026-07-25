import React, { useEffect, useCallback } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  ActivityIndicator, 
  Alert,
  Platform,
  Dimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import { useApp } from '../context/AppContext';

const { width } = Dimensions.get('window');

export default function CartScreen() {
  const { 
    cart, 
    cartLoading, 
    updateCartQty, 
    removeFromCart,
    fetchCart,
    user
  } = useApp();
  
  const router = useRouter();

  // Refresh cart when the screen focused to keep it up to date
  useFocusEffect(
    useCallback(() => {
      if (user) {
        fetchCart();
      }
    }, [user])
  );

  const cartItemsCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.items.reduce((sum, item) => sum + (item.itemPrice * item.quantity), 0);
  
  const shippingCost = 0.00; // Free shipping
  const estimatedTax = cartSubtotal * 0.08; // 8% sales tax
  const cartTotal = cartSubtotal + shippingCost + estimatedTax;

  const handleCheckout = () => {
    Alert.alert(
      "Secure Checkout",
      `Redirecting to secure merchant payment for $${cartTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
      [{ text: "OK" }]
    );
  };

  // If user is not logged in, prompt to log in
  if (!user) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.emptyContainer}>
          <Ionicons name="lock-closed-outline" size={64} color="#c5a880" style={styles.emptyIcon} />
          <Text style={styles.emptyTitle}>Sign In To View Bag</Text>
          <Text style={styles.emptyDesc}>
            Please log in or register an account to view and modify your shopping bag.
          </Text>
          <TouchableOpacity 
            style={styles.actionBtn} 
            onPress={() => router.push('/profile')}
          >
            <Text style={styles.actionBtnText}>SIGN IN / REGISTER</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // If cart is empty
  if (cart.items.length === 0) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.emptyContainer}>
          <Ionicons name="bag-handle-outline" size={64} color="#c5a880" style={styles.emptyIcon} />
          <Text style={styles.emptyTitle}>Your Shopping Bag is Empty</Text>
          <Text style={styles.emptyDesc}>
            It looks like you haven't added any luxury jewelry rings or diamonds yet. Start exploring our collections to build your perfect setting.
          </Text>
          <TouchableOpacity 
            style={styles.actionBtn} 
            onPress={() => router.push('/')}
          >
            <Text style={styles.actionBtnText}>CONTINUE SHOPPING</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Shopping Bag ({cartItemsCount})</Text>
      </View>

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Cart Items List */}
        <View style={styles.itemsListContainer}>
          {cart.items.map((item) => (
            <View key={item.cartItemId} style={styles.cartItemCard}>
              
              {/* Product Info Row */}
              <View style={styles.itemMainRow}>
                <Image 
                  source={{ uri: item.imageUrls[0] || 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=150&q=80' }} 
                  style={styles.itemImage}
                />
                
                <View style={styles.itemDetails}>
                  <Text style={styles.itemName} numberOfLines={1}>{item.itemName}</Text>
                  <Text style={styles.itemDesc} numberOfLines={2}>{item.itemDescription}</Text>
                  <Text style={styles.itemPrice}>
                    ${item.itemPrice.toLocaleString()} <Text style={styles.eachText}>each</Text>
                  </Text>
                </View>
              </View>

              {/* Quantity and Delete Controls Row */}
              <View style={styles.controlsRow}>
                <TouchableOpacity 
                  style={styles.trashBtn} 
                  onPress={() => removeFromCart(item.cartItemId)}
                  disabled={cartLoading}
                >
                  <Ionicons name="trash-outline" size={18} color="#ef4444" />
                  <Text style={styles.trashBtnText}>Remove</Text>
                </TouchableOpacity>

                <View style={styles.quantityContainer}>
                  <TouchableOpacity 
                    style={styles.quantityBtn}
                    onPress={() => updateCartQty(item.cartItemId, item.quantity - 1)}
                    disabled={cartLoading}
                  >
                    <Ionicons name="remove" size={16} color="#122b27" />
                  </TouchableOpacity>
                  
                  <Text style={styles.quantityText}>{item.quantity}</Text>
                  
                  <TouchableOpacity 
                    style={styles.quantityBtn}
                    onPress={() => updateCartQty(item.cartItemId, item.quantity + 1)}
                    disabled={cartLoading}
                  >
                    <Ionicons name="add" size={16} color="#122b27" />
                  </TouchableOpacity>
                </View>
              </View>

            </View>
          ))}
        </View>

        {/* Order Summary Card */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryTitle}>Order Summary</Text>
          
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryVal}>
              ${cartSubtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </Text>
          </View>
          
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Insured Courier Shipping</Text>
            <Text style={styles.freeShippingVal}>FREE</Text>
          </View>
          
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Estimated Sales Tax (8%)</Text>
            <Text style={styles.summaryVal}>
              ${estimatedTax.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </Text>
          </View>

          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total Amount Due</Text>
            <Text style={styles.totalVal}>
              ${cartTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </Text>
          </View>

          <TouchableOpacity style={styles.checkoutBtn} onPress={handleCheckout}>
            <Text style={styles.checkoutBtnText}>PROCEED TO SECURE CHECKOUT</Text>
            <Ionicons name="arrow-forward" size={16} color="#faf9f6" />
          </TouchableOpacity>

          <View style={styles.securityTextRow}>
            <Ionicons name="shield-checkmark" size={18} color="#c5a880" />
            <Text style={styles.securityText}>SSL Encrypted Checkout. Your transactions are secure.</Text>
          </View>
        </View>

        {cartLoading && (
          <View style={styles.overlayLoading}>
            <ActivityIndicator size="small" color="#c5a880" />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f4f3ef',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#122b27',
  },
  scrollContent: {
    paddingBottom: 40,
    position: 'relative',
  },
  itemsListContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 16,
  },
  cartItemCard: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#f4f3ef',
    borderRadius: 8,
    padding: 12,
  },
  itemMainRow: {
    flexDirection: 'row',
    gap: 12,
  },
  itemImage: {
    width: 72,
    height: 72,
    borderRadius: 4,
    backgroundColor: '#faf9f6',
    borderWidth: 1,
    borderColor: '#f4f3ef',
  },
  itemDetails: {
    flex: 1,
    justifyContent: 'center',
  },
  itemName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#122b27',
  },
  itemDesc: {
    fontSize: 11,
    color: '#888',
    marginTop: 2,
    lineHeight: 14,
  },
  itemPrice: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#1c1c1c',
    marginTop: 4,
  },
  eachText: {
    fontSize: 9,
    color: '#888',
    fontWeight: 'normal',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#f4f3ef',
    marginTop: 12,
    paddingTop: 10,
  },
  trashBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  trashBtnText: {
    fontSize: 12,
    color: '#ef4444',
    fontWeight: '500',
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#f4f3ef',
    borderRadius: 16,
    backgroundColor: '#faf9f6',
    paddingHorizontal: 4,
  },
  quantityBtn: {
    padding: 6,
  },
  quantityText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#122b27',
    paddingHorizontal: 10,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  summaryCard: {
    backgroundColor: '#faf9f6',
    marginHorizontal: 16,
    marginTop: 24,
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#f4f3ef',
  },
  summaryTitle: {
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    fontSize: 16,
    color: '#122b27',
    fontWeight: '600',
    borderBottomWidth: 1,
    borderBottomColor: '#e8e6df',
    paddingBottom: 8,
    marginBottom: 12,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666',
  },
  summaryVal: {
    fontSize: 12,
    color: '#1c1c1c',
    fontWeight: '500',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  freeShippingVal: {
    fontSize: 12,
    color: '#10b981',
    fontWeight: 'bold',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#e8e6df',
    paddingTop: 12,
    marginTop: 8,
    marginBottom: 16,
  },
  totalLabel: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#122b27',
  },
  totalVal: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#122b27',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  checkoutBtn: {
    backgroundColor: '#122b27',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 4,
    gap: 8,
    shadowColor: '#122b27',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  checkoutBtnText: {
    color: '#faf9f6',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  securityTextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 14,
  },
  securityText: {
    fontSize: 9,
    color: '#888',
    textAlign: 'center',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    backgroundColor: '#ffffff',
  },
  emptyIcon: {
    marginBottom: 16,
  },
  emptyTitle: {
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    fontSize: 18,
    color: '#122b27',
    fontWeight: '600',
  },
  emptyDesc: {
    fontSize: 12,
    color: '#888',
    textAlign: 'center',
    lineHeight: 18,
    marginTop: 8,
    marginBottom: 24,
  },
  actionBtn: {
    backgroundColor: '#122b27',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 2,
  },
  actionBtnText: {
    color: '#faf9f6',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
  overlayLoading: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
