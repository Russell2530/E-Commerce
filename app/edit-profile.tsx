import { useState } from 'react';
import {
    View, Text, StyleSheet, TextInput,
    TouchableOpacity, ScrollView,
    ActivityIndicator, Alert
} from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft, User, Mail, Phone, Save } from 'lucide-react-native';
import axios from 'axios';
import { API_URL } from '../constants/api';
import { useAuth } from '../context/AuthContext';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function EditProfileScreen() {
    const { user, logout, setUser } = useAuth();
    const [name, setName] = useState(user?.name ?? '');
    const [email, setEmail] = useState(user?.email ?? '');
    const [noHp, setNoHp] = useState(user?.no_hp ?? '');
    const [gender, setGender] = useState(user?.gender ?? '');
    const [loading, setLoading] = useState(false);

    const handleSave = async () => {
        if (!name || !email) {
            Alert.alert('Error', 'Nama dan email wajib diisi!');
            return;
        }
        setLoading(true);
        try {
            const res = await axios.put(`${API_URL}/user/profile`, {
                name, email, no_hp: noHp, gender,
            });

            // Update user di context + AsyncStorage
            const updatedUser = res.data.user;
            setUser(updatedUser);
            await AsyncStorage.setItem('user', JSON.stringify(updatedUser));

            Alert.alert('Berhasil!', 'Profil berhasil diupdate!', [
                { text: 'OK', onPress: () => router.back() }
            ]);
        } catch (e) {
            console.log('Error:', e.response?.data);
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
                <Text style={styles.headerTitle}>Informasi Akun</Text>
                <TouchableOpacity onPress={handleSave} disabled={loading}>
                    {loading
                        ? <ActivityIndicator color="#fff" size="small" />
                        : <Save size={20} color="#fff" />
                    }
                </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>

                {/* AVATAR */}
                <View style={styles.avatarSection}>
                    <View style={styles.avatar}>
                        <User size={40} color="#fff" />
                    </View>
                    <Text style={styles.avatarName}>{user?.name}</Text>
                    <Text style={styles.avatarEmail}>{user?.email}</Text>
                    <View style={styles.memberBadge}>
                        <Text style={styles.memberText}>Member Shopee</Text>
                    </View>
                </View>

                {/* FORM */}
                <View style={styles.formCard}>
                    <Text style={styles.formTitle}>Data Pribadi</Text>

                    {/* Nama */}
                    <View style={styles.fieldGroup}>
                        <Text style={styles.fieldLabel}>Nama Lengkap</Text>
                        <View style={styles.inputWrapper}>
                            <User size={16} color="#aaa" />
                            <TextInput
                                style={styles.input}
                                value={name}
                                onChangeText={setName}
                                placeholder="Masukkan nama lengkap"
                                placeholderTextColor="#ccc"
                            />
                        </View>
                    </View>

                    {/* Email */}
                    <View style={styles.fieldGroup}>
                        <Text style={styles.fieldLabel}>Email</Text>
                        <View style={styles.inputWrapper}>
                            <Mail size={16} color="#aaa" />
                            <TextInput
                                style={styles.input}
                                value={email}
                                onChangeText={setEmail}
                                placeholder="Masukkan email"
                                placeholderTextColor="#ccc"
                                keyboardType="email-address"
                                autoCapitalize="none"
                            />
                        </View>
                        <View style={styles.verifiedBadge}>
                            <Text style={styles.verifiedText}>✓ Terverifikasi</Text>
                        </View>
                    </View>

                    {/* No HP */}
                    <View style={styles.fieldGroup}>
                        <Text style={styles.fieldLabel}>Nomor HP</Text>
                        <View style={styles.inputWrapper}>
                            <Phone size={16} color="#aaa" />
                            <TextInput
                                style={styles.input}
                                value={noHp}
                                onChangeText={setNoHp}
                                placeholder="Masukkan nomor HP"
                                placeholderTextColor="#ccc"
                                keyboardType="phone-pad"
                            />
                        </View>
                    </View>

                    {/* Gender */}
                    <View style={styles.fieldGroup}>
                        <Text style={styles.fieldLabel}>Jenis Kelamin</Text>
                        <View style={styles.genderRow}>
                            {['Laki-laki', 'Perempuan', 'Lainnya'].map(g => (
                                <TouchableOpacity
                                    key={g}
                                    style={[styles.genderOption, gender === g && styles.genderActive]}
                                    onPress={() => setGender(g)}
                                >
                                    <Text style={[styles.genderText, gender === g && styles.genderTextActive]}>
                                        {g}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                </View>

                {/* INFO AKUN */}
                <View style={styles.infoCard}>
                    <Text style={styles.formTitle}>Info Akun</Text>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Role</Text>
                        <View style={styles.roleBadge}>
                            <Text style={styles.roleText}>Pembeli</Text>
                        </View>
                    </View>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Status</Text>
                        <Text style={styles.infoValue}>Aktif</Text>
                    </View>
                    <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
                        <Text style={styles.infoLabel}>Member sejak</Text>
                        <Text style={styles.infoValue}>2026</Text>
                    </View>
                </View>

                {/* SAVE BUTTON */}
                <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={loading}>
                    {loading
                        ? <ActivityIndicator color="#fff" />
                        : <Text style={styles.saveBtnText}>Simpan Perubahan</Text>
                    }
                </TouchableOpacity>

            </ScrollView>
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
    avatarSection: {
        backgroundColor: '#ee4d2d', alignItems: 'center',
        paddingBottom: 30, paddingTop: 10, gap: 6,
    },
    avatar: {
        width: 80, height: 80, borderRadius: 40,
        backgroundColor: 'rgba(255,255,255,0.3)',
        justifyContent: 'center', alignItems: 'center',
        borderWidth: 3, borderColor: 'rgba(255,255,255,0.5)',
    },
    avatarName: { color: '#fff', fontSize: 18, fontWeight: '700' },
    avatarEmail: { color: 'rgba(255,255,255,0.8)', fontSize: 12 },
    memberBadge: {
        backgroundColor: 'rgba(255,255,255,0.25)',
        paddingHorizontal: 12, paddingVertical: 3, borderRadius: 10,
    },
    memberText: { color: '#fff', fontSize: 11, fontWeight: '600' },
    formCard: {
        backgroundColor: '#fff', margin: 12,
        borderRadius: 12, padding: 16, gap: 4,
    },
    formTitle: { fontSize: 14, fontWeight: '700', color: '#222', marginBottom: 8 },
    fieldGroup: { marginBottom: 16 },
    fieldLabel: { fontSize: 12, color: '#888', marginBottom: 6, fontWeight: '500' },
    inputWrapper: {
        flexDirection: 'row', alignItems: 'center', gap: 10,
        borderWidth: 1, borderColor: '#e5e7eb',
        borderRadius: 8, paddingHorizontal: 12,
        backgroundColor: '#fafafa',
    },
    input: { flex: 1, paddingVertical: 12, fontSize: 14, color: '#333' },
    verifiedBadge: { alignSelf: 'flex-start', marginTop: 6 },
    verifiedText: { fontSize: 11, color: '#10b981', fontWeight: '600' },
    genderRow: { flexDirection: 'row', gap: 8 },
    genderOption: {
        flex: 1, paddingVertical: 10, borderRadius: 8,
        borderWidth: 1, borderColor: '#e5e7eb',
        alignItems: 'center', backgroundColor: '#fafafa',
    },
    genderActive: { borderColor: '#ee4d2d', backgroundColor: '#fff5f3' },
    genderText: { fontSize: 12, color: '#666', fontWeight: '500' },
    genderTextActive: { color: '#ee4d2d', fontWeight: '700' },
    infoCard: {
        backgroundColor: '#fff', marginHorizontal: 12,
        borderRadius: 12, padding: 16, marginBottom: 12,
    },
    infoRow: {
        flexDirection: 'row', justifyContent: 'space-between',
        alignItems: 'center', paddingVertical: 12,
        borderBottomWidth: 1, borderBottomColor: '#f5f5f5',
    },
    infoLabel: { fontSize: 13, color: '#666' },
    infoValue: { fontSize: 13, color: '#333', fontWeight: '500' },
    roleBadge: {
        backgroundColor: '#fff5f3', paddingHorizontal: 10,
        paddingVertical: 3, borderRadius: 10,
    },
    roleText: { color: '#ee4d2d', fontSize: 11, fontWeight: '700' },
    saveBtn: {
        backgroundColor: '#ee4d2d', marginHorizontal: 12,
        borderRadius: 10, paddingVertical: 15, alignItems: 'center',
    },
    saveBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});