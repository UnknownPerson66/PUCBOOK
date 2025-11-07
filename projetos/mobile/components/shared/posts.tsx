import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
  Platform
} from "react-native";
import Constants from 'expo-constants';
import { useNavigation, NavigationProp } from "@react-navigation/native";
import Ionicons from "@expo/vector-icons/Ionicons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";

const getServerUrl = () => {
    const host = Constants.manifest?.debuggerHost?.split(':')[0];
    if (host) return `http://${host}:5000`;
    return Platform.OS === 'android' || Platform.OS === 'ios'
        ? 'http://<ipv4>:5000'
        : 'http://localhost:5000';
};

const BASE_URL = getServerUrl();
const DEFAULT_AVATAR = "https://cdn-icons-png.flaticon.com/512/709/709699.png";

// Tipo que representa exatamente o que o backend retorna para cada comentário
interface BackendComentario {
  _id: string;
  autor: string;
  texto: string;
  fotoPerfil: string;
  usuario_id: string;
  createdAt: string;
}

// Tipo usado no componente após mapear _id para id
interface Comentario {
  id: string;
  autor: string;
  texto: string;
  fotoPerfil: string;
  usuario_id: string;
  createdAt: string;
}

interface PostProps {
  id: string;
  username: string;
  userImage: string;
  postText: string;
  postImage?: string;
  onPostUpdated?: () => void;
  createdAt: string;
  autorId: string;
  userId: string;
  isAdmin: boolean;
  isCommunityAuthor: boolean;
}

type RootStackParamList = {
  Login: undefined;
};

const timeAgo = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diff = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diff < 60) return "agora";
  if (diff < 3600) return `${Math.floor(diff / 60)} min atrás`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} h atrás`;
  return date.toLocaleDateString();
};

const Post: React.FC<PostProps> = ({
  id,
  username,
  userImage,
  postText,
  postImage,
  onPostUpdated,
  createdAt,
  autorId,
  isAdmin,
  isCommunityAuthor
}) => {
  const [comentario, setComentario] = useState("");
  const [comentarios, setComentarios] = useState<Comentario[]>([]);
  const [curtidas, setCurtidas] = useState(0);
  const [curtido, setCurtido] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  

  const navigation = useNavigation<NavigationProp<RootStackParamList>>();

   useEffect(() => {
    const loadUserId = async () => {
      const stored = await AsyncStorage.getItem("userId");
      if (!stored) {
        navigation.navigate("Login");
        return;
      }
      setUserId(stored);
    };
    loadUserId();
  }, []);

  useEffect(() => {
    if (!userId) return; 
    fetchComments();
    fetchLikes();
  }, [userId]);


  const fetchComments = async () => {
    try {
      // Agora tipamos a resposta como BackendComentario[]
      const res = await axios.get<BackendComentario[]>(
        `${BASE_URL}/api/comentarios?post_id=${id}`
      );
      // Mapeamos cada BackendComentario para Comentario
      const mapped: Comentario[] = res.data
        .map((com) => ({
          id: com._id,
          autor: com.autor,
          texto: com.texto,
          fotoPerfil: com.fotoPerfil?.startsWith("http")
            ? com.fotoPerfil
            : `${BASE_URL.replace("/api", "")}/${com.fotoPerfil?.replace(
                /^\/+/,
                ""
              )}` || DEFAULT_AVATAR,
          usuario_id: com.usuario_id,
          createdAt: com.createdAt,
        }))
        .sort((a: Comentario, b: Comentario) => {
          // Agora 'a' e 'b' têm tipo Comentario, sem erro de 'any'
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        });

      setComentarios(mapped);
    } catch (err) {
      console.error("Erro ao carregar comentários:", err);
    }
  };
const fetchLikes = async () => {
  if (!userId) return;
  try {
    const { data: count } = await axios.get<{ totalCurtidas: number }>(
      `${BASE_URL}/api/curtidas/${id}`
    );
    
    const { data: isLiked } = await axios.get<{ curtido: boolean }>(
      `${BASE_URL}/api/curtidas/check?usuario_id=${userId}&post_id=${id}`
    );

    setCurtidas(count.totalCurtidas || 0);
    setCurtido(isLiked.curtido);
  } catch (err) {
    console.error("Erro ao carregar curtidas:", err);
  }
};

  const handleLike = async () => {
    try {
      if (curtido) {
        await axios.delete(`${BASE_URL}/api/curtidas`, {
          data: { usuario_id: userId, post_id: id },
        });
      } else {
        await axios.post(`${BASE_URL}/api/curtidas`, {
          usuario_id: userId,
          post_id: id,
        });
      }
      fetchLikes();
    } catch (err) {
      console.error("Erro ao curtir/descurtir:", err);
    }
  };

  const handleCommentSubmit = async () => {
    if (!comentario.trim()) return;
    try {
      const { data } = await axios.post<BackendComentario>(
        `${BASE_URL}/api/posts/post/${id}/comentar`,
        {
          texto: comentario.trim(),
          usuario_id: userId,
          post_id: id,
        }
      );

      const novoComentario: Comentario = {
        id: data._id,
        autor: data.autor,
        texto: data.texto,
        fotoPerfil: data.fotoPerfil?.startsWith("http")
          ? data.fotoPerfil
          : `${BASE_URL.replace("/api", "")}/${data.fotoPerfil
              ?.replace(/^\/+/, "")}` || DEFAULT_AVATAR,
        usuario_id: data.usuario_id,
        createdAt: data.createdAt,
      };

      setComentarios((prev) => [novoComentario, ...prev]);
      setComentario("");
    } catch (err) {
      console.error("Erro ao comentar:", err);
      Alert.alert("Erro", "Não foi possível enviar o comentário.");
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!userId) return;

    try {
      const { status } = await axios.delete(
        `${BASE_URL}/api/posts/post/${id}/comentario/${commentId}`,
        { data: { usuario_id: userId } }
      );

      if (status === 200) {
        setComentarios((prev) => prev.filter((com) => com.id !== commentId));
      } else {
        Alert.alert("Erro", "Não foi possível deletar o comentário.");
      }
    } catch (error) {
      console.error("Erro ao apagar comentário:", error);
      Alert.alert("Erro", "Não foi possível deletar o comentário.");
    }
  };

  const displayedComments = showAll ? comentarios : comentarios.slice(0, 3);

  return (
    <View style={styles.card}>
      {/* Cabeçalho (Avatar, Usuário, Data, Lixeira se autor) */}
      <View style={styles.header}>
        <Image source={{ uri: userImage }} style={styles.avatar} />
        <View style={{ flex: 1 }}>
          <Text style={styles.username}>@{username}</Text>
          <Text style={styles.date}>{timeAgo(createdAt)}</Text>
        </View>

{(userId === autorId || isAdmin || isCommunityAuthor) && (
  <TouchableOpacity
    onPress={async () => {
      try {
        await axios.delete(`${BASE_URL}/api/posts/post/${id}`, {
          data: { usuario_id: userId },
        });
        onPostUpdated?.();
      } catch (err) {
        console.error("Erro ao apagar post:", err);
        Alert.alert("Erro", "Não foi possível apagar o post.");
      }
    }}
  >
    <Ionicons name="trash-outline" size={20} color="#EC68AA" />
  </TouchableOpacity>
)}
      </View>

      {/* Texto do Post */}
      <Text style={styles.text}>{postText}</Text>
      {postImage && (
        <Image source={{ uri: postImage }} style={styles.postImage} />
      )}

      {/* Ações: Curtir e Comentar */}
      <View style={styles.actions}>
        <TouchableOpacity onPress={handleLike} style={styles.actionBtn}>
          <Ionicons
            name={curtido ? "heart" : "heart-outline"}
            size={20}
            color={curtido ? "#EC68AA" : "#888"}
          />
          <Text style={[styles.actionText, curtido && { color: "#EC68AA" }]}>
            {curtido ? "Descurtir" : "Curtir"} ({curtidas})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setShowComments((s) => !s)}
          style={styles.actionBtn}
        >
          <Ionicons name="chatbubble-outline" size={20} color="#888" />
          <Text style={styles.actionText}>
            Comentar ({comentarios.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Seção de Comentários */}
      {showComments && (
        <View style={styles.commentsSection}>
          {/* Input de Novo Comentário */}
          <View style={styles.commentInputRow}>
            <TextInput
              style={styles.commentInput}
              placeholder="Escreva um comentário..."
              value={comentario}
              onChangeText={setComentario}
              onSubmitEditing={handleCommentSubmit}
            />
            <TouchableOpacity onPress={handleCommentSubmit}>
              <Ionicons name="send" size={22} color="#EC68AA" />
            </TouchableOpacity>
          </View>

          {/* Lista de Comentários */}
          {comentarios.length > 0 && (
            <FlatList
              data={displayedComments}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => {
                const relative = timeAgo(item.createdAt);
                const canDelete = item.usuario_id === userId || isAdmin || isCommunityAuthor;

                return (
                  <View style={styles.commentRow}>
                    <View style={{ flex: 1, flexDirection: "row" }}>
                      <Image
                        source={{ uri: item.fotoPerfil }}
                        style={styles.commentAvatar}
                      />
                      <View style={{ flex: 1 }}>
                        <Text style={styles.commentText}>
                          <Text style={{ fontWeight: "bold" }}>
                            {item.autor}:{" "}
                          </Text>
                          {item.texto}
                        </Text>
                        <Text style={styles.commentDate}>{relative}</Text>
                      </View>
                    </View>

                    {canDelete && (
                      <TouchableOpacity
                        onPress={() => handleDeleteComment(item.id)}
                      >
                        <Ionicons
                          name="trash-outline"
                          size={18}
                          color="#EC68AA"
                        />
                      </TouchableOpacity>
                    )}
                  </View>
                );
              }}
              ListFooterComponent={
                comentarios.length > 3 ? (
                  <TouchableOpacity
                    onPress={() => setShowAll((prev) => !prev)}
                  >
                    <Text style={styles.toggleText}>
                      {showAll ? "Mostrar menos" : "Ler mais"}
                    </Text>
                  </TouchableOpacity>
                ) : null
              }
            />
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 10,
    marginBottom: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
  },
  username: {
    fontWeight: "bold",
  },
  date: {
    color: "#888",
    fontSize: 12,
  },
  text: {
    marginVertical: 8,
    fontSize: 16,
    color: "#333",
  },
  postImage: {
    width: "100%",
    height: 200,
    borderRadius: 10,
    marginTop: 8,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  actionText: {
    marginLeft: 4,
    color: "#888",
    fontSize: 14,
  },
  commentsSection: {
    marginTop: 10,
  },
  commentInputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderBottomWidth: 1,
    borderColor: "#ddd",
    marginBottom: 10,
  },
  commentInput: {
    flex: 1,
    padding: 8,
  },
  commentRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  commentAvatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    marginRight: 8,
  },
  commentText: {
    fontSize: 14,
    color: "#333",
  },
  commentDate: {
    fontSize: 10,
    color: "#888",
  },
  toggleText: {
    fontSize: 14,
    color: "#EC68AA",
    textAlign: "center",
    marginTop: 4,
  },
});

export default Post;
