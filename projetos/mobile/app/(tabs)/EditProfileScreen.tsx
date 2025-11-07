import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  ScrollView,
  Alert,
  ActivityIndicator,
  Platform,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useAuth } from "../contexts/AuthContext";
import Layout from "@/components/shared/layout";
import { Ionicons } from "@expo/vector-icons";
import Constants from "expo-constants";
import { useNavigation } from "@react-navigation/native";

const getServerUrl = () => {
  const host = Constants.manifest?.debuggerHost?.split(":")[0];
  if (host) return `http://${host}:5000`;
  return Platform.OS === "android" || Platform.OS === "ios"
    ? "http://<ipv4>:5000" 
    : "http://localhost:5000";
};
const SERVER_URL = getServerUrl();

const EditProfileScreen = () => {
  const { usuarioAtual, setUsuarioAtual } = useAuth();

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [sobre, setSobre] = useState("");
  const [fotoPerfil, setFotoPerfil] = useState<string | null>(null);
  const [capa, setCapa] = useState<string | null>(null);

  const [fotoPerfilFile, setFotoPerfilFile] = useState<any>(null);
  const [capaFile, setCapaFile] = useState<any>(null);

  const [sucesso, setSucesso] = useState(false); 
  const [carregando, setCarregando] = useState(false);

  const navigation = useNavigation<any>();

  useEffect(() => {
    if (usuarioAtual) {
      setNome(usuarioAtual.nome);
      setEmail(usuarioAtual.email);
      setSobre(usuarioAtual.sobre || "");
      setSenha("");
      setFotoPerfil(
        usuarioAtual.fotoPerfil
          ? `${SERVER_URL}${usuarioAtual.fotoPerfil}`
          : null
      );
      setCapa(
        usuarioAtual.fotoCapa
          ? `${SERVER_URL}${usuarioAtual.fotoCapa}`
          : null
      );
    }
  }, [usuarioAtual]);

  const pickImage = async (tipo: "perfil" | "capa") => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert("Permissão necessária", "Permita acesso à galeria.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled && result.assets.length > 0) {
      const uri = result.assets[0].uri;
      if (tipo === "perfil") {
        setFotoPerfil(uri);
        setFotoPerfilFile(result.assets[0]);
      } else {
        setCapa(uri);
        setCapaFile(result.assets[0]);
      }
    }
  };

  const salvarPerfil = async () => {
    if (!usuarioAtual?._id) {
      Alert.alert("Erro", "Usuário não autenticado");
      return;
    }

    setCarregando(true);

    try {
      const body: any = { nome, email, sobre };
      if (senha.trim() !== "") body.senha = senha;

      const respInfo = await fetch(
        `${SERVER_URL}/api/usuarios/${usuarioAtual._id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      );
      if (!respInfo.ok) throw new Error("Erro ao atualizar perfil");

      let novoFotoPerfilPath: string | undefined = usuarioAtual.fotoPerfil;
      let novaFotoCapaPath: string | undefined = usuarioAtual.fotoCapa;

      if (fotoPerfilFile) {
        const fd = new FormData();
        let uri = fotoPerfilFile.uri;
        if (!uri.startsWith("file://")) {
          uri = "file://" + uri;
        }
        const uriParts = uri.split(".");
        const fileType = uriParts[uriParts.length - 1].toLowerCase();

        fd.append(
          "foto", 
          {
            uri,
            name: `perfil.${fileType}`,
            type: `image/${fileType === "png" ? "png" : "jpeg"}`,
          } as any
        );

        const respFoto = await fetch(
          `${SERVER_URL}/api/usuarios/${usuarioAtual._id}/foto-perfil`,
          {
            method: "PUT",
            body: fd,
          }
        );
        if (!respFoto.ok) throw new Error("Erro ao atualizar foto de perfil");

        const dadosFoto: any = await respFoto.json();
        novoFotoPerfilPath = dadosFoto.fotoPerfil; 
      }

      // 3) Atualiza foto de capa, se o usuário escolheu
      if (capaFile) {
        const fd2 = new FormData();
        let uri2 = capaFile.uri;
        if (!uri2.startsWith("file://")) {
          uri2 = "file://" + uri2;
        }
        const uriParts2 = uri2.split(".");
        const fileType2 = uriParts2[uriParts2.length - 1].toLowerCase();

        fd2.append(
          "capa", 
          {
            uri: uri2,
            name: `capa.${fileType2}`,
            type: `image/${fileType2 === "png" ? "png" : "jpeg"}`,
          } as any
        );

        const respCapa = await fetch(
          `${SERVER_URL}/api/usuarios/${usuarioAtual._id}/foto-capa`,
          {
            method: "PUT",
            body: fd2,
          }
        );
        if (!respCapa.ok) throw new Error("Erro ao atualizar foto de capa");

        const dadosCapa: any = await respCapa.json();
        novaFotoCapaPath = dadosCapa.fotoCapa; 
      }

      setUsuarioAtual((prev) =>
        prev
          ? {
              ...prev,
              nome,
              email,
              sobre,
              fotoPerfil: novoFotoPerfilPath,
              fotoCapa: novaFotoCapaPath,
            }
          : null
      );

      setSenha("");
      setFotoPerfilFile(null);
      setCapaFile(null);

      setSucesso(true);
      setTimeout(() => setSucesso(false), 3000);
    } catch (error: any) {
      console.error("Erro ao salvar perfil:", error);
      Alert.alert("Erro", error.message || "Erro ao atualizar perfil");
    } finally {
      setCarregando(false);
    }
  };

  return (
    <Layout>
      {/* Banner de feedback visual */}
      {sucesso && (
        <View style={styles.bannerSucesso}>
          <Text style={styles.textoBanner}>Alterações salvas com sucesso!</Text>
        </View>
      )}

      <ScrollView contentContainerStyle={styles.container}>
        {/* Capa */}
        <View style={styles.capaContainer}>
          {capa ? (
            <Image source={{ uri: capa }} style={styles.capaImagem} />
          ) : (
            <View style={styles.semCapa}>
              <Ionicons name="image-outline" size={40} color="#888" />
              <Text style={{ color: "#888" }}>Adicionar capa</Text>
            </View>
          )}
          <TouchableOpacity
            style={styles.botaoAlterarCapa}
            onPress={() => pickImage("capa")}
          >
            <Ionicons name="camera" size={20} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Avatar */}
        <View style={styles.avatarContainer}>
          {fotoPerfil ? (
            <Image source={{ uri: fotoPerfil }} style={styles.avatarImagem} />
          ) : (
            <View style={styles.semFoto}>
              <Ionicons name="person-outline" size={40} color="#888" />
            </View>
          )}
          <TouchableOpacity
            style={styles.botaoAlterarFoto}
            onPress={() => pickImage("perfil")}
          >
            <Ionicons name="camera" size={16} color="#fff" />
          </TouchableOpacity>
        </View>

        <View style={styles.formContainer}>
          <Text style={styles.label}>Nome</Text>
          <TextInput
            style={styles.input}
            value={nome}
            onChangeText={setNome}
            placeholder="Seu nome"
          />

          <Text style={styles.label}>E-mail</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            placeholder="seu@email.com"
          />

          <Text style={styles.label}>Sobre</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={sobre}
            onChangeText={setSobre}
            placeholder="Conte um pouco sobre você..."
            multiline
            numberOfLines={4}
          />

          <Text style={styles.label}>Nova senha</Text>
          <TextInput
            style={styles.input}
            value={senha}
            onChangeText={setSenha}
            placeholder="Digite a nova senha"
            secureTextEntry
          />

          <TouchableOpacity
            style={styles.botaoSalvar}
            onPress={salvarPerfil}
            disabled={carregando}
          >
            {carregando ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.textoBotaoSalvar}>Salvar Alterações</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </Layout>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: "#f2f3f4",
    paddingBottom: 20,
  },
  bannerSucesso: {
    backgroundColor: "#4CAF50",
    paddingVertical: 10,
    alignItems: "center",
  },
  textoBanner: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 80,
  },
  capaContainer: {
    height: 180,
    borderRadius: 10,
    overflow: "hidden",
    marginTop: 30,
    marginHorizontal: 16,
    marginBottom: 10,
  },
  capaImagem: {
    width: "100%",
    height: "100%",
  },
  semCapa: {
    width: "100%",
    height: "100%",
    backgroundColor: "#f0f0f0",
    justifyContent: "center",
    alignItems: "center",
  },
  botaoAlterarCapa: {
    position: "absolute",
    bottom: 8,
    right: 8,
    backgroundColor: "#EC68AA",
    padding: 6,
    borderRadius: 16,
  },
  avatarContainer: {
    position: "absolute",
    top: 165,
    left: 32,
    borderWidth: 4,
    borderColor: "#fff",
    borderRadius: 60,
    backgroundColor: "#f8f9fa",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  avatarImagem: {
    width: 80,
    height: 80,
    borderRadius: 50,
  },
  semFoto: {
    width: 80,
    height: 80,
    borderRadius: 50,
    backgroundColor: "#f0f0f0",
    justifyContent: "center",
    alignItems: "center",
  },
  botaoAlterarFoto: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#EC68AA",
    padding: 4,
    borderRadius: 12,
    transform: [{ translateX: 4 }, { translateY: 4 }],
  },
  formContainer: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 20,
    marginHorizontal: 16,
    marginTop: 80,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  label: {
    fontWeight: "600",
    marginBottom: 8,
    color: "#555",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    backgroundColor: "#fafafa",
    fontSize: 15,
  },
  textArea: {
    height: 100,
    textAlignVertical: "top",
  },
  botaoSalvar: {
    backgroundColor: "#EC68AA",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },
  textoBotaoSalvar: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
});

export default EditProfileScreen;
