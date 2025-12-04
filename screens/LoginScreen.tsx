// screens/LoginScreen.tsx
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  auth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "../firebase";

const LoginScreen: React.FC = () => {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");

  const saveLoginInfo = async (emailValue: string) => {
    try {
      await AsyncStorage.setItem("lastUserEmail", emailValue);
    } catch (e) {
      console.log("Gagal simpan email:", e);
    }
  };

  const handleRegister = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Email dan password harus diisi.");
      return;
    }

    try {
      await createUserWithEmailAndPassword(auth, email, password);
      await saveLoginInfo(email);
    } catch (error: any) {
      console.log(error);
      Alert.alert("Error", error.message ?? "Gagal register");
    }
  };

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Email dan password harus diisi.");
      return;
    }

    try {
      await signInWithEmailAndPassword(auth, email, password);
      await saveLoginInfo(email);
    } catch (error: any) {
      console.log(error);
      Alert.alert("Error", error.message ?? "Gagal login");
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
        Autentikasi: Email / Username + Password (Firebase Auth)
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
