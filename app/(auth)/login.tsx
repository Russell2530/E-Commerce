import { useState } from 'react';
import {
    View, Text, TextInput, TouchableOpacity,
    StyleSheet, ScrollView, Image,
    KeyboardAvoidingView, Platform, ActivityIndicator, Alert
} from 'react-native';
import { router } from 'expo-router';
import { Eye, EyeOff } from 'lucide-react-native';
import { useAuth } from '../../context/AuthContext';

export default function LoginScreen() {
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPass, setShowPass] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert('Error', 'Email dan password wajib diisi!');
            return;
        }
        setLoading(true);
        try {
            await login(email, password);
            router.replace('/(tabs)');
        } catch (e) {
            Alert.alert('Gagal Login', e.response?.data?.message || 'Terjadi kesalahan');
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
                    <Text style={styles.cardTitle}>Masuk</Text>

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
                            placeholder="Password"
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
                        style={styles.btnLogin}
                        onPress={handleLogin}
                        disabled={loading}
                    >
                        {loading
                            ? <ActivityIndicator color="#fff" />
                            : <Text style={styles.btnLoginText}>MASUK</Text>
                        }
                    </TouchableOpacity>

                    <View style={styles.divider}>
                        <View style={styles.dividerLine} />
                        <Text style={styles.dividerText}>ATAU</Text>
                        <View style={styles.dividerLine} />
                    </View>

                    <View style={styles.registerRow}>
                        <Text style={styles.registerText}>Belum punya akun? </Text>
                        <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
                            <Text style={styles.registerLink}>Daftar</Text>
                        </TouchableOpacity>
                    </View>
                </View>

            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        backgroundColor: '#ee4d2d',
    },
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
    card: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        flex: 1,
        padding: 28,
        paddingTop: 32,
    },
    cardTitle: {
        fontSize: 22,
        fontWeight: '700',
        color: '#222',
        marginBottom: 24,
    },
    inputWrapper: {
        borderWidth: 1,
        borderColor: '#e5e7eb',
        borderRadius: 8,
        marginBottom: 14,
        backgroundColor: '#fafafa',
    },
    inputRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    input: {
        paddingHorizontal: 14,
        paddingVertical: 13,
        fontSize: 14,
        color: '#333',
    },
    eyeBtn: {
        paddingHorizontal: 14,
    },
    btnLogin: {
        backgroundColor: '#ee4d2d',
        borderRadius: 8,
        paddingVertical: 14,
        alignItems: 'center',
        marginTop: 6,
    },
    btnLoginText: {
        color: '#fff',
        fontWeight: '700',
        fontSize: 14,
        letterSpacing: 1.5,
    },
    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 20,
        gap: 10,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: '#e5e7eb',
    },
    dividerText: {
        color: '#aaa',
        fontSize: 12,
    },
    registerRow: {
        flexDirection: 'row',
        justifyContent: 'center',
    },
    registerText: {
        color: '#888',
        fontSize: 13,
    },
    registerLink: {
        color: '#ee4d2d',
        fontWeight: '700',
        fontSize: 13,
    },
});