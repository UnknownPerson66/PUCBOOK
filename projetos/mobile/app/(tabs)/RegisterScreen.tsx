import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { NavigationProp, useNavigation } from "@react-navigation/native";
import Constants from "expo-constants";

const getServerUrl = () => {
  const host = Constants.manifest?.debuggerHost?.split(":")[0];
  if (host) return `http://${host}:5000`;
  return Platform.OS === "android" || Platform.OS === "ios"
    ? 'http://192.168.100.44:5000'
    : "http://localhost:5000";
};
const SERVER_URL = getServerUrl();

type RootStackParamList = {
  RegisterScreen: undefined;
  feed: undefined;
  LoginScreen: undefined;
};

const RegisterPage = () => {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const navigation = useNavigation();

  const handleRegister = async () => {
    if (!nome || !email || !senha) {
      Alert.alert("Erro", "Por favor, preencha todos os campos.");
      return;
    }

    try {
      const response = await fetch("http://localhost:5000/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome, email, senha }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Erro ao cadastrar");
      }

      const data = await response.json();
      Alert.alert("Sucesso", data.message);

      setTimeout(() => {
        //navigation.navigate("Login"); // ou o nome da tela inicial
      }, 2000);
    } catch (err: any) {
      Alert.alert("Erro no cadastro", err.message);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>PucBook</Text>
        <View style={styles.formContainer}>
          <Text style={styles.heading}>Criar uma conta</Text>
          <Text style={styles.subtitle}>É rápido e fácil!</Text>

          <TextInput
            placeholder="Nome de usuário"
            value={nome}
            onChangeText={setNome}
            style={styles.input}
            autoCapitalize="words"
          />
          <TextInput
            placeholder="E-mail"
            value={email}
            onChangeText={setEmail}
            style={styles.input}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <TextInput
            placeholder="Senha"
            value={senha}
            onChangeText={setSenha}
            style={styles.input}
            secureTextEntry
          />

          <TouchableOpacity style={styles.button} onPress={handleRegister}>
            <Text style={styles.buttonText}>Cadastre-se</Text>
          </TouchableOpacity>

          <Text style={styles.termsText}>
            As pessoas que usam nosso serviço podem ter carregado suas informações
            de contato no PucBook. Saiba mais.
            {"\n"}
            Ao clicar em "Cadastre-se", você concorda com nossos Termos, Política
            de Privacidade e Política de Cookies. Você poderá receber notificações
            por SMS e cancelar isso quando quiser.
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f0f0f0" },
  scrollContent: { padding: 20, flexGrow: 1, justifyContent: "center" },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#EC68AA",
    textAlign: "center",
    marginBottom: 24,
  },
  formContainer: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 20,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  heading: {
    fontSize: 24,
    fontWeight: "600",
    color: "#EC68AA",
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    color: "#888",
    marginBottom: 16,
    textAlign: "center",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    fontSize: 16,
  },
  button: {
    backgroundColor: "#EC68AA",
    paddingVertical: 14,
    borderRadius: 6,
    marginTop: 8,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
    textAlign: "center",
  },
  termsText: {
    marginTop: 16,
    fontSize: 10,
    color: "#666",
    textAlign: "justify",
  },
});

export default RegisterPage;
