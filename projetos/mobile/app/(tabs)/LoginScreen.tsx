import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, KeyboardAvoidingView, Platform } from "react-native";
import { useNavigation, NavigationProp } from "@react-navigation/native";
import { useAuth } from "../contexts/AuthContext";
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

const getServerUrl = () => {
    const host = Constants.manifest?.debuggerHost?.split(':')[0];
    if (host) return `http://${host}:5000`;
    return Platform.OS === 'android' || Platform.OS === 'ios'
        ? 'http://<ipv4>:5000'
        : 'http://localhost:5000';
};
const SERVER_URL = getServerUrl();

type RootStackParamList = {
  RegisterScreen: undefined;
  feed: undefined;
  Login: undefined;
};

type NavigationProps = NativeStackNavigationProp<RootStackParamList>;

const LoginScreen = () => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { setUsuarioAtual } = useAuth();

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
  if (!email || !senha) {
    Alert.alert("Erro", "Preencha email e senha.");
    return;
  }

  setLoading(true);

  try {
    const response = await fetch(`${SERVER_URL}/api/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, senha }), 
    });

    const data = await response.json();
    
    if (!response.ok) {

      throw new Error(data.message || "Erro no login");
    }

      // Salvar no AsyncStorage (react-native)
      // Exemplo:
      // await AsyncStorage.setItem("userId", data.usuario._id);

      await AsyncStorage.setItem("userId", data.usuario._id);
      await AsyncStorage.setItem("token", data.token);
      await AsyncStorage.setItem("isAdmin", data.usuario.isAdmin ? "true" : "false");
      await AsyncStorage.setItem("usuario", JSON.stringify({
        _id: data.usuario._id,
        nome: data.usuario.nome,
        email: data.usuario.email,
        fotoPerfil: data.usuario.fotoPerfil || "",
        fotoCapa: data.usuario.fotoCapa || "",
      }));

        setUsuarioAtual({
          _id: data.usuario._id,
          nome: data.usuario.nome,
          email: data.usuario.email,
          fotoPerfil: data.usuario.fotoPerfil || "",
          fotoCapa: data.usuario.fotoCapa || "",
          isAdmin: data.role || "",
      });

      Alert.alert("Sucesso", "Login realizado com sucesso!");
      navigation.navigate("feed");

    } catch (error: any) {
      Alert.alert("Erro", error.message || "Erro no login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={styles.box}>
        <Text style={styles.title}>PucBook</Text>
        <Text style={styles.subtitle}>Compartilhe, aprenda e cresça na sua rede.</Text>

        <TextInput
          style={styles.input}
          placeholder="E-mail"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />

        <TextInput
          style={styles.input}
          placeholder="Senha"
          secureTextEntry
          value={senha}
          onChangeText={setSenha}
          autoCapitalize="none"
        />

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleLogin}
          disabled={loading}
        >
          <Text style={styles.buttonText}>{loading ? "Entrando..." : "Entrar"}</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate("RegisterScreen")}>
            <Text style={styles.link}>Criar conta</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#f5f5f5", padding: 16 },
  box: { width: "100%", maxWidth: 400, backgroundColor: "#fff", padding: 20, borderRadius: 8, elevation: 4 },
  title: { fontSize: 32, fontWeight: "bold", color: "#EC68AA", marginBottom: 8, textAlign: "center" },
  subtitle: { fontSize: 16, color: "#555", marginBottom: 24, textAlign: "center" },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 6, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 16 },
  button: { backgroundColor: "#EC68AA", paddingVertical: 14, borderRadius: 6, alignItems: "center" },
  buttonDisabled: { backgroundColor: "#d09dc6" },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  link: { color: "#EC68AA", textAlign: "center", marginTop: 16, fontWeight: "600" },
});

export default LoginScreen;
