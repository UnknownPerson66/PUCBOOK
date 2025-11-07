import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  ActivityIndicator,
  Alert,
  StyleSheet,
  Platform,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Layout from "@/components/shared/layout";
import Constants from "expo-constants";

const getServerUrl = () => {
  const host = Constants.manifest?.debuggerHost?.split(":")[0];
  if (host) {
    return `http://${host}:5000`;
  }
  if (Platform.OS === "android" || Platform.OS === "ios") {
    return "http://<ipv4>:5000";
  }
  return "http://localhost:5000";
};
const SERVER_URL = getServerUrl();

export default function CriarComunidade() {
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [categoria, setCategoria] = useState("");
  const [regras, setRegras] = useState("");
  const [fotoPerfil, setFotoPerfil] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [carregando, setCarregando] = useState(false);

  const navigation = useNavigation<any>();
  const [usuarioId, setUsuarioId] = useState<string | null>(null);
  const [tentouBuscarUserId, setTentouBuscarUserId] = useState(false);

  // 1) Carrega userId ao montar
  useEffect(() => {
    const loadUserId = async () => {
      try {
        const stored = await AsyncStorage.getItem("userId");
        if (!stored) {
          Alert.alert("Erro", "Usuário não autenticado.");
          navigation.navigate("Login");
          return;
        }
        setUsuarioId(stored);
      } catch (err) {
        console.error("Erro ao ler AsyncStorage:", err);
        Alert.alert("Erro", "Não foi possível carregar dados do usuário.");
      } finally {
        setTentouBuscarUserId(true);
      }
    };
    loadUserId();
  }, []);

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      quality: 1,
    });
    if (!result.canceled && result.assets && result.assets.length > 0) {
      setFotoPerfil(result.assets[0]);
    }
  };

  const resetarCampos = () => {
    setNome("");
    setDescricao("");
    setCategoria("");
    setRegras("");
    setFotoPerfil(null);
  };

  const handleSubmit = async () => {
    if (!usuarioId) {
      Alert.alert("Erro", "Usuário não autenticado.");
      return;
    }
    if (!nome.trim()) {
      Alert.alert("Erro", "O nome da comunidade não pode ficar em branco.");
      return;
    }

    setCarregando(true);

    try {
      const agora = new Date().toISOString();
      const form = new FormData();

      // Campos de texto
      form.append("autor_id", usuarioId);
      form.append("nome", nome.trim());
      form.append("descricao", descricao.trim());
      form.append("categoria", categoria.trim());
      form.append("regras", regras.trim());
      form.append("membros", usuarioId);
      form.append("createdAt", agora);
      form.append("updatedAt", agora);

      if (fotoPerfil) {
        let uri = fotoPerfil.uri;
        if (!uri.startsWith("file://")) {
          uri = "file://" + uri;
        }
        const uriParts = uri.split(".");
        const fileType = uriParts[uriParts.length - 1].toLowerCase();

        form.append(
          "foto", 
          {
            uri,
            name: `fotoPerfil.${fileType}`,
            type: `image/${fileType === "png" ? "png" : "jpeg"}`,
          } as any
        );
      }

      // Faz o POST
      const response = await fetch(`${SERVER_URL}/api/comunidades`, {
        method: "POST",
        body: form,
        headers: {
          Accept: "application/json",
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Erro ao criar comunidade:", errorText);
        Alert.alert("Erro ao criar comunidade", errorText);
        setCarregando(false);
        return;
      }

      const data: any = await response.json();
      const novoId = data._id; 

      resetarCampos();

      navigation.navigate("comunidade", { communityId: novoId });
    } catch (err: any) {
      console.error("Erro ao criar comunidade (fetch):", err);
      const mensagemErro = err.message || "Erro ao criar comunidade";
      Alert.alert("Erro", mensagemErro);
    } finally {
      setCarregando(false);
    }
  };

  if (!tentouBuscarUserId) {
    return (
      <Layout>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#EC68AA" />
          <Text>Carregando usuário...</Text>
        </View>
      </Layout>
    );
  }

  return (
    <Layout>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.titulo}>Criar Nova Comunidade</Text>

        <TouchableOpacity onPress={pickImage} style={styles.imagemContainer}>
          {fotoPerfil ? (
            <Image source={{ uri: fotoPerfil.uri }} style={styles.imagemSelecionada} />
          ) : (
            <View style={styles.imagemVazia}>
              <Text>Selecionar Foto</Text>
            </View>
          )}
        </TouchableOpacity>

        <Text>Nome da comunidade</Text>
        <TextInput
          value={nome}
          onChangeText={setNome}
          style={styles.input}
          placeholder="Digite o nome"
        />

        <Text>Descrição</Text>
        <TextInput
          value={descricao}
          onChangeText={setDescricao}
          multiline
          numberOfLines={4}
          style={[styles.input, styles.inputMultiline]}
          placeholder="Descreva a comunidade"
        />

        <Text>Categoria</Text>
        <TextInput
          value={categoria}
          onChangeText={setCategoria}
          style={styles.input}
          placeholder="Ex: tecnologia"
        />

        <Text>Regras da comunidade</Text>
        <TextInput
          value={regras}
          onChangeText={setRegras}
          multiline
          numberOfLines={4}
          style={[styles.input, styles.inputMultiline]}
          placeholder={"Exemplo:\n- Respeite todos os membros\n- Proibido spam"}
        />

        <TouchableOpacity
          onPress={handleSubmit}
          disabled={carregando}
          style={[styles.botao, carregando && styles.botaoDesabilitado]}
        >
          {carregando ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.botaoTexto}>CRIAR COMUNIDADE</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </Layout>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 80,
  },
  titulo: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
  },
  imagemContainer: {
    marginBottom: 20,
    alignItems: "center",
  },
  imagemSelecionada: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  imagemVazia: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#ddd",
    justifyContent: "center",
    alignItems: "center",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    borderRadius: 5,
    marginBottom: 10,
  },
  inputMultiline: {
    textAlignVertical: "top",
    height: 100,
  },
  botao: {
    backgroundColor: "#ec4899",
    padding: 15,
    borderRadius: 5,
    alignItems: "center",
  },
  botaoDesabilitado: {
    opacity: 0.7,
  },
  botaoTexto: {
    color: "#fff",
    fontWeight: "bold",
  },
});

