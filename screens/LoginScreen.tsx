// screens/LoginScreen.tsx
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

type Props = {
  navigation: any;
};

const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");

  // AUTO-LOGIN: kalau sudah pernah login, langsung ke Chat
  useEffect(() => {
    const checkAutoLogin = async () => {
      try {
        const savedEmail = await AsyncStorage.getItem("currentUserEmail");
        const savedPass = await AsyncStorage.getItem("currentUserPassword");
        if (savedEmail && savedPass) {
          navigation.replace("Chat");
        }
      } catch (e) {
        console.log("Gagal cek auto-login:", e);
      }
    };

    checkAutoLogin();
  }, [navigation]);

  const handleRegister = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Email dan password harus diisi.");
      return;
    }

    try {
      await AsyncStorage.setItem("currentUserEmail", email);
      await AsyncStorage.setItem("currentUserPassword", password);
      Alert.alert("Register berhasil", "Akun disimpan di perangkat ini.");
      navigation.replace("Chat");
    } catch (e) {
      console.log("Gagal register:", e);
      Alert.alert("Error", "Gagal menyimpan akun.");
    }
  };

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Email dan password harus diisi.");
      return;
    }

    try {
      const savedEmail = await AsyncStorage.getItem("currentUserEmail");
      const savedPass = await AsyncStorage.getItem("currentUserPassword");

      if (savedEmail === email && savedPass === password) {
        navigation.replace("Chat");
      } else {
        Alert.alert(
          "Login gagal",
          "Email / password salah atau akun belum terdaftar."
        );
      }
    } catch (e) {
      console.log("Gagal login:", e);
      Alert.alert("Error", "Terjadi kesalahan saat login.");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Login Chat</Text>

      <TextInput
        style={styles.input}
        placeholder="Email / Username"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <TextInput
        style={styles.input}
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <View style={styles.buttonRow}>
        <Button title="Register" onPress={handleRegister} />
        <Button title="Login" onPress={handleLogin} />
      </View>

      <Text style={styles.hint}>
        Akun disimpan lokal (AsyncStorage) dan akan auto-login saat aplikasi
        dibuka lagi.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20 },
  title: { fontSize: 24, textAlign: "center", marginBottom: 24 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
    marginTop: 8,
  },
  hint: {
    marginTop: 16,
    textAlign: "center",
    fontSize: 12,
    color: "#666",
  },
});

export default LoginScreen;
