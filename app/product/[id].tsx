import { useState, useEffect } from 'react';
import {
    View, Text, StyleSheet, Image, ScrollView,
    TouchableOpacity, ActivityIndicator, Alert,
    Dimensions
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
    ArrowLeft, ShoppingCart, Star, Shield,
    Truck, Package, ChevronRight, Minus, Plus
} from 'lucide-react-native';
import axios from 'axios';
import { API_URL } from '../../constants/api';

const { width } = Dimensions.get('window');

export default function ProductDetailScreen() {
    const { id } = useLocalSearchParams();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [jumlah, setJumlah] = useState(1);
    const [ordering, setOrdering] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState('Transfer');

    useEffect(() => {
        fetchProduct();
    }, [id]);

   const fetchProduct = async () => {
    try {
        const res = await axios.get(`${API_URL}/products/${id}`);
        // Ambil dari res.data.product kalau ada, kalau gak langsung res.data
        const data = res.data?.product ?? res.data;
        setProduct(data);
    } catch (e) {
        Alert.alert('Error', 'Produk tidak ditemukan');
        router.back();
    } finally {
        setLoading(false);
    }
};

    const formatPrice = (price) => {
    const num = parseFloat(price);
    if (isNaN(num)) return 'Rp 0';
    return 'Rp ' + num.toLocaleString('id-ID');
};

const handleAddToCart = async () => {
    try {
        await axios.post(`${API_URL}/cart/add/${product.id}`);
        Alert.alert('Berhasil! 🛒', 'Produk ditambahkan ke keranjang!', [
            { text: 'Lihat Keranjang', onPress: () => router.push('/cart') },
            { text: 'Lanjut Belanja', style: 'cancel' },
        ]);
    } catch (e) {
        Alert.alert('Gagal', e.response?.data?.message || 'Terjadi kesalahan');
    }
};

    const handleOrder = () => {
        router.push({
            pathname: '/cart-checkout',
            params: {
                cart_ids: JSON.stringify([]),
                carts: JSON.stringify([{
                    product: product,
                    jumlah: jumlah,
                }]),
                direct: JSON.stringify({
                    product_id: product.id,
                    jumlah: jumlah,
                }),
            }
        });
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#ee4d2d" />
            </View>
        );
    }

    return (
        <View style={styles.container}>

            {/* HEADER */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ArrowLeft size={22} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Detail Produk</Text>
                <TouchableOpacity onPress={() => router.push('/cart')}>
                    <ShoppingCart size={22} color="#fff" />
                </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>

                {/* GAMBAR */}
                <View style={styles.imageContainer}>
                    {product?.gambar
                        ? <Image
                            source={{ uri: product.gambar }}
                            style={styles.productImage}
                            resizeMode="cover"
                        />
                        : <View style={styles.imagePlaceholder}>
                            <Package size={64} color="#fca5a5" />
                        </View>
                    }
                </View>

                {/* INFO UTAMA */}
                <View style={styles.infoCard}>
                    <Text style={styles.productPrice}>{formatPrice(product.harga)}</Text>
                    <Text style={styles.productName}>{product.nama_barang}</Text>

                    <View style={styles.metaRow}>
                        <View style={styles.stars}>
                            {[...Array(5)].map((_, i) => (
                                <Star key={i} size={12} color="#facc15" fill="#facc15" />
                            ))}
                            <Text style={styles.ratingText}>5.0</Text>
                        </View>
                        <Text style={styles.stockText}>
                            Stok: <Text style={{ color: product.stok < 5 ? '#ef4444' : '#10b981', fontWeight: '700' }}>
                                {product.stok}
                            </Text>
                        </Text>
                    </View>
                </View>

                {/* PENGIRIMAN */}
                <View style={styles.section}>
                    <View style={styles.sectionRow}>
                        <Truck size={16} color="#ee4d2d" />
                        <Text style={styles.sectionTitle}>Pengiriman</Text>
                    </View>
                    <View style={styles.shippingRow}>
                        <Text style={styles.shippingLabel}>Gratis Ongkir</Text>
                        <View style={styles.shippingBadge}>
                            <Text style={styles.shippingBadgeText}>SPX Standard</Text>
                        </View>
                    </View>
                    <Text style={styles.shippingEst}>Estimasi tiba 2–4 hari kerja</Text>
                </View>

                {/* METODE PEMBAYARAN */}
                <View style={styles.section}>
                    <View style={styles.sectionRow}>
                        <Shield size={16} color="#ee4d2d" />
                        <Text style={styles.sectionTitle}>Metode Pembayaran</Text>
                    </View>
                    <View style={styles.paymentOptions}>
                        <TouchableOpacity
                            style={[styles.paymentOption, paymentMethod === 'Transfer' && styles.paymentActive]}
                            onPress={() => setPaymentMethod('Transfer')}
                        >
                            <Text style={[styles.paymentText, paymentMethod === 'Transfer' && styles.paymentTextActive]}>
                                Transfer Bank
                            </Text>
                        </TouchableOpacity>
                        {product.jenis_pembayaran === 'COD' && (
                            <TouchableOpacity
                                style={[styles.paymentOption, paymentMethod === 'COD' && styles.paymentActive]}
                                onPress={() => setPaymentMethod('COD')}
                            >
                                <Text style={[styles.paymentText, paymentMethod === 'COD' && styles.paymentTextActive]}>
                                    Bayar di Tempat
                                </Text>
                            </TouchableOpacity>
                        )}
                    </View>
                </View>

                {/* DESKRIPSI */}
                <View style={styles.section}>
                    <View style={styles.sectionRow}>
                        <Package size={16} color="#ee4d2d" />
                        <Text style={styles.sectionTitle}>Deskripsi Produk</Text>
                    </View>
                    <Text style={styles.description}>{product.deskripsi}</Text>
                </View>

                {/* GARANSI */}
                <View style={styles.guaranteeCard}>
                    <Shield size={16} color="#10b981" />
                    <Text style={styles.guaranteeText}>
                        Dilindungi oleh <Text style={{ fontWeight: '700' }}>Garansi Shopee</Text>
                    </Text>
                </View>

                <View style={{ height: 100 }} />
            </ScrollView>

            {/* BOTTOM BAR */}
            <View style={styles.bottomBar}>
                <View style={styles.qtyControl}>
                    <TouchableOpacity
                        onPress={() => setJumlah(Math.max(1, jumlah - 1))}
                        style={styles.qtyBtn}
                    >
                        <Minus size={16} color="#ee4d2d" />
                    </TouchableOpacity>
                    <Text style={styles.qtyText}>{jumlah}</Text>
                    <TouchableOpacity
                        onPress={() => setJumlah(Math.min(product.stok, jumlah + 1))}
                        style={styles.qtyBtn}
                    >
                        <Plus size={16} color="#ee4d2d" />
                    </TouchableOpacity>
                </View>

                <TouchableOpacity
                    style={styles.cartBtn}
                    onPress={handleAddToCart}
                    disabled={product.stok === 0}
                >
                    <ShoppingCart size={18} color="#ee4d2d" />
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.orderBtn}
                    onPress={handleOrder}
                    disabled={ordering || product.stok === 0}
                >
                    {ordering
                        ? <ActivityIndicator color="#fff" />
                        : <Text style={styles.orderBtnText}>
                            {product.stok === 0 ? 'Stok Habis' : 'Beli Sekarang'}
                        </Text>
                    }
                </TouchableOpacity>
            </View>

        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    header: {
        backgroundColor: '#ee4d2d',
        flexDirection: 'row', alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 52, paddingBottom: 14,
        paddingHorizontal: 16,
    },
    backBtn: { padding: 4 },
    headerTitle: { color: '#fff', fontSize: 16, fontWeight: '700' },
    imageContainer: {
        width: width, height: width,
        backgroundColor: '#fff',
    },
    productImage: { width: '100%', height: '100%' },
    imagePlaceholder: {
        flex: 1, justifyContent: 'center', alignItems: 'center',
        backgroundColor: '#fff5f3',
    },
    infoCard: {
        backgroundColor: '#fff', padding: 16,
        marginTop: 8, gap: 6,
    },
    productPrice: { fontSize: 22, fontWeight: '800', color: '#ee4d2d' },
    productName: { fontSize: 16, color: '#222', lineHeight: 22 },
    metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
    stars: { flexDirection: 'row', alignItems: 'center', gap: 2 },
    ratingText: { fontSize: 12, color: '#666', marginLeft: 4 },
    stockText: { fontSize: 12, color: '#666' },
    section: {
        backgroundColor: '#fff', padding: 16,
        marginTop: 8, gap: 10,
    },
    sectionRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    sectionTitle: { fontSize: 14, fontWeight: '700', color: '#222' },
    shippingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    shippingLabel: { fontSize: 13, color: '#10b981', fontWeight: '600' },
    shippingBadge: { backgroundColor: '#ecfdf5', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
    shippingBadgeText: { fontSize: 11, color: '#10b981', fontWeight: '600' },
    shippingEst: { fontSize: 12, color: '#aaa' },
    paymentOptions: { flexDirection: 'row', gap: 10 },
    paymentOption: {
        paddingHorizontal: 14, paddingVertical: 8,
        borderRadius: 8, borderWidth: 1, borderColor: '#e5e7eb',
    },
    paymentActive: { borderColor: '#ee4d2d', backgroundColor: '#fff5f3' },
    paymentText: { fontSize: 12, color: '#666' },
    paymentTextActive: { color: '#ee4d2d', fontWeight: '600' },
    description: { fontSize: 13, color: '#555', lineHeight: 20 },
    guaranteeCard: {
        flexDirection: 'row', alignItems: 'center', gap: 8,
        backgroundColor: '#ecfdf5', margin: 12,
        padding: 12, borderRadius: 10,
    },
    guaranteeText: { fontSize: 12, color: '#10b981' },
    bottomBar: {
        position: 'absolute', bottom: 0, left: 0, right: 0,
        backgroundColor: '#fff', flexDirection: 'row',
        alignItems: 'center', padding: 12, gap: 12,
        borderTopWidth: 1, borderTopColor: '#f0f0f0',
        paddingBottom: 24,
    },
    qtyControl: {
        flexDirection: 'row', alignItems: 'center',
        borderWidth: 1, borderColor: '#e5e7eb',
        borderRadius: 8, overflow: 'hidden',
    },
    qtyBtn: { padding: 10, backgroundColor: '#fafafa' },
    qtyText: { paddingHorizontal: 16, fontSize: 15, fontWeight: '700', color: '#222' },
    orderBtn: {
        flex: 1, backgroundColor: '#ee4d2d',
        borderRadius: 8, paddingVertical: 14,
        alignItems: 'center',
    },
    orderBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
    cartBtn: {
        borderWidth: 1, borderColor: '#ee4d2d',
        borderRadius: 8, padding: 13,
        justifyContent: 'center', alignItems: 'center',
    },
});