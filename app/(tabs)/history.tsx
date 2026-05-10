import { useState, useCallback } from 'react';
import {
    View, Text, FlatList, StyleSheet,
    Image, TouchableOpacity, ActivityIndicator,
    RefreshControl
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Package, CheckCircle, Truck, Box, Clock } from 'lucide-react-native';
import axios from 'axios';
import { API_URL } from '../../constants/api';

export default function HistoryScreen() {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchHistory = async () => {
        try {
            const res = await axios.get(`${API_URL}/transactions`);
            const data = res.data?.transactions ?? res.data ?? [];
            setTransactions(Array.isArray(data) ? data : []);
        } catch (e) {
            console.log(e);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    // Fetch ulang setiap kali tab History dibuka
    useFocusEffect(
        useCallback(() => {
            setLoading(true);
            fetchHistory();
        }, [])
    );

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchHistory();
    }, []);

    const formatPrice = (price) => 'Rp ' + Number(price).toLocaleString('id-ID');

    const getStatusStyle = (status) => {
        const map = {
            'Proses':      { color: '#3b82f6', bg: '#eff6ff', Icon: Clock },
            'Packing':     { color: '#f59e0b', bg: '#fffbeb', Icon: Box },
            'Pengantaran': { color: '#8b5cf6', bg: '#f5f3ff', Icon: Truck },
            'Selesai':     { color: '#10b981', bg: '#ecfdf5', Icon: CheckCircle },
        };
        return map[status] || { color: '#6b7280', bg: '#f9fafb', Icon: Package };
    };

    const steps = ['Proses', 'Packing', 'Pengantaran', 'Selesai'];

    const renderItem = ({ item }) => {
        const status = item.status_pengiriman ?? item.order_update?.status ?? 'Proses';
        const { color, bg, Icon } = getStatusStyle(status);
        const currentStep = steps.indexOf(status);

        return (
            <View style={styles.card}>
                {/* Header */}
                <View style={styles.cardHeader}>
                    <View style={styles.storeRow}>
                        <Package size={14} color="#ee4d2d" />
                        <Text style={styles.storeName}>Shopee Official</Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: bg }]}>
                        <Icon size={12} color={color} />
                        <Text style={[styles.statusText, { color }]}>{status}</Text>
                    </View>
                </View>

                {/* Produk */}
                <View style={styles.productRow}>
                    <View style={styles.productImg}>
                        {item.product?.gambar
                            ? <Image
                                source={{ uri: item.product?.gambar }}  // ← langsung pakai gambar dari response
                                style={{ width: '100%', height: '100%' }}
                                resizeMode="cover"
                            />
                            : <View style={styles.imgPlaceholder}>
                                <Package size={20} color="#fca5a5" />
                              </View>
                        }
                    </View>
                    <View style={styles.productDetail}>
                        <Text style={styles.productName} numberOfLines={2}>
                            {item.product?.nama_barang}
                        </Text>
                        <Text style={styles.productQty}>x{item.jumlah}</Text>
                        <Text style={styles.productPrice}>
                            {formatPrice(item.product?.harga)}
                        </Text>
                    </View>
                </View>

                {/* Total */}
                <View style={styles.totalRow}>
                    <Text style={styles.totalLabel}>Total Pesanan:</Text>
                    <Text style={styles.totalValue}>{formatPrice(item.total_harga)}</Text>
                </View>

                {/* Progress */}
                <View style={styles.progressContainer}>
                    {steps.map((step, i) => {
                        const active = i <= currentStep;
                        return (
                            <View key={step} style={styles.stepWrapper}>
                                <View style={[styles.stepDot, active && { backgroundColor: '#ee4d2d' }]}>
                                    {i < currentStep
                                        ? <CheckCircle size={10} color="#fff" fill="#fff" />
                                        : <Text style={[styles.stepNum, active && { color: '#fff' }]}>{i + 1}</Text>
                                    }
                                </View>
                                <Text style={[styles.stepLabel, active && { color: '#ee4d2d' }]}>{step}</Text>
                                {i < steps.length - 1 && (
                                    <View style={[styles.stepLine, i < currentStep && { backgroundColor: '#ee4d2d' }]} />
                                )}
                            </View>
                        );
                    })}
                </View>

            </View>
        );
    };

    if (loading) return <ActivityIndicator size="large" color="#ee4d2d" style={{ marginTop: 80 }} />;

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Pesanan Saya</Text>
            </View>

            <FlatList
                data={transactions}
                keyExtractor={item => item.id.toString()}
                contentContainerStyle={styles.list}
                renderItem={renderItem}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#ee4d2d']} />
                }
                ListEmptyComponent={
                    <View style={styles.empty}>
                        <Package size={56} color="#fca5a5" />
                        <Text style={styles.emptyTitle}>Belum ada pesanan</Text>
                        <Text style={styles.emptySub}>Yuk mulai belanja di Shopee!</Text>
                    </View>
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    header: {
        backgroundColor: '#ee4d2d',
        paddingTop: 52, paddingBottom: 14,
        paddingHorizontal: 16,
    },
    headerTitle: { color: '#fff', fontSize: 18, fontWeight: '700' },
    list: { padding: 12, gap: 12, paddingBottom: 24 },
    card: {
        backgroundColor: '#fff', borderRadius: 10,
        overflow: 'hidden', elevation: 1,
        shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4,
    },
    cardHeader: {
        flexDirection: 'row', justifyContent: 'space-between',
        alignItems: 'center', padding: 12,
        borderBottomWidth: 1, borderBottomColor: '#f5f5f5',
    },
    storeRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    storeName: { fontSize: 13, fontWeight: '600', color: '#333' },
    statusBadge: {
        flexDirection: 'row', alignItems: 'center', gap: 4,
        paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20,
    },
    statusText: { fontSize: 12, fontWeight: '600' },
    productRow: { flexDirection: 'row', gap: 12, padding: 12 },
    productImg: {
        width: 64, height: 64, borderRadius: 8,
        overflow: 'hidden', backgroundColor: '#fff5f3',
    },
    imgPlaceholder: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    productDetail: { flex: 1 },
    productName: { fontSize: 13, color: '#333', lineHeight: 18 },
    productQty: { fontSize: 12, color: '#aaa', marginTop: 2 },
    productPrice: { fontSize: 13, color: '#ee4d2d', fontWeight: '600', marginTop: 4 },
    totalRow: {
        flexDirection: 'row', justifyContent: 'space-between',
        alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10,
        borderTopWidth: 1, borderTopColor: '#f5f5f5',
    },
    totalLabel: { fontSize: 13, color: '#666' },
    totalValue: { fontSize: 15, fontWeight: '700', color: '#ee4d2d' },
    progressContainer: {
        flexDirection: 'row', alignItems: 'flex-start',
        paddingHorizontal: 16, paddingVertical: 14,
        borderTopWidth: 1, borderTopColor: '#f5f5f5',
    },
    stepWrapper: { flex: 1, alignItems: 'center', position: 'relative' },
    stepDot: {
        width: 26, height: 26, borderRadius: 13,
        backgroundColor: '#e5e7eb',
        justifyContent: 'center', alignItems: 'center',
        marginBottom: 4,
    },
    stepNum: { fontSize: 10, fontWeight: '700', color: '#aaa' },
    stepLabel: { fontSize: 9, color: '#aaa', textAlign: 'center', fontWeight: '500' },
    stepLine: {
        position: 'absolute', top: 13, left: '50%',
        width: '100%', height: 2, backgroundColor: '#e5e7eb',
        zIndex: -1,
    },
    empty: { alignItems: 'center', paddingTop: 80, gap: 10 },
    emptyTitle: { fontSize: 15, fontWeight: '600', color: '#555' },
    emptySub: { fontSize: 13, color: '#aaa' },
});