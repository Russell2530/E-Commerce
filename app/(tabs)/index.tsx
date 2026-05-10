import { useState, useEffect, useCallback } from 'react';
import {
    View, Text, FlatList, TouchableOpacity,
    StyleSheet, Image, TextInput,
    ActivityIndicator, RefreshControl, ScrollView
} from 'react-native';
import { router } from 'expo-router';
import { Search, ShoppingCart, Bell, Star } from 'lucide-react-native';
import axios from 'axios';
import { API_URL } from '../../constants/api';
import { useAuth } from '../../context/AuthContext';

export default function HomeScreen() {
    const { user } = useAuth();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [search, setSearch] = useState('');

    const fetchProducts = async () => {
        try {
            const res = await axios.get(`${API_URL}/products`);
            const data = res.data?.products ?? res.data?.data ?? res.data ?? [];
            setProducts(Array.isArray(data) ? data : []);
        } catch (e) {
            console.log(e);
            setProducts([]);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };
    useEffect(() => { fetchProducts(); }, []);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchProducts();
    }, []);

    const filtered = products.filter(p =>
        p.nama_barang.toLowerCase().includes(search.toLowerCase())
    );

    const formatPrice = (price) =>
        'Rp ' + Number(price).toLocaleString('id-ID');

    const renderProduct = ({ item }) => (
        <TouchableOpacity
            style={styles.productCard}
            onPress={() => router.push({ pathname: '/product/[id]', params: { id: item.id } })}
        >
            <View style={styles.productImage}>
                {item.gambar
                    ? <Image
                        source={{ uri: item.gambar }}  // ← langsung pakai item.gambar, udah full URL
                        style={{ width: '100%', height: '100%' }}
                        resizeMode="cover"
                    />
                    : <View style={styles.imagePlaceholder}>
                        <ShoppingCart size={28} color="#fca5a5" />
                      </View>
                }
                {item.stok < 5 && (
                    <View style={styles.badge}>
                        <Text style={styles.badgeText}>Hampir Habis</Text>
                    </View>
                )}
            </View>
            <View style={styles.productInfo}>
                <Text style={styles.productName} numberOfLines={2}>{item.nama_barang}</Text>
                <Text style={styles.productPrice}>{formatPrice(item.harga)}</Text>
                <View style={styles.productMeta}>
                    <View style={styles.stars}>
                        {[...Array(5)].map((_, i) => (
                            <Star key={i} size={10} color="#facc15" fill="#facc15" />
                        ))}
                    </View>
                    <Text style={styles.metaText}>{item.jenis_pembayaran}</Text>
                </View>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>

            {/* NAVBAR */}
            <View style={styles.navbar}>
                <Image
                    source={require('../../assets/images/ca5d12864c12916c05640b36e47ac5c9-removebg-preview.png')}
                    style={styles.navLogo}
                    resizeMode="contain"
                />
                <View style={styles.searchBar}>
                    <Search size={14} color="#aaa" />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Cari produk di Shopee"
                        placeholderTextColor="#aaa"
                        value={search}
                        onChangeText={setSearch}
                    />
                </View>
                <TouchableOpacity onPress={() => router.push('/cart')}>
                    <ShoppingCart size={24} color="#fff" />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => router.push('/notifications')}>
                    <Bell size={24} color="#fff" />
                </TouchableOpacity>
            </View>

            {loading
                ? <ActivityIndicator size="large" color="#ee4d2d" style={{ marginTop: 40 }} />
                : <FlatList
                    data={filtered}
                    keyExtractor={item => item.id.toString()}
                    numColumns={2}
                    columnWrapperStyle={styles.row}
                    contentContainerStyle={styles.listContent}
                    renderItem={renderProduct}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#ee4d2d']} />
                    }
                    ListHeaderComponent={
                        <View>
                            {/* BANNER */}
                            <View style={styles.banner}>
                                <View style={styles.bannerContent}>
                                    <Text style={styles.bannerTitle}>Flash Sale 🔥</Text>
                                    <Text style={styles.bannerSub}>Diskon hingga 90% — Hari ini saja!</Text>
                                    <TouchableOpacity style={styles.bannerBtn}>
                                        <Text style={styles.bannerBtnText}>Belanja Sekarang</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>

                            {/* KATEGORI */}
                            <View style={styles.categorySection}>
                                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                    {[
                                        { icon: '📱', label: 'Handphone' },
                                        { icon: '👕', label: 'Fashion' },
                                        { icon: '💻', label: 'Elektronik' },
                                        { icon: '🏠', label: 'Rumah' },
                                        { icon: '⚽', label: 'Olahraga' },
                                        { icon: '🎮', label: 'Gaming' },
                                        { icon: '💄', label: 'Kecantikan' },
                                        { icon: '🚗', label: 'Otomotif' },
                                    ].map((cat, i) => (
                                        <TouchableOpacity key={i} style={styles.categoryItem}>
                                            <View style={styles.categoryIcon}>
                                                <Text style={{ fontSize: 22 }}>{cat.icon}</Text>
                                            </View>
                                            <Text style={styles.categoryLabel}>{cat.label}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </ScrollView>
                            </View>

                            <Text style={styles.sectionTitle}>Rekomendasi Untukmu</Text>
                        </View>
                    }
                    ListEmptyComponent={
                        <View style={styles.empty}>
                            <ShoppingCart size={48} color="#fca5a5" />
                            <Text style={styles.emptyText}>Produk tidak ditemukan</Text>
                        </View>
                    }
                />
            }
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    navbar: {
        backgroundColor: '#ee4d2d',
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingTop: 48,
        paddingBottom: 12,
        gap: 8,
    },
    navLogo: { width: 32, height: 32 },
    searchBar: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 6,
        paddingHorizontal: 10,
        paddingVertical: 7,
        gap: 6,
    },
    searchInput: { flex: 1, fontSize: 12, color: '#333', padding: 0 },
    banner: {
        margin: 12,
        borderRadius: 12,
        overflow: 'hidden',
        backgroundColor: '#ff6b3d',
        padding: 20,
    },
    bannerContent: { gap: 6 },
    bannerTitle: { color: '#fff', fontSize: 22, fontWeight: '800' },
    bannerSub: { color: 'rgba(255,255,255,0.85)', fontSize: 12 },
    bannerBtn: {
        backgroundColor: '#fff',
        alignSelf: 'flex-start',
        paddingHorizontal: 16,
        paddingVertical: 7,
        borderRadius: 20,
        marginTop: 6,
    },
    bannerBtnText: { color: '#ee4d2d', fontWeight: '700', fontSize: 12 },
    categorySection: { backgroundColor: '#fff', paddingVertical: 14, paddingLeft: 12, marginBottom: 8 },
    categoryItem: { alignItems: 'center', marginRight: 16, width: 60 },
    categoryIcon: {
        width: 48, height: 48, borderRadius: 24,
        backgroundColor: '#fff5f3', justifyContent: 'center', alignItems: 'center',
        marginBottom: 6,
    },
    categoryLabel: { fontSize: 10, color: '#555', textAlign: 'center' },
    sectionTitle: {
        fontSize: 14, fontWeight: '700', color: '#222',
        paddingHorizontal: 12, paddingVertical: 10, backgroundColor: '#fff',
        marginBottom: 2,
    },
    listContent: { paddingBottom: 20 },
    row: { paddingHorizontal: 8, gap: 8, marginBottom: 8 },
    productCard: {
        flex: 1, backgroundColor: '#fff',
        borderRadius: 8, overflow: 'hidden',
        elevation: 1, shadowColor: '#000',
        shadowOpacity: 0.05, shadowRadius: 4,
    },
    productImage: { width: '100%', aspectRatio: 1, backgroundColor: '#fff5f3', position: 'relative' },
    imagePlaceholder: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    badge: {
        position: 'absolute', top: 6, left: 6,
        backgroundColor: '#ef4444',
        paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4,
    },
    badgeText: { color: '#fff', fontSize: 9, fontWeight: '700' },
    productInfo: { padding: 8 },
    productName: { fontSize: 12, color: '#333', lineHeight: 16, marginBottom: 4 },
    productPrice: { fontSize: 14, fontWeight: '700', color: '#ee4d2d', marginBottom: 4 },
    productMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    stars: { flexDirection: 'row', gap: 1 },
    metaText: { fontSize: 9, color: '#aaa' },
    empty: { alignItems: 'center', paddingTop: 60, gap: 12 },
    emptyText: { color: '#aaa', fontSize: 14 },
});