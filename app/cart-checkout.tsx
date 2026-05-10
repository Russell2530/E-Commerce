import { useState } from 'react';
import {
    View, Text, StyleSheet, ScrollView,
    TouchableOpacity, ActivityIndicator,
    Alert, Image
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, MapPin, Truck, CreditCard, Shield, Package } from 'lucide-react-native';
import axios from 'axios';
import { API_URL } from '../constants/api';
import { useAuth } from '../context/AuthContext';

export default function CartCheckoutScreen() {
    const { user } = useAuth();
    const params = useLocalSearchParams();
    const cartIds = JSON.parse(params.cart_ids ?? '[]');
    const carts = JSON.parse(params.carts ?? '[]');
    const [paymentMethod, setPaymentMethod] = useState('Transfer');
    const [loading, setLoading] = useState(false);

    const formatPrice = (price) => 'Rp ' + Number(price).toLocaleString('id-ID');

    const subtotal = carts.reduce((sum, c) => sum + (parseFloat(c.product?.harga) * c.jumlah), 0);
    const ongkir = 15000;
    const diskon = 15000;
    const totalOngkir = Math.max(0, ongkir - diskon);
    const total = subtotal + totalOngkir;

    const handleOrder = async () => {
    setLoading(true);
    try {
        const direct = params.direct ? JSON.parse(params.direct) : null;

        if (direct) {
            // Beli langsung dari detail produk
            await axios.post(`${API_URL}/transactions`, {
                product_id: direct.product_id,
                jumlah: direct.jumlah,
                jenis_pembayaran: paymentMethod,
            });
        } else {
            // Checkout dari keranjang
            await axios.post(`${API_URL}/cart/checkout`, {
                cart_ids: cartIds,
                jenis_pembayaran: paymentMethod,
            });
        }

        Alert.alert('Pesanan Berhasil! 🎉', 'Pesananmu berhasil dibuat!', [
            { text: 'Lihat Pesanan', onPress: () => router.replace('/(tabs)/history') },
        ]);
    } catch (e) {
        Alert.alert('Gagal', e.response?.data?.message || 'Terjadi kesalahan');
    } finally {
        setLoading(false);
    }
};

    return (
        <View style={styles.container}>

            {/* HEADER */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()}>
                    <ArrowLeft size={22} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Checkout</Text>
                <View style={{ width: 22 }} />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>

                {/* ALAMAT */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <MapPin size={16} color="#ee4d2d" />
                        <Text style={styles.sectionTitle}>Alamat Pengiriman</Text>
                    </View>
                    <View style={styles.addressCard}>
                        <View style={styles.addressRow}>
                            <View style={{ flex: 1 }}>
                                <View style={styles.nameRow}>
                                    <Text style={styles.addressName}>{user?.name}</Text>
                                    <View style={styles.defaultBadge}>
                                        <Text style={styles.defaultText}>Default</Text>
                                    </View>
                                </View>
                                <Text style={styles.addressText}>{user?.email}</Text>
                                <Text style={styles.addressText}>Jakarta, Indonesia</Text>
                            </View>
                            <TouchableOpacity>
                                <Text style={styles.changeText}>Ubah</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>

                {/* PRODUK */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Package size={16} color="#ee4d2d" />
                        <Text style={styles.sectionTitle}>Produk Dipesan ({carts.length})</Text>
                    </View>
                    {carts.map((item, i) => (
                        <View key={i} style={[styles.productRow, i < carts.length - 1 && styles.productBorder]}>
                            <View style={styles.productImg}>
                                {item.product?.gambar
                                    ? <Image source={{ uri: item.product.gambar }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
                                    : <View style={styles.imgPlaceholder}><Package size={16} color="#fca5a5" /></View>
                                }
                            </View>
                            <View style={styles.productDetail}>
                                <Text style={styles.productName} numberOfLines={2}>{item.product?.nama_barang}</Text>
                                <Text style={styles.productPrice}>{formatPrice(item.product?.harga)}</Text>
                            </View>
                            <Text style={styles.productQty}>x{item.jumlah}</Text>
                        </View>
                    ))}
                </View>

                {/* PENGIRIMAN */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Truck size={16} color="#ee4d2d" />
                        <Text style={styles.sectionTitle}>Pengiriman</Text>
                    </View>
                    <View style={styles.shippingRow}>
                        <View>
                            <Text style={styles.shippingName}>SPX Standard</Text>
                            <Text style={styles.shippingEst}>Estimasi tiba 2–4 hari kerja</Text>
                        </View>
                        <View style={{ alignItems: 'flex-end' }}>
                            <Text style={styles.shippingFree}>GRATIS</Text>
                            <Text style={styles.shippingStrike}>{formatPrice(ongkir)}</Text>
                        </View>
                    </View>
                </View>

                {/* PEMBAYARAN */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <CreditCard size={16} color="#ee4d2d" />
                        <Text style={styles.sectionTitle}>Metode Pembayaran</Text>
                    </View>
                    <View style={styles.paymentOptions}>
                        <TouchableOpacity
                            style={[styles.paymentOption, paymentMethod === 'Transfer' && styles.paymentActive]}
                            onPress={() => setPaymentMethod('Transfer')}
                        >
                            <View style={[styles.radio, paymentMethod === 'Transfer' && styles.radioActive]}>
                                {paymentMethod === 'Transfer' && <View style={styles.radioDot} />}
                            </View>
                            <View>
                                <Text style={styles.paymentName}>Transfer Bank</Text>
                                <Text style={styles.paymentSub}>BCA, Mandiri, BNI, BRI</Text>
                            </View>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.paymentOption, paymentMethod === 'COD' && styles.paymentActive]}
                            onPress={() => setPaymentMethod('COD')}
                        >
                            <View style={[styles.radio, paymentMethod === 'COD' && styles.radioActive]}>
                                {paymentMethod === 'COD' && <View style={styles.radioDot} />}
                            </View>
                            <View>
                                <Text style={styles.paymentName}>Bayar di Tempat (COD)</Text>
                                <Text style={styles.paymentSub}>Bayar saat barang tiba</Text>
                            </View>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* RINGKASAN */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Shield size={16} color="#ee4d2d" />
                        <Text style={styles.sectionTitle}>Ringkasan Belanja</Text>
                    </View>
                    <View style={styles.summaryRows}>
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Subtotal ({carts.length} produk)</Text>
                            <Text style={styles.summaryValue}>{formatPrice(subtotal)}</Text>
                        </View>
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Ongkos Kirim</Text>
                            <Text style={[styles.summaryValue, { textDecorationLine: 'line-through', color: '#aaa' }]}>{formatPrice(ongkir)}</Text>
                        </View>
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Diskon Ongkir</Text>
                            <Text style={[styles.summaryValue, { color: '#10b981' }]}>- {formatPrice(diskon)}</Text>
                        </View>
                    </View>
                    <View style={styles.totalRow}>
                        <Text style={styles.totalLabel}>Total Pembayaran</Text>
                        <Text style={styles.totalValue}>{formatPrice(total)}</Text>
                    </View>

                    {/* Garansi */}
                    <View style={styles.guarantee}>
                        <Shield size={14} color="#10b981" />
                        <Text style={styles.guaranteeText}>Dilindungi <Text style={{ fontWeight: '700' }}>Garansi Shopee</Text></Text>
                    </View>
                </View>

            </ScrollView>

            {/* BOTTOM */}
            <View style={styles.bottomBar}>
                <View>
                    <Text style={styles.bottomLabel}>Total Pembayaran</Text>
                    <Text style={styles.bottomTotal}>{formatPrice(total)}</Text>
                </View>
                <TouchableOpacity style={styles.orderBtn} onPress={handleOrder} disabled={loading}>
                    {loading
                        ? <ActivityIndicator color="#fff" />
                        : <Text style={styles.orderBtnText}>Buat Pesanan</Text>
                    }
                </TouchableOpacity>
            </View>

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
    headerTitle: { color: '#fff', fontSize: 16, fontWeight: '700' },
    section: { backgroundColor: '#fff', marginTop: 8, padding: 16, gap: 12 },
    sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    sectionTitle: { fontSize: 14, fontWeight: '700', color: '#222' },
    addressCard: { borderWidth: 1, borderColor: '#ee4d2d', borderRadius: 10, padding: 12, backgroundColor: '#fff5f3' },
    addressRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
    nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
    addressName: { fontSize: 14, fontWeight: '700', color: '#222' },
    defaultBadge: { backgroundColor: '#ee4d2d', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
    defaultText: { color: '#fff', fontSize: 9, fontWeight: '700' },
    addressText: { fontSize: 12, color: '#666', marginTop: 2 },
    changeText: { color: '#ee4d2d', fontSize: 12, fontWeight: '600' },
    productRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
    productBorder: { borderBottomWidth: 1, borderBottomColor: '#f5f5f5' },
    productImg: { width: 56, height: 56, borderRadius: 8, overflow: 'hidden', backgroundColor: '#fff5f3' },
    imgPlaceholder: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    productDetail: { flex: 1 },
    productName: { fontSize: 12, color: '#333', lineHeight: 16 },
    productPrice: { fontSize: 13, color: '#ee4d2d', fontWeight: '600', marginTop: 2 },
    productQty: { fontSize: 13, color: '#888', fontWeight: '600' },
    shippingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 8, padding: 12 },
    shippingName: { fontSize: 13, fontWeight: '600', color: '#333' },
    shippingEst: { fontSize: 11, color: '#aaa', marginTop: 2 },
    shippingFree: { fontSize: 13, fontWeight: '700', color: '#10b981' },
    shippingStrike: { fontSize: 11, color: '#aaa', textDecorationLine: 'line-through' },
    paymentOptions: { gap: 10 },
    paymentOption: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 10, padding: 12 },
    paymentActive: { borderColor: '#ee4d2d', backgroundColor: '#fff5f3' },
    radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: '#e5e7eb', justifyContent: 'center', alignItems: 'center' },
    radioActive: { borderColor: '#ee4d2d' },
    radioDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#ee4d2d' },
    paymentName: { fontSize: 13, fontWeight: '600', color: '#333' },
    paymentSub: { fontSize: 11, color: '#aaa', marginTop: 1 },
    summaryRows: { gap: 10 },
    summaryRow: { flexDirection: 'row', justifyContent: 'space-between' },
    summaryLabel: { fontSize: 13, color: '#666' },
    summaryValue: { fontSize: 13, color: '#333', fontWeight: '500' },
    totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#f0f0f0', paddingTop: 12, marginTop: 4 },
    totalLabel: { fontSize: 14, fontWeight: '700', color: '#222' },
    totalValue: { fontSize: 18, fontWeight: '800', color: '#ee4d2d' },
    guarantee: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#ecfdf5', padding: 10, borderRadius: 8 },
    guaranteeText: { fontSize: 12, color: '#10b981' },
    bottomBar: {
        position: 'absolute', bottom: 0, left: 0, right: 0,
        backgroundColor: '#fff', flexDirection: 'row',
        alignItems: 'center', justifyContent: 'space-between',
        padding: 16, paddingBottom: 28,
        borderTopWidth: 1, borderTopColor: '#f0f0f0',
    },
    bottomLabel: { fontSize: 11, color: '#888' },
    bottomTotal: { fontSize: 17, fontWeight: '800', color: '#ee4d2d' },
    orderBtn: { backgroundColor: '#ee4d2d', paddingHorizontal: 24, paddingVertical: 14, borderRadius: 8 },
    orderBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
});