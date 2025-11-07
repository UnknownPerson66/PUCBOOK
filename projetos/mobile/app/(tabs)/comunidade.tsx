import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  TextInput,
  FlatList,
  Alert,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  Pressable,
  Platform,
} from "react-native";
import axios from "axios";
import { RouteProp, useRoute } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAuth } from "../contexts/AuthContext";
import Layout from "@/components/shared/layout";
import Constants from "expo-constants";
import Icon from "react-native-vector-icons/MaterialIcons";

import Post from "../../components/shared/posts";

import { RootStackParamList } from "@/navigation/types";

const getServerUrl = () => {
  const host = Constants.manifest?.debuggerHost?.split(":")[0];
  if (host) return `http://${host}:5000`;
  return Platform.OS === "android" || Platform.OS === "ios"
    ? "http://<ipv4>:5000"
    : "http://localhost:5000";
};
const SERVER_URL = getServerUrl();

type ComunidadeRouteProp = RouteProp<RootStackParamList, "comunidade">;

interface ComunidadeData {
  _id: string;
  nome: string;
  descricao: string;
  regras: string;
  fotoPerfilComunidade: string;
  membros: string[];
  autor_id?: string;
}

interface UsuarioData {
  _id: string;
  nome: string;
  fotoPerfil?: string;
}

interface PostData {
  _id: string;
  autor: string;
  avatar?: string | null;
  conteudo: string;
  midia?: string;
  autor_id: string;
  createdAt: string;
  comunidade_id: string;
}

const ComunidadeScreen = () => {
  const route = useRoute<ComunidadeRouteProp>();
  const { communityId } = route.params;
  const { usuarioAtual } = useAuth();

  const [comunidade, setComunidade] = useState<ComunidadeData | null>(null);
  const [autor, setAutor] = useState<UsuarioData | null>(null);
  const [membrosData, setMembrosData] = useState<UsuarioData[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [posts, setPosts] = useState<PostData[]>([]);
  const [textoPost, setTextoPost] = useState("");
  const [postMidia, setPostMidia] = useState<any>(null);
  const [previewMidia, setPreviewMidia] = useState<string | null>(null);
  const [postando, setPostando] = useState(false);
  const [isMember, setIsMember] = useState(false);
  const [verificandoMembro, setVerificandoMembro] = useState(true);
  const [novaFotoComunidade, setNovaFotoComunidade] = useState<any>(null);
  const [previewFoto, setPreviewFoto] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  // Função auxiliar para buscar dados de usuário pelo ID
  const fetchUsuario = async (uid: string): Promise<UsuarioData> => {
    try {
      const res = await axios.get(`${SERVER_URL}/api/usuarios/${uid}`);
      return res.data.usuario || res.data;
    } catch (err: any) {
      if (err.response?.status === 404) {
        const res = await axios.get(`${SERVER_URL}/api/users/${uid}`);
        return res.data.usuario || res.data;
      }
      throw err;
    }
  };

  // Verifica se o usuário atual já é membro
  const verificarMembro = async () => {
    const userId = await AsyncStorage.getItem("userId");
    if (!userId || !communityId) {
      setIsMember(false);
      setVerificandoMembro(false);
      return;
    }
    try {
      const res = await axios.get(
        `${SERVER_URL}/api/comunidades/${communityId}/membros/verificar/${userId}`
      );
      setIsMember(res.data.isMember);
    } catch {
      setIsMember(false);
    } finally {
      setVerificandoMembro(false);
    }
  };

  // Busca dados básicos da comunidade (nome, autor, membros etc.)
  const fetchComunidade = async () => {
    if (!communityId) return;
    setCarregando(true);
    try {
      const res = await axios.get<{ comunidade: ComunidadeData }>(
        `${SERVER_URL}/api/comunidades/${communityId}`
      );
      const comm = res.data.comunidade || res.data;
      setComunidade(comm);

      // Busca informações do autor da comunidade
      if (comm.autor_id) {
        const user = await fetchUsuario(comm.autor_id);
        setAutor(user);
      }

      // Busca dados de cada membro
      if (comm.membros.length) {
        const users = await Promise.all(
          comm.membros.map(async (uid) => {
            try {
              const u = await fetchUsuario(uid);
              return u;
            } catch {
              return { _id: uid, nome: "Desconhecido", fotoPerfil: undefined };
            }
          })
        );
        const membrosSemAutor = users.filter((u) => u._id !== comm.autor_id);
        setMembrosData(membrosSemAutor);
      } else {
        setMembrosData([]);
      }
    } catch (err) {
      console.error("Erro ao buscar comunidade:", err);
    } finally {
      setCarregando(false);
    }
  };

  // Busca todos os posts desta comunidade (apenas se for membro)
  const fetchPosts = async () => {
    if (!communityId) return;
    try {
      const userId = await AsyncStorage.getItem("userId");
      const res = await axios.get<PostData[]>(
        `${SERVER_URL}/api/posts/post?comunidade_id=${communityId}`,
        {
          headers: { "user-id": userId || "" },
        }
      );
      const orderedPosts = res.data.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      setPosts(orderedPosts);
    } catch (err) {
      console.error("Erro ao buscar posts:", err);
    }
  };

  useEffect(() => {
    if (communityId) {
      verificarMembro();
      fetchComunidade();
    }
  }, [communityId]);

  // Se for membro, carrega os posts
  useEffect(() => {
    if (communityId && isMember) {
      fetchPosts();
    }
  }, [communityId, isMember]);

  // Controlar entrada de usuarios na comunidade
  const handleEntrarComunidade = async () => {
    const userId = await AsyncStorage.getItem("userId");
    if (!userId || !communityId) {
      Alert.alert("Faça login para entrar na comunidade");
      return;
    }
    try {
      await axios.post(
        `${SERVER_URL}/api/comunidades/${communityId}/membros/entrar`,
        { usuario_id: userId }
      );
      setIsMember(true);
      await fetchComunidade();
      fetchPosts();
    } catch {
      Alert.alert("Erro ao entrar na comunidade");
    }
  };

  // Lida com criação de post (conteúdo e opcionalmente mídia)
  const handlePostar = async () => {
    const userId = await AsyncStorage.getItem("userId");
    if ((!textoPost.trim() && !postMidia) || !userId || !communityId) {
      Alert.alert("Você deve escrever algo ou adicionar uma imagem.");
      return;
    }
    setPostando(true);
    const formData = new FormData();
    formData.append("autor_id", userId);
    formData.append("comunidade_id", communityId);
    if (textoPost.trim()) {
      formData.append("conteudo", textoPost.trim());
    }
    if (postMidia) {
      formData.append("midia", {
        uri: postMidia.uri,
        type: postMidia.type || "image/jpeg",
        name: postMidia.name || "image.jpg",
      } as any);
    }

    try {
      await axios.post(`${SERVER_URL}/api/posts/post`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setTextoPost("");
      setPostMidia(null);
      setPreviewMidia(null);
      fetchPosts();
    } catch {
      Alert.alert("Erro ao postar.");
    } finally {
      setPostando(false);
    }
  };

  // Escolhe mídia para o post
  const handleEscolherImagem = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permissão negada",
        "Precisamos da permissão para acessar a galeria!"
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled && result.assets.length > 0) {
      const asset = result.assets[0];
      setPostMidia({
        uri: asset.uri,
        type: asset.type === "image" ? "image/jpeg" : asset.type,
        name: asset.fileName || "image.jpg",
      });
      setPreviewMidia(asset.uri);
    }
  };

  // Escolhe nova foto para a comunidade (avatar)
  const handleEscolherFotoComunidade = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permissão negada",
        "Precisamos da permissão para acessar a galeria!"
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled && result.assets.length > 0) {
      const asset = result.assets[0];
      setNovaFotoComunidade({
        uri: asset.uri,
        type: "image/jpeg",
        name: asset.fileName || "foto-comunidade.jpg",
      });
      setPreviewFoto(asset.uri);
    }
  };

  // Faz upload da nova foto de perfil da comunidade
  const handleUploadFotoComunidade = async () => {
    if (!novaFotoComunidade || !communityId || !usuarioAtual) return;

    const formData = new FormData();
    formData.append("foto", {
      uri: novaFotoComunidade.uri,
      type: novaFotoComunidade.type || "image/jpeg",
      name: novaFotoComunidade.name || "foto-comunidade.jpg",
    } as any);

    try {
      const response = await axios.put(
        `${SERVER_URL}/api/comunidades/${communityId}/foto-perfil`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (comunidade) {
        setComunidade({
          ...comunidade,
          fotoPerfilComunidade: response.data.fotoPerfilComunidade,
        });
      }
      setPreviewFoto(null);
      setNovaFotoComunidade(null);
      Alert.alert("Sucesso", "Foto da comunidade atualizada!");
    } catch {
      Alert.alert("Erro", "Erro ao atualizar foto");
    }
  };

  // Enquanto carregam dados básicos
  if (carregando || verificandoMembro) {
    return (
      <Layout>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#EC68AB" />
        </View>
      </Layout>
    );
  }

  // Se não encontrou a comunidade
  if (!comunidade) {
    return (
      <Layout>
        <Text style={styles.notFoundText}>Comunidade não encontrada</Text>
      </Layout>
    );
  }

  return (
    <Layout>
      <ScrollView style={styles.container}>
        {/* Header da Comunidade */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={handleEscolherFotoComunidade}
            disabled={!usuarioAtual || usuarioAtual._id !== comunidade.autor_id}
            style={styles.comunidadeFotoContainer}
          >
            <Image
              source={{
                uri:
                  previewFoto ||
                  `${SERVER_URL}${comunidade.fotoPerfilComunidade}`,
              }}
              style={styles.comunidadeFoto}
            />
            {usuarioAtual?._id === comunidade.autor_id && !previewFoto && (
              <View style={styles.changePhotoOverlay}>
                <Icon name="camera-alt" size={24} color="white" />
              </View>
            )}
          </TouchableOpacity>

          {previewFoto && (
            <View style={styles.photoActions}>
              <TouchableOpacity
                style={[styles.photoButton, styles.saveButton]}
                onPress={handleUploadFotoComunidade}
              >
                <Text style={styles.buttonText}>Salvar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.photoButton, styles.cancelButton]}
                onPress={() => {
                  setPreviewFoto(null);
                  setNovaFotoComunidade(null);
                }}
              >
                <Text style={styles.buttonText}>Cancelar</Text>
              </TouchableOpacity>
            </View>
          )}

          <Text style={styles.comunidadeNome}>{comunidade.nome}</Text>
        </View>

        {/* Informações Gerais da Comunidade */}
        <View style={styles.infoContainer}>
          {comunidade.descricao && (
            <View style={styles.infoSection}>
              <Text style={styles.sectionTitle}>Sobre</Text>
              <Text style={styles.sectionContent}>{comunidade.descricao}</Text>
            </View>
          )}

          {comunidade.regras && (
            <View style={styles.infoSection}>
              <Text style={styles.sectionTitle}>Regras da Comunidade</Text>
              <Text style={styles.sectionContent}>{comunidade.regras}</Text>
            </View>
          )}

          {autor && (
            <View style={styles.infoSection}>
              <Text style={styles.sectionTitle}>Autor da Comunidade</Text>
              <View style={styles.autorContainer}>
                <Image
                  source={{
                    uri: autor.fotoPerfil
                      ? `${SERVER_URL}${autor.fotoPerfil}`
                      : `${SERVER_URL}/avatar-default.png`,
                  }}
                  style={styles.autorAvatar}
                />
                <Text style={styles.autorNome}>{autor.nome}</Text>
              </View>
            </View>
          )}

          <View style={styles.infoSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Membros</Text>
              <Text style={styles.memberCount}>
                {comunidade.membros.length}{" "}
                {comunidade.membros.length === 1 ? "membro" : "membros"}
              </Text>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.membrosContainer}
            >
              {membrosData.map((membro) => (
                <View key={membro._id} style={styles.membroContainer}>
                  <Image
                    source={{
                      uri: membro.fotoPerfil
                        ? `${SERVER_URL}${membro.fotoPerfil}`
                        : `${SERVER_URL}/avatar-default.png`,
                    }}
                    style={styles.membroAvatar}
                  />
                  <Text style={styles.membroNome} numberOfLines={1}>
                    {membro.nome}
                  </Text>
                </View>
              ))}
            </ScrollView>
          </View>
        </View>

        {/* Se já for membro, exibe caixa de postagem e lista de posts */}
        {isMember ? (
          <>
            {/* Área de Postagem */}
            <View style={styles.postBox}>
              <TextInput
                placeholder="No que você está pensando?"
                value={textoPost}
                onChangeText={setTextoPost}
                multiline
                style={styles.input}
                editable={!postando}
              />

              {previewMidia && (
                <Image source={{ uri: previewMidia }} style={styles.preview} />
              )}

              <View style={styles.postActions}>
                <TouchableOpacity
                  style={styles.addMediaButton}
                  onPress={handleEscolherImagem}
                >
                  <Icon name="image" size={24} color="#EC68AB" />
                  <Text style={styles.addMediaText}>Adicionar imagem</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.postButton}
                  onPress={handlePostar}
                  disabled={postando}
                >
                  {postando ? (
                    <ActivityIndicator color="white" />
                  ) : (
                    <Text style={styles.postButtonText}>Publicar</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>

            {/* Lista de Posts */}
            <View style={styles.postsContainer}>
              <Text style={styles.postsTitle}>Posts da Comunidade</Text>

              {posts.length === 0 ? (
                <View style={styles.noPostsContainer}>
                  <Icon name="article" size={48} color="#ddd" />
                  <Text style={styles.noPostsText}>
                    Nenhum post ainda. Seja o primeiro!
                  </Text>
                </View>
              ) : (
                <FlatList
                  data={posts}
                  keyExtractor={(item) => item._id}
                  renderItem={({ item }) => {
                    console.log("🔍 Post renderizado:", {
                      postId: item._id,
                      autorId: item.autor_id,
                      usuarioAtual: usuarioAtual?._id,
                      autorComunidade: comunidade?.autor_id?.toString(),
                      isCommunityAuthor:
                        usuarioAtual?._id === comunidade?.autor_id?.toString(),
                    });
                    return (
                      <Post
                        id={item._id}
                        username={item.autor}
                        userImage={
                          item.avatar
                            ? item.avatar.startsWith("http")
                              ? item.avatar
                              : `${SERVER_URL}${item.avatar}`
                            : `${SERVER_URL}/avatar-default.png`
                        }
                        postText={item.conteudo}
                        postImage={
                          item.midia
                            ? item.midia.startsWith("http")
                              ? item.midia
                              : `${SERVER_URL}${item.midia}`
                            : undefined
                        }
                        onPostUpdated={fetchPosts}
                        createdAt={item.createdAt}
                        autorId={item.autor_id}
                        isAdmin={usuarioAtual?.isAdmin || false}
                        isCommunityAuthor={
                          usuarioAtual?._id === comunidade?.autor_id?.toString()
                        }
                        userId={""}
                      />
                    );
                  }}
                  scrollEnabled={false}
                />
              )}
            </View>
          </>
        ) : (
          // Se não for membro, exibe botão para entrar
          <View style={styles.joinContainer}>
            <Text style={styles.joinText}>
              Junte-se à comunidade para ver os posts!
            </Text>
            <TouchableOpacity
              style={styles.joinButton}
              onPress={handleEntrarComunidade}
            >
              <Text style={styles.joinButtonText}>Entrar na Comunidade</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Modal para visualizar imagem em tela cheia */}
      <Modal
        visible={modalVisible}
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setModalVisible(false)}
        >
          <Image
            source={{ uri: previewMidia || "" }}
            style={styles.modalImage}
          />
        </Pressable>
      </Modal>
    </Layout>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  notFoundText: {
    textAlign: "center",
    marginTop: 20,
    fontSize: 16,
    color: "#666",
  },
  header: {
    alignItems: "center",
    padding: 20,
    backgroundColor: "white",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  comunidadeFotoContainer: {
    position: "relative",
    marginBottom: 15,
  },
  comunidadeFoto: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    borderColor: "#EC68AB",
  },
  changePhotoOverlay: {
    position: "absolute",
    bottom: 5,
    right: 5,
    backgroundColor: "rgba(236, 104, 171, 0.8)",
    borderRadius: 15,
    width: 30,
    height: 30,
    justifyContent: "center",
    alignItems: "center",
  },
  comunidadeNome: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#EC68AB",
    textAlign: "center",
  },
  photoActions: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 10,
    gap: 15,
  },
  photoButton: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 20,
    alignItems: "center",
  },
  saveButton: {
    backgroundColor: "#EC68AB",
  },
  cancelButton: {
    backgroundColor: "#6c757d",
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
  },
  infoContainer: {
    padding: 20,
    backgroundColor: "white",
    marginVertical: 10,
    borderRadius: 10,
    marginHorizontal: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  infoSection: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#EC68AB",
  },
  sectionContent: {
    fontSize: 16,
    color: "#555",
    lineHeight: 24,
  },
  autorContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
  },
  autorAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 10,
  },
  autorNome: {
    fontSize: 16,
    fontWeight: "500",
  },
  memberCount: {
    fontSize: 14,
    color: "#777",
  },
  membrosContainer: {
    marginTop: 10,
  },
  membroContainer: {
    alignItems: "center",
    marginRight: 15,
    width: 70,
  },
  membroAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  membroNome: {
    fontSize: 12,
    marginTop: 5,
    textAlign: "center",
    color: "#555",
  },
  postBox: {
    backgroundColor: "white",
    borderRadius: 10,
    padding: 15,
    margin: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 15,
    minHeight: 100,
    marginBottom: 10,
    fontSize: 16,
  },
  preview: {
    width: "100%",
    height: 200,
    borderRadius: 8,
    marginBottom: 10,
  },
  postActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  addMediaButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
  },
  addMediaText: {
    marginLeft: 5,
    color: "#EC68AB",
  },
  postButton: {
    backgroundColor: "#EC68AB",
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 20,
  },
  postButtonText: {
    color: "white",
    fontWeight: "bold",
  },
  joinContainer: {
    backgroundColor: "white",
    borderRadius: 10,
    padding: 20,
    alignItems: "center",
    margin: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  joinText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#EC68AB",
    marginBottom: 15,
    textAlign: "center",
  },
  joinButton: {
    backgroundColor: "#EC68AB",
    paddingVertical: 10,
    paddingHorizontal: 25,
    borderRadius: 25,
  },
  joinButtonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
  postsContainer: {
    margin: 10,
    marginTop: 5,
  },
  postsTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#555",
    marginBottom: 10,
    paddingLeft: 5,
  },
  noPostsContainer: {
    backgroundColor: "white",
    borderRadius: 10,
    padding: 30,
    alignItems: "center",
    justifyContent: "center",
  },
  noPostsText: {
    marginTop: 10,
    fontSize: 16,
    color: "#888",
    textAlign: "center",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.9)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalImage: {
    width: "95%",
    height: "80%",
    resizeMode: "contain",
  },
});

export default ComunidadeScreen;
