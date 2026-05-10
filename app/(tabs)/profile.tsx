import {
    View, Text, StyleSheet, TouchableOpacity,
    Alert, ScrollView, Image
} from 'react-native';
import { router } from 'expo-router';
import {
    User, ShoppingBag, Heart, MapPin,
    HelpCircle, Shield, ChevronRight,
    LogOut, Settings, Bell
} from 'lucide-react-native';
import { useAuth } from '../../context/AuthContext';

export default function ProfileScreen() {
    const { user, logout } = useAuth();

    const handleLogout = () => {
        Alert.alert(
            'Keluar',
            'Yakin mau keluar dari akun ini?',
            [
                { text: 'Batal', style: 'cancel' },
                {
                    text: 'Keluar',
                    style: 'destructive',
                    onPress: async () => {
                        await logout();
                        router.replace('/(auth)/login');
                    }
                }
            ]
        );
    };

    const menuItems = [
        {
            section: 'Akun Saya',
            items: [
                { icon: User, color: '#ee4d2d', label: 'Informasi Akun', sub: 'Nama, email, nomor HP', onPress: () => router.push('/edit-profile') },
                { icon: MapPin,   color: '#3b82f6', label: 'Alamat Saya',       sub: 'Kelola alamat pengiriman' },
                { icon: Bell, color: '#f59e0b', label: 'Notifikasi', sub: 'Atur preferensi notifikasi', onPress: () => router.push('/notifications') },
                { icon: Shield,   color: '#10b981', label: 'Keamanan Akun',     sub: 'Password & keamanan' },
            ]
        },
        {
            section: 'Transaksi',
            items: [
                { icon: ShoppingBag, color: '#8b5cf6', label: 'Pesanan Saya',   sub: 'Lihat riwayat pesanan', onPress: () => router.push('/(tabs)/history') },
                { icon: Heart,       color: '#ec4899', label: 'Wishlist',       sub: 'Produk yang kamu sukai' },
            ]
        },
        {
            section: 'Lainnya',
            items: [
                { icon: HelpCircle, color: '#06b6d4', label: 'Pusat Bantuan',  sub: 'FAQ & hubungi kami' },
                { icon: Settings,   color: '#6b7280', label: 'Pengaturan',     sub: 'Preferensi aplikasi' },
            ]
        },
    ];

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>

            {/* HEADER */}
            <View style={styles.header}>
                <View style={styles.avatarWrapper}>
                    <View style={styles.avatar}>
                        <User size={36} color="#fff" />
                    </View>
                    <View style={styles.onlineDot} />
                </View>
                <View style={styles.userInfo}>
                    <Text style={styles.userName}>{user?.name}</Text>
                    <Text style={styles.userEmail}>{user?.email}</Text>
                    <View style={styles.memberBadge}>
                        <Text style={styles.memberText}>Member Shopee</Text>
                    </View>
                </View>
            </View>

            {/* STATS */}
            <View style={styles.statsCard}>
                {[
                    { label: 'Pesanan', value: '0' },
                    { label: 'Wishlist', value: '0' },
                    { label: 'Ulasan', value: '0' },
                ].map((stat, i) => (
                    <View key={i} style={[styles.statItem, i < 2 && styles.statBorder]}>
                        <Text style={styles.statValue}>{stat.value}</Text>
                        <Text style={styles.statLabel}>{stat.label}</Text>
                    </View>
                ))}
            </View>

            {/* MENU */}
            {menuItems.map((section, si) => (
                <View key={si} style={styles.section}>
                    <Text style={styles.sectionTitle}>{section.section}</Text>
                    <View style={styles.menuCard}>
                        {section.items.map((item, ii) => (
                            <TouchableOpacity
                                key={ii}
                                style={[styles.menuItem, ii < section.items.length - 1 && styles.menuBorder]}
                                onPress={item.onPress}
                            >
                                <View style={[styles.menuIcon, { backgroundColor: item.color + '20' }]}>
                                    <item.icon size={18} color={item.color} />
                                </View>
                                <View style={styles.menuText}>
                                    <Text style={styles.menuLabel}>{item.label}</Text>
                                    <Text style={styles.menuSub}>{item.sub}</Text>
                                </View>
                                <ChevronRight size={16} color="#ccc" />
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>
            ))}

            {/* LOGOUT */}
            <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                <LogOut size={18} color="#ee4d2d" />
                <Text style={styles.logoutText}>Keluar</Text>
            </TouchableOpacity>

            <Text style={styles.version}>Shopee v1.0.0</Text>

        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    header: {
        backgroundColor: '#ee4d2d',
        paddingTop: 52, paddingBottom: 24,
        paddingHorizontal: 20,
        flexDirection: 'row', alignItems: 'center', gap: 16,
    },
    avatarWrapper: { position: 'relative' },
    avatar: {
        width: 64, height: 64, borderRadius: 32,
        backgroundColor: 'rgba(255,255,255,0.3)',
        justifyContent: 'center', alignItems: 'center',
        borderWidth: 2, borderColor: 'rgba(255,255,255,0.5)',
    },
    onlineDot: {
        position: 'absolute', bottom: 2, right: 2,
        width: 12, height: 12, borderRadius: 6,
        backgroundColor: '#4ade80',
        borderWidth: 2, borderColor: '#ee4d2d',
    },
    userInfo: { flex: 1, gap: 3 },
    userName: { color: '#fff', fontSize: 18, fontWeight: '700' },
    userEmail: { color: 'rgba(255,255,255,0.8)', fontSize: 12 },
    memberBadge: {
        alignSelf: 'flex-start',
        backgroundColor: 'rgba(255,255,255,0.25)',
        paddingHorizontal: 8, paddingVertical: 2,
        borderRadius: 10, marginTop: 2,
    },
    memberText: { color: '#fff', fontSize: 10, fontWeight: '600' },
    statsCard: {
        backgroundColor: '#fff', flexDirection: 'row',
        marginHorizontal: 16, marginTop: -12,
        borderRadius: 12, elevation: 3,
        shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 8,
    },
    statItem: { flex: 1, alignItems: 'center', paddingVertical: 16 },
    statBorder: { borderRightWidth: 1, borderRightColor: '#f0f0f0' },
    statValue: { fontSize: 18, fontWeight: '700', color: '#222' },
    statLabel: { fontSize: 11, color: '#888', marginTop: 2 },
    section: { marginTop: 16, paddingHorizontal: 16 },
    sectionTitle: { fontSize: 12, color: '#aaa', fontWeight: '600', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
    menuCard: { backgroundColor: '#fff', borderRadius: 12, overflow: 'hidden' },
    menuItem: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
    menuBorder: { borderBottomWidth: 1, borderBottomColor: '#f5f5f5' },
    menuIcon: { width: 38, height: 38, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
    menuText: { flex: 1 },
    menuLabel: { fontSize: 14, color: '#222', fontWeight: '500' },
    menuSub: { fontSize: 11, color: '#aaa', marginTop: 1 },
    logoutBtn: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        backgroundColor: '#fff', margin: 16, padding: 14,
        borderRadius: 12, gap: 8,
        borderWidth: 1, borderColor: '#fee2e2',
    },
    logoutText: { color: '#ee4d2d', fontWeight: '700', fontSize: 14 },
    version: { textAlign: 'center', color: '#ccc', fontSize: 12, marginBottom: 24 },
});