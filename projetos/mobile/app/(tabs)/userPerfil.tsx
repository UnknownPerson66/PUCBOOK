import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  Modal,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  Platform,
} from "react-native";
import Amigos from "./amigos";
import NewPostForm from "@/components/shared/NewPostForm";
import Post from "@/components/shared/posts";
import * as ImagePicker from "expo-image-picker";
import axios from "axios";
import Layout from "@/components/shared/layout";
import { useAuth } from "../contexts/AuthContext";
import {
  CommonActions,
  RouteProp,
  useFocusEffect,
  useNavigation,
  useRoute,
} from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import { Ionicons } from "@expo/vector-icons";

const getServerUrl = () => {
  const host = Constants.manifest?.debuggerHost?.split(":")[0];
  if (host) return `http://${host}:5000`;
  return Platform.OS === "android" || Platform.OS === "ios"
    ? "http://<ipv4>:5000"
    : "http://localhost:5000";
};
const SERVER_URL = getServerUrl();

type userPerfilRouteParams = {
  id: string;
};
type userPerfilRouteProp = RouteProp<
  { userPerfil: userPerfilRouteParams },
  "userPerfil"
>;

const PerfilMobileLayout: React.FC = () => {
  const route = useRoute<userPerfilRouteProp>();
  const perfilId = route?.params?.id || null;
  const { usuarioAtual, logout } = useAuth();
  const userId = usuarioAtual?._id || "";
  const usuarioPagina = perfilId || userId;

  const navigation = useNavigation<any>();
  const [modalVisible, setModalVisible] = useState(false);
  const [posts, setPosts] = useState<any[]>([]);
  const [conteudo, setConteudo] = useState("");
  const [midia, setMidia] = useState<any>(null);
  const [previewMidia, setPreviewMidia] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [friendsCount, setFriendsCount] = useState<number>(0);
  const [userData, setUserData] = useState<any>(null);
  const [coverUrl, setCoverUrl] = useState<string>(
    "https://via.placeholder.com/600x200"
  );
  const [aguardandoAceitar, setAguardandoAceitar] = useState(false);
  const [seguindo, setSeguindo] = useState(false);
  const [amizadeId, setAmizadeId] = useState<string | null>(null);

  const fetchUserData = async () => {
    try {
      let url = `${SERVER_URL}/api/usuarios/${usuarioPagina}`;
      const response = await axios.get(url);
      const user = response.data.usuario;
      setUserData(user);

      if (user?.fotoCapa) {
        const capa = user.fotoCapa;
        const cover = capa.startsWith("http")
          ? capa
          : `${SERVER_URL}/${capa.replace(/^\/+/g, "")}`;
        setCoverUrl(cover);
      }
    } catch (err) {
      console.error("Erro ao buscar dados do usuário:", err);
    }
  };

  useEffect(() => {
    fetchPosts();
    fetchFriendsCount();
    fetchUserData();
  }, [usuarioPagina]);

  useEffect(() => {
    if (!perfilId || !userId) return;
    axios
      .get(`${SERVER_URL}/api/amigos/verificarAmizade/${userId}/${perfilId}`)
      .then((res: any) => {
        if (res.status === 200) {
          if (res.data.status) {
            setSeguindo(res.data.status);
            setAmizadeId(res.data._id);
          } else {
            setAguardandoAceitar(true);
          }
        } else {
          setSeguindo(false);
        }
      })
      .catch((err) => console.error(err));
  }, [perfilId, userId]);

  const getAvatarUrl = () => {
    if (!userData?.fotoPerfil) {
      return "https://cdn-icons-png.flaticon.com/512/709/709699.png";
    }
    return userData.fotoPerfil.startsWith("http")
      ? userData.fotoPerfil
      : `${SERVER_URL}/${userData.fotoPerfil.replace(/^\/+/g, "")}`;
  };

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${SERVER_URL}/api/posts/post`);
      const data = await res.json();
      const userPosts = data.filter(
        (post: any) => post.autor_id === usuarioPagina
      );
      const ordered = userPosts.sort(
        (a: any, b: any) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      setPosts(ordered);
    } catch (err) {
      console.error("Erro ao carregar posts:", err);
    }
    setLoading(false);
  };

  const fetchFriendsCount = async () => {
    try {
      const response = await axios.get(
        `${SERVER_URL}/api/amigos/contarAmigos/${usuarioPagina}`
      );
      if (response.data && typeof response.data.totalAmigos === "number") {
        setFriendsCount(response.data.totalAmigos);
      } else {
        console.warn("Resposta da API não tem totalAmigos");
      }
    } catch (err) {
      console.error("Erro ao carregar contagem de amigos:", err);
    }
  };

  const handlePublish = async () => {
    if (!conteudo.trim() && !midia) return;

    const form = new FormData();
    form.append("autor_id", userId);
    if (conteudo.trim()) form.append("conteudo", conteudo.trim());
    if (midia) {
      form.append("midia", {
        uri: midia.uri,
        type: midia.mimeType || midia.type || "image/jpeg",
        name: midia.fileName || "image.jpg",
      } as any);
    }

    try {
      const res = await fetch(`${SERVER_URL}/api/posts/post`, {
        method: "POST",
        body: form,
        headers: { Accept: "application/json" },
      });

      if (res.status === 201) {
        setConteudo("");
        setMidia(null);
        setPreviewMidia(null);
        await fetchPosts();
      } else {
        const error = await res.text();
        console.error("Erro ao publicar:", error);
      }
    } catch (err) {
      console.error("Erro ao criar post:", err);
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });
    if (!result.canceled && result.assets.length > 0) {
      setMidia(result.assets[0]);
      setPreviewMidia(result.assets[0].uri);
    }
  };

  const toggleSeguir = async () => {
    try {
      if (aguardandoAceitar) return;
      if (!seguindo) {
        await axios.post(`${SERVER_URL}/api/amigos/amigos`, {
          usuario1: userId,
          usuario2: perfilId,
        });
      } else {
        await axios.delete(`${SERVER_URL}/api/amigos/amigos/${amizadeId}`, {
          data: { amizadeId },
        });
      }
      setSeguindo(!seguindo);
    } catch (error) {
      console.error("Erro ao alternar seguir:", error);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();

      console.log("Estado de navegação antes do reset:", navigation.getState());

      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: "LoginScreen" }],
        })
      );
    } catch (err) {
      console.error("Erro ao fazer logout:", err);
    }
  };

  return (
    <Layout>
      <ScrollView style={styles.container}>
        {/* Logout */}
        {userId === usuarioPagina && (
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <View style={styles.logoutContainer}>
              <Ionicons name="log-out-outline" size={20} color="#EC68AA" />
              <Text style={styles.logoutText}>Sair</Text>
            </View>
          </TouchableOpacity>
        )}
        <View style={styles.capaContainer}>
          <Image source={{ uri: coverUrl }} style={styles.capaImagem} />
        </View>
        <View style={styles.avatarContainer}>
          <Image source={{ uri: getAvatarUrl() }} style={styles.avatarImagem} />
        </View>

        <View style={styles.containerNameUser}>
          <Text style={styles.nomeUsuario}>@{userData?.nome || "usuario"}</Text>
        </View>

        <View style={styles.containerButtons}>
          {userId === usuarioPagina ? (
            <TouchableOpacity
              onPress={() => navigation.navigate("EditProfileScreen")}
            >
              <Text style={styles.textoBotaoAcao}>Editar perfil</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={toggleSeguir}>
              <Text style={styles.textoBotaoAcao}>
                {aguardandoAceitar
                  ? "Aguardando aceitação"
                  : seguindo
                  ? "Deixar de seguir"
                  : "Seguir"}
              </Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity onPress={() => setModalVisible(true)}>
            <Text style={styles.quantityFriends}>{friendsCount} Amigos</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.sobreBox}>
          <Text style={styles.tituloSecao}>Sobre</Text>
          <Text style={styles.descricao}>
            {userData?.sobre || "Descrição do usuário aparece aqui."}
          </Text>
        </View>

        <View style={styles.infoDataUser}>
          <Text style={styles.quantityPosts}>{posts.length} Posts</Text>
        </View>

        <Modal
          animationType="slide"
          transparent={true}
          visible={modalVisible}
          onRequestClose={() => setModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              <Text style={styles.tituloSecao}>Amigos</Text>
              <ScrollView>
                <Amigos
                  simplificado={true}
                  onCloseModal={() => setModalVisible(false)}
                />
              </ScrollView>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                style={styles.botaoFechar}
              >
                <Text style={styles.textoBotaoAcao}>Fechar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {userId === usuarioPagina && (
          <NewPostForm
            conteudo={conteudo}
            onChangeConteudo={setConteudo}
            onPickImage={pickImage}
            onPublish={handlePublish}
            previewMidia={previewMidia}
            onRemoveImage={() => {
              setMidia(null);
              setPreviewMidia(null);
            }}
          />
        )}

        {loading ? (
          <ActivityIndicator size="large" color="#EC68AA" />
        ) : (
          <FlatList
            data={posts}
            keyExtractor={(item) => item._id}
            renderItem={({ item }) => (
              <Post
                id={item._id}
                username={item.autor}
                userImage={item.avatar
                  ? `${SERVER_URL}/${item.avatar.replace(/^\/+/g, "")}`
                  : "https://cdn-icons-png.flaticon.com/512/709/709699.png"}
                postText={item.conteudo}
                postImage={item.midia
                  ? `${SERVER_URL}/${item.midia.replace(/^\/+/g, "")}`
                  : undefined}
                onPostUpdated={fetchPosts}
                createdAt={item.createdAt}
                autorId={item.autor_id}
                isAdmin={false} isCommunityAuthor={false} userId={""}              />
            )}
          />
        )}
      </ScrollView>
    </Layout>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f2f3f4",
    padding: 16,
  },
  capaContainer: {
    height: 180,
    borderRadius: 10,
    overflow: "hidden",
    marginBottom: 10,
    marginTop: 30,
  },
  capaImagem: {
    width: "100%",
    height: "100%",
  },
  avatarContainer: {
    position: "absolute",
    top: 165,
    left: 20,
    borderWidth: 4,
    borderColor: "#fff",
    borderRadius: 60,
    backgroundColor: "#f8f9fa",
  },
  avatarImagem: {
    width: 80,
    height: 80,
    borderRadius: 50,
  },
  containerNameUser: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginLeft: 110,
  },
  infoDataUser: {
    borderTopWidth: 2,
    borderColor: "#fdfdfd",
    width: "100%",
    marginTop: 14,
    paddingTop: 10,
    display: "flex",
    justifyContent: "center",
    alignContent: "center",
    alignItems: "center",
  },
  containerButtons: {
    width: "100%",
    marginTop: 14,
    paddingTop: 10,
    display: "flex",
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
    alignContent: "center",
    alignItems: "center",
  },

  nomeUsuario: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  quantityFriends: {
    width: 170,
    textAlign: "center",
    borderWidth: 4,
    borderColor: "#fff",
    borderRadius: 10,
    backgroundColor: "#f8f9fa",
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
  },
  quantityPosts: {
    width: "100%",
    textAlign: "center",
    borderWidth: 4,
    borderColor: "#fff",
    borderRadius: 10,
    backgroundColor: "#f8f9fa",
    fontSize: 16,
    fontWeight: "500",
    color: "#333",
  },
  follow: {
    width: 170,
    textAlign: "center",
    borderWidth: 4,
    borderColor: "#fff",
    borderRadius: 10,
    backgroundColor: "#ec68aa",
    fontSize: 16,
    fontWeight: "500",
    color: "#fff",
    padding: 2,
  },
  sobreBox: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 16,
    marginTop: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  tituloSecao: {
    fontSize: 15,
    textAlign: "center",
    fontWeight: "600",
    color: "#ec68aa",
    marginBottom: 4,
  },
  descricao: {
    fontSize: 13,
    color: "#555",
    marginBottom: 12,
  },
  textoBotaoAcao: {
    width: 170,
    textAlign: "center",
    borderWidth: 4,
    borderColor: "#fff",
    borderRadius: 10,
    backgroundColor: "#ec68aa",
    fontSize: 16,
    fontWeight: "500",
    color: "#fff",
    padding: 2,
  },
  formPost: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 16,
    marginTop: 24,
    marginBottom: 16,
  },
  inputTexto: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    padding: 8,
    marginBottom: 12,
  },
  botoesPost: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  botaoImagem: {
    fontSize: 13,
    color: "#666",
  },
  botaoPublicar: {
    backgroundColor: "#ec68aa",
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  botaoPublicarTexto: {
    color: "#fff",
    fontSize: 13,
  },
  post: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 10,
    marginBottom: 12,
    elevation: 1,
  },
  postAutor: {
    fontWeight: "bold",
    marginBottom: 4,
  },
  postTexto: {
    color: "#333",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    width: "85%",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
    maxHeight: "70%",
  },
  amigoRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  amigoAvatarRow: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  amigoNomeRow: {
    fontSize: 14,
    color: "#333",
  },
  botaoFechar: {
    marginTop: 16,
    alignSelf: "center",
    borderRadius: 8,
  },
  logoutButton: {
    top: Constants.statusBarHeight,
    right: 16,
    backgroundColor: "transparent",
  },
  logoutContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
  },
  logoutText: {
    color: "#EC68AA",
    marginLeft: 4,
    fontWeight: "bold",
    fontSize: 16,
  },
});

export default PerfilMobileLayout;
function setIsDonoDoPerfil(arg0: boolean) {
  throw new Error("Function not implemented.");
}

function setPerfilUsuario(usuarioLogado: any) {
  throw new Error("Function not implemented.");
}
