import { useState, useCallback } from 'react';
import {
    View, Text, FlatList, StyleSheet,
    TouchableOpacity, ActivityIndicator,
    RefreshControl
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { ArrowLeft, Bell, Package, Truck, Box, CheckCircle, Clock, ShoppingBag } from 'lucide-react-native';
import axios from 'axios';
import { API_URL } from '../constants/api';

export default function NotificationsScreen() {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchNotifications = async () => {
        try {
            const res = await axios.get(`${API_URL}/transactions`);
            const data = res.data?.transactions ?? [];
            setTransactions(Array.isArray(data) ? data : []);
        } catch (e) {
            console.log(e);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            setLoading(true);
            fetchNotifications();
        }, [])
    );

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchNotifications();
    }, []);

    const getStatusInfo = (status) => {
        const map = {
            'Proses':      { Icon: Clock,        color: '#3b82f6', bg: '#eff6ff', msg: 'Pesananmu sedang diproses oleh penjual.' },
            'Packing':     { Icon: Box,           color: '#f59e0b', bg: '#fffbeb', msg: 'Pesananmu sedang dikemas oleh penjual.' },
            'Pengantaran': { Icon: Truck,         color: '#8b5cf6', bg: '#f5f3ff', msg: 'Pesananmu sedang dalam perjalanan ke alamatmu.' },
            'Selesai':     { Icon: CheckCircle,   color: '#10b981', bg: '#ecfdf5', msg: 'Pesananmu telah selesai. Yuk berikan ulasan!' },
        };
        return map[status] ?? { Icon: Bell, color: '#6b7280', bg: '#f9fafb', msg: 'Ada update untuk pesananmu.' };
    };

    const formatPrice = (price) => 'Rp ' + Number(price).toLocaleString('id-ID');

    if (loading) return <ActivityIndicator size="large" color="#ee4d2d" style={{ marginTop: 80 }} />;

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ArrowLeft size={22} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Notifikasi</Text>
                <View style={{ width: 22 }} />
            </View>

            <FlatList
                data={transactions}
                keyExtractor={item => item.id.toString()}
                contentContainerStyle={styles.list}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#ee4d2d']} />}
                renderItem={({ item }) => {
                    const status = item.status_pengiriman ?? 'Proses';
                    const { Icon, color, bg, msg } = getStatusInfo(status);
                    return (
                        <TouchableOpacity
                            style={styles.card}
                            onPress={() => router.push('/(tabs)/history')}
                        >
                            <View style={[styles.iconWrap, { backgroundColor: bg }]}>
                                <Icon size={22} color={color} />
                            </View>
                            <View style={styles.content}>
                                <View style={styles.topRow}>
                                    <Text style={styles.title}>Update Pesanan — <Text style={{ color }}>{status}</Text></Text>
                                    <Text style={styles.time}>{item.created_at}</Text>
                                </View>
                                <Text style={styles.productName} numberOfLines={1}>
                                    {item.product?.nama_barang}
                                </Text>
                                <Text style={styles.msg}>{msg}</Text>
                                <Text style={styles.price}>{formatPrice(item.total_harga)}</Text>
                            </View>
                            <View style={styles.unreadDot} />
                        </TouchableOpacity>
                    );
                }}
                ListHeaderComponent={
                    <View style={styles.tabRow}>
                        <View style={styles.tabActive}><Text style={styles.tabActiveText}>Semua</Text></View>
                        <TouchableOpacity style={styles.tab}><Text style={styles.tabText}>Pesanan</Text></TouchableOpacity>
                        <TouchableOpacity style={styles.tab}><Text style={styles.tabText}>Promosi</Text></TouchableOpacity>
                    </View>
                }
                ListEmptyComponent={
                    <View style={styles.empty}>
                        <View style={styles.emptyIcon}>
                            <Bell size={40} color="#fca5a5" />
                        </View>
                        <Text style={styles.emptyTitle}>Belum ada notifikasi</Text>
                        <Text style={styles.emptySub}>Kami akan memberitahumu jika ada update pesanan</Text>
                    </View>
                }
            />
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
    list: { paddingBottom: 24 },
    tabRow: {
        flexDirection: 'row', backgroundColor: '#fff',
        borderBottomWidth: 1, borderBottomColor: '#f0f0f0',
    },
    tabActive: {
        paddingHorizontal: 20, paddingVertical: 14,
        borderBottomWidth: 2, borderBottomColor: '#ee4d2d',
    },
    tabActiveText: { color: '#ee4d2d', fontWeight: '700', fontSize: 13 },
    tab: { paddingHorizontal: 20, paddingVertical: 14 },
    tabText: { color: '#888', fontSize: 13 },
    card: {
        flexDirection: 'row', backgroundColor: '#fff',
        padding: 14, gap: 12,
        borderBottomWidth: 1, borderBottomColor: '#f5f5f5',
        alignItems: 'flex-start',
    },
    iconWrap: {
        width: 46, height: 46, borderRadius: 23,
        justifyContent: 'center', alignItems: 'center',
        flexShrink: 0,
    },
    content: { flex: 1, gap: 3 },
    topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
    title: { fontSize: 12, fontWeight: '600', color: '#333', flex: 1 },
    time: { fontSize: 10, color: '#aaa', marginLeft: 8, flexShrink: 0 },
    productName: { fontSize: 13, fontWeight: '700', color: '#222' },
    msg: { fontSize: 12, color: '#666', lineHeight: 17 },
    price: { fontSize: 13, fontWeight: '700', color: '#ee4d2d', marginTop: 2 },
    unreadDot: {
        width: 8, height: 8, borderRadius: 4,
        backgroundColor: '#ee4d2d', marginTop: 4, flexShrink: 0,
    },
    empty: { alignItems: 'center', paddingTop: 80, paddingHorizontal: 40, gap: 12 },
    emptyIcon: {
        width: 80, height: 80, borderRadius: 40,
        backgroundColor: '#fff5f3', justifyContent: 'center', alignItems: 'center',
    },
    emptyTitle: { fontSize: 15, fontWeight: '700', color: '#555' },
    emptySub: { fontSize: 13, color: '#aaa', textAlign: 'center', lineHeight: 20 },
});