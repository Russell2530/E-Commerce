import { useState } from 'react';
import {
    View, Text, TextInput, TouchableOpacity,
    StyleSheet, ScrollView, KeyboardAvoidingView,
    Platform, ActivityIndicator, Alert
} from 'react-native';
import { router } from 'expo-router';
import { Eye, EyeOff, ShoppingBag } from 'lucide-react-native';
import { useAuth } from '../../context/AuthContext';
import { Image } from 'react-native';

export default function RegisterScreen() {
    const { register } = useAuth();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPass, setShowPass] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleRegister = async () => {
        if (!name || !email || !password) {
            Alert.alert('Error', 'Semua field wajib diisi!');
            return;
        }
        if (password.length < 6) {
            Alert.alert('Error', 'Password minimal 6 karakter!');
            return;
        }
        setLoading(true);
        try {
            await register(name, email, password);
            router.replace('/(tabs)');
        } catch (e) {
            Alert.alert('Gagal Daftar', e.response?.data?.message || 'Terjadi kesalahan');
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <ScrollView contentContainerStyle={styles.container}>

                <View style={styles.header}>
                    <Image
                        source={require('../../assets/images/Screenshot 2026-05-04 114901.png')}
                        style={styles.headerImage}
                        resizeMode="contain"
                    />
                </View>

                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Daftar Akun</Text>

                    <View style={styles.inputWrapper}>
                        <TextInput
                            style={styles.input}
                            placeholder="Nama Lengkap"
                            placeholderTextColor="#aaa"
                            value={name}
                            onChangeText={setName}
                        />
                    </View>

                    <View style={styles.inputWrapper}>
                        <TextInput
                            style={styles.input}
                            placeholder="Email"
                            placeholderTextColor="#aaa"
                            keyboardType="email-address"
                            autoCapitalize="none"
                            value={email}
                            onChangeText={setEmail}
                        />
                    </View>

                    <View style={[styles.inputWrapper, styles.inputRow]}>
                        <TextInput
                            style={[styles.input, { flex: 1 }]}
                            placeholder="Password (min. 6 karakter)"
                            placeholderTextColor="#aaa"
                            secureTextEntry={!showPass}
                            value={password}
                            onChangeText={setPassword}
                        />
                        <TouchableOpacity onPress={() => setShowPass(!showPass)} style={styles.eyeBtn}>
                            {showPass
                                ? <Eye size={18} color="#aaa" />
                                : <EyeOff size={18} color="#aaa" />
                            }
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity
                        style={styles.btnRegister}
                        onPress={handleRegister}
                        disabled={loading}
                    >
                        {loading
                            ? <ActivityIndicator color="#fff" />
                            : <Text style={styles.btnRegisterText}>DAFTAR</Text>
                        }
                    </TouchableOpacity>

                    <View style={styles.loginRow}>
                        <Text style={styles.loginText}>Sudah punya akun? </Text>
                        <TouchableOpacity onPress={() => router.back()}>
                            <Text style={styles.loginLink}>Masuk</Text>
                        </TouchableOpacity>
                    </View>
                </View>

            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flexGrow: 1, backgroundColor: '#ee4d2d' },
    header: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 60,
        paddingBottom: 30,
    },
    headerImage: {
        width: 200,
        height: 200,
    },
    headerTitle: { fontSize: 32, fontWeight: 'bold', color: '#fff', letterSpacing: 1 },
    headerSub: { fontSize: 14, color: 'rgba(255,255,255,0.85)' },
    card: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, flex: 1, padding: 28, paddingTop: 32 },
    cardTitle: { fontSize: 22, fontWeight: '700', color: '#222', marginBottom: 24 },
    inputWrapper: { borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 8, marginBottom: 14, backgroundColor: '#fafafa' },
    inputRow: { flexDirection: 'row', alignItems: 'center' },
    input: { paddingHorizontal: 14, paddingVertical: 13, fontSize: 14, color: '#333' },
    eyeBtn: { paddingHorizontal: 14 },
    btnRegister: { backgroundColor: '#ee4d2d', borderRadius: 8, paddingVertical: 14, alignItems: 'center', marginTop: 6 },
    btnRegisterText: { color: '#fff', fontWeight: '700', fontSize: 14, letterSpacing: 1.5 },
    loginRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
    loginText: { color: '#888', fontSize: 13 },
    loginLink: { color: '#ee4d2d', fontWeight: '700', fontSize: 13 },
});