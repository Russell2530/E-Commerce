import { useState, useEffect, useCallback } from 'react';
import {
    View, Text, FlatList, StyleSheet, Image,
    TouchableOpacity, ActivityIndicator,
    RefreshControl, Alert
} from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft, Trash2, ShoppingCart, Plus, Minus, Package } from 'lucide-react-native';
import axios from 'axios';
import { API_URL } from '../constants/api';

export default function CartScreen() {
    const [carts, setCarts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [total, setTotal] = useState(0);
    const [selected, setSelected] = useState([]);
    const [checkoutLoading, setCheckoutLoading] = useState(false);

    const fetchCart = async () => {
        try {
            const res = await axios.get(`${API_URL}/cart`);
            const data = res.data?.carts ?? [];
            setCarts(data);
            setTotal(res.data?.total ?? 0);
            setSelected(data.map(c => c.id));
        } catch (e) {
            console.log(e);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => { fetchCart(); }, []);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchCart();
    }, []);

    const formatPrice = (price) => 'Rp ' + Number(price).toLocaleString('id-ID');

    const toggleSelect = (id) => {
        setSelected(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    const toggleSelectAll = () => {
        setSelected(selected.length === carts.length ? [] : carts.map(c => c.id));
    };

    const handleUpdate = async (cartId, jumlah) => {
        if (jumlah < 1) return;
        try {
            await axios.patch(`${API_URL}/cart/update/${cartId}`, { jumlah });
            fetchCart();
        } catch (e) {
            console.log(e);
        }
    };

    const handleRemove = (cartId) => {
        Alert.alert('Hapus Produk', 'Yakin mau hapus dari keranjang?', [
            { text: 'Batal', style: 'cancel' },
            {
                text: 'Hapus',
                style: 'destructive',
                onPress: async () => {
                    await axios.delete(`${API_URL}/cart/remove/${cartId}`);
                    fetchCart();
                }
            }
        ]);
    };

    const selectedTotal = carts
        .filter(c => selected.includes(c.id))
        .reduce((sum, c) => sum + (parseFloat(c.product?.harga) * c.jumlah), 0);

    const handleCheckout = () => {
        if (selected.length === 0) {
            Alert.alert('Pilih produk dulu!', 'Centang produk yang ingin di-checkout.');
            return;
        }
        const selectedCarts = carts.filter(c => selected.includes(c.id));
        router.push({ pathname: '/cart-checkout', params: { cart_ids: JSON.stringify(selected), carts: JSON.stringify(selectedCarts) } });
    };

    if (loading) return <ActivityIndicator size="large" color="#ee4d2d" style={{ marginTop: 80 }} />;

    return (
        <View style={styles.container}>

            {/* HEADER */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ArrowLeft size={22} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Keranjang ({carts.length})</Text>
                <View style={{ width: 22 }} />
            </View>

            {carts.length === 0
                ? <View style={styles.empty}>
                    <ShoppingCart size={64} color="#fca5a5" />
                    <Text style={styles.emptyTitle}>Keranjang kosong</Text>
                    <Text style={styles.emptySub}>Yuk tambahkan produk dulu!</Text>
                    <TouchableOpacity style={styles.shopBtn} onPress={() => router.replace('/(tabs)')}>
                        <Text style={styles.shopBtnText}>Mulai Belanja</Text>
                    </TouchableOpacity>
                  </View>
                : <>
                    {/* SELECT ALL */}
                    <View style={styles.selectAllRow}>
                        <TouchableOpacity style={styles.checkbox} onPress={toggleSelectAll}>
                            <View style={[styles.checkboxInner, selected.length === carts.length && styles.checkboxActive]}>
                                {selected.length === carts.length && <Text style={styles.checkmark}>✓</Text>}
                            </View>
                        </TouchableOpacity>
                        <Text style={styles.selectAllText}>Pilih Semua ({carts.length})</Text>
                    </View>

                    <FlatList
                        data={carts}
                        keyExtractor={item => item.id.toString()}
                        contentContainerStyle={styles.list}
                        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#ee4d2d']} />}
                        renderItem={({ item }) => (
                            <View style={styles.card}>
                                {/* Checkbox + Store */}
                                <View style={styles.cardHeader}>
                                    <TouchableOpacity style={styles.checkbox} onPress={() => toggleSelect(item.id)}>
                                        <View style={[styles.checkboxInner, selected.includes(item.id) && styles.checkboxActive]}>
                                            {selected.includes(item.id) && <Text style={styles.checkmark}>✓</Text>}
                                        </View>
                                    </TouchableOpacity>
                                    <Package size={13} color="#ee4d2d" />
                                    <Text style={styles.storeName}>Shopee Official</Text>
                                </View>

                                {/* Produk */}
                                <View style={styles.productRow}>
                                    <View style={styles.productImg}>
                                        {item.product?.gambar
                                            ? <Image source={{ uri: item.product.gambar }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
                                            : <View style={styles.imgPlaceholder}><Package size={20} color="#fca5a5" /></View>
                                        }
                                    </View>
                                    <View style={styles.productDetail}>
                                        <Text style={styles.productName} numberOfLines={2}>{item.product?.nama_barang}</Text>
                                        <Text style={styles.productPrice}>{formatPrice(item.product?.harga)}</Text>

                                        {/* Qty */}
                                        <View style={styles.qtyRow}>
                                            <TouchableOpacity
                                                style={styles.qtyBtn}
                                                onPress={() => handleUpdate(item.id, item.jumlah - 1)}
                                            >
                                                <Minus size={12} color="#ee4d2d" />
                                            </TouchableOpacity>
                                            <Text style={styles.qtyText}>{item.jumlah}</Text>
                                            <TouchableOpacity
                                                style={styles.qtyBtn}
                                                onPress={() => handleUpdate(item.id, item.jumlah + 1)}
                                            >
                                                <Plus size={12} color="#ee4d2d" />
                                            </TouchableOpacity>
                                        </View>
                                    </View>

                                    {/* Hapus */}
                                    <TouchableOpacity onPress={() => handleRemove(item.id)} style={styles.deleteBtn}>
                                        <Trash2 size={16} color="#ef4444" />
                                    </TouchableOpacity>
                                </View>

                                {/* Subtotal */}
                                <View style={styles.subtotalRow}>
                                    <Text style={styles.subtotalLabel}>Subtotal</Text>
                                    <Text style={styles.subtotalValue}>
                                        {formatPrice(parseFloat(item.product?.harga) * item.jumlah)}
                                    </Text>
                                </View>
                            </View>
                        )}
                    />

                    {/* BOTTOM CHECKOUT */}
                    <View style={styles.bottomBar}>
                        <View style={styles.totalSection}>
                            <Text style={styles.totalLabel}>Total ({selected.length} produk)</Text>
                            <Text style={styles.totalValue}>{formatPrice(selectedTotal)}</Text>
                        </View>
                        <TouchableOpacity
                            style={[styles.checkoutBtn, selected.length === 0 && { opacity: 0.5 }]}
                            onPress={handleCheckout}
                            disabled={checkoutLoading}
                        >
                            <Text style={styles.checkoutBtnText}>Checkout ({selected.length})</Text>
                        </TouchableOpacity>
                    </View>
                </>
            }
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    header: {
        backgroundColor: '#ee4d2d', flexDirection: 'row',
        alignItems: 'center', justifyContent: 'space-between',
        paddingTop: 52, paddingBottom: 14, paddingHorizontal: 16,
    },
    backBtn: { padding: 4 },
    headerTitle: { color: '#fff', fontSize: 16, fontWeight: '700' },
    empty: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
    emptyTitle: { fontSize: 16, fontWeight: '700', color: '#555' },
    emptySub: { fontSize: 13, color: '#aaa' },
    shopBtn: { backgroundColor: '#ee4d2d', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8, marginTop: 8 },
    shopBtnText: { color: '#fff', fontWeight: '700' },
    selectAllRow: {
        flexDirection: 'row', alignItems: 'center', gap: 10,
        backgroundColor: '#fff', paddingHorizontal: 16, paddingVertical: 12,
        borderBottomWidth: 1, borderBottomColor: '#f0f0f0',
    },
    checkbox: { padding: 2 },
    checkboxInner: {
        width: 20, height: 20, borderRadius: 4,
        borderWidth: 2, borderColor: '#e5e7eb',
        justifyContent: 'center', alignItems: 'center',
    },
    checkboxActive: { backgroundColor: '#ee4d2d', borderColor: '#ee4d2d' },
    checkmark: { color: '#fff', fontSize: 12, fontWeight: '700' },
    selectAllText: { fontSize: 14, color: '#333', fontWeight: '500' },
    list: { padding: 12, gap: 12, paddingBottom: 120 },
    card: { backgroundColor: '#fff', borderRadius: 10, overflow: 'hidden' },
    cardHeader: {
        flexDirection: 'row', alignItems: 'center', gap: 8,
        padding: 12, borderBottomWidth: 1, borderBottomColor: '#f5f5f5',
    },
    storeName: { fontSize: 13, fontWeight: '600', color: '#333' },
    productRow: { flexDirection: 'row', padding: 12, gap: 12 },
    productImg: { width: 80, height: 80, borderRadius: 8, overflow: 'hidden', backgroundColor: '#fff5f3' },
    imgPlaceholder: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    productDetail: { flex: 1, gap: 4 },
    productName: { fontSize: 13, color: '#333', lineHeight: 18 },
    productPrice: { fontSize: 14, fontWeight: '700', color: '#ee4d2d' },
    qtyRow: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 6, alignSelf: 'flex-start', marginTop: 4 },
    qtyBtn: { padding: 6, backgroundColor: '#fafafa' },
    qtyText: { paddingHorizontal: 12, fontSize: 13, fontWeight: '700', color: '#222' },
    deleteBtn: { padding: 8, alignSelf: 'flex-start' },
    subtotalRow: {
        flexDirection: 'row', justifyContent: 'space-between',
        alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10,
        borderTopWidth: 1, borderTopColor: '#f5f5f5',
    },
    subtotalLabel: { fontSize: 12, color: '#888' },
    subtotalValue: { fontSize: 14, fontWeight: '700', color: '#ee4d2d' },
    bottomBar: {
        position: 'absolute', bottom: 0, left: 0, right: 0,
        backgroundColor: '#fff', flexDirection: 'row',
        alignItems: 'center', padding: 12, gap: 12,
        borderTopWidth: 1, borderTopColor: '#f0f0f0', paddingBottom: 24,
    },
    totalSection: { flex: 1 },
    totalLabel: { fontSize: 11, color: '#888' },
    totalValue: { fontSize: 16, fontWeight: '800', color: '#ee4d2d' },
    checkoutBtn: { backgroundColor: '#ee4d2d', paddingHorizontal: 20, paddingVertical: 14, borderRadius: 8 },
    checkoutBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
});