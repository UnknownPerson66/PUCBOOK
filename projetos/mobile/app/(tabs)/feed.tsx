import React, { useEffect, useState } from "react";
import { View, Text, TextInput, TouchableOpacity, FlatList, Image, StyleSheet, Alert, ActivityIndicator, Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import * as ImagePicker from "expo-image-picker";
import { FontAwesome } from '@expo/vector-icons';
import Post from "../../components/shared/posts";
import NewPostForm from "@/components/shared/NewPostForm";
import Layout from "@/components/shared/layout";
import Constants from 'expo-constants';

const getServerUrl = () => {
    const host = Constants.manifest?.debuggerHost?.split(':')[0];
    if (host) return `http://${host}:5000`;
    return Platform.OS === 'android' || Platform.OS === 'ios'
        ? 'http://<ipv4>:5000'
        : 'http://localhost:5000';
};
const SERVER_URL = getServerUrl();

interface PostData {
    createdAt: string;
    _id: string;
    autor: string;
    avatar: string;
    conteudo: string;
    midia?: string;
    autor_id: string;
    userId:string;
    comunidade_id?: string | null;
}

interface FeedProps {
    comunidade_id?: string;
}

const Feed: React.FC<FeedProps> = ({ comunidade_id }) => {
    const [posts, setPosts] = useState<PostData[]>([]);
    const [postConteudo, setPostConteudo] = useState("");
    const [postMidia, setPostMidia] = useState<any>(null);
    const [previewMidia, setPreviewMidia] = useState<string | null>(null);
    const [feedTab, setFeedTab] = useState<"geral" | "amigos">("geral");
    const [amigosIds, setAmigosIds] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const [userId, setUserId] = useState<string | null>(null);
    const [isAdmin, setIsAdmin] = useState(false);

    useEffect(() => {
  const loadUserId = async () => {
    const id = await AsyncStorage.getItem("userId");
    const adminStr = await AsyncStorage.getItem("isAdmin");
    if (id) setUserId(id);
    if (adminStr) setIsAdmin(adminStr === "true");
  };
  loadUserId();
}, []);

    useEffect(() => {
        const fetchAmigos = async () => {
            const userId = await AsyncStorage.getItem("userId");
            if (!userId) return;
            try {
                const { data } = await axios.get(
                    `${SERVER_URL}/api/amigos/buscarAmigos/${userId}`
                );
                const valid = data.filter(
                    (am: any) => am && am.status === true && am.usuario1 && am.usuario2
                );
                const amigos = valid.map((am: any) =>
                    am.usuario1._id === userId ? am.usuario2._id : am.usuario1._id
                );
                setAmigosIds(amigos);
            } catch (err) {
                console.error("Erro ao buscar amigos:", err);
            }
        };
        fetchAmigos();
    }, []);

    const fetchPosts = async () => {
        setLoading(true);
        try {
            const url = comunidade_id
                ? `${SERVER_URL}/api/posts/post?comunidade_id=${comunidade_id}`
                : `${SERVER_URL}/api/posts/post`;
            const response = await axios.get<PostData[]>(url);
            let dados = response.data;
            if (feedTab === "amigos") {
                dados = dados.filter((post) => amigosIds.includes(post.autor_id));
            }
            const ordered = dados.sort(
                (a, b) =>
                    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
            );
            setPosts(ordered);
        } catch (error) {
            console.error("Erro ao buscar posts:", error);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchPosts();
    }, [comunidade_id, feedTab, amigosIds]);

    const handlePost = async () => {
        const userId = await AsyncStorage.getItem("userId");
        if (!userId) {
            Alert.alert("Usuário não identificado");
            return;
        }
        if (!postConteudo.trim() && !postMidia) {
            Alert.alert("Adicione texto ou imagem.");
            return;
        }
        const form = new FormData();
        form.append("autor_id", userId);
        if (postConteudo.trim()) form.append("conteudo", postConteudo.trim());
        if (postMidia) {
            form.append("midia", {
                uri: postMidia.uri,
                type: postMidia.mimeType || postMidia.type || "image/jpeg",
                name: postMidia.fileName || "image.jpg",
            } as any);
        }
        if (comunidade_id) form.append("comunidade_id", comunidade_id);

        try {
            const response = await fetch(`${SERVER_URL}/api/posts/post`, {
                method: "POST",
                body: form,
                headers: {
                    Accept: "application/json",
                },
            });
            if (response.status === 201) {
                setPostConteudo("");
                setPostMidia(null);
                setPreviewMidia(null);
                await fetchPosts();
            } else {
                const errorText = await response.text();
                console.error("Erro ao criar post:", errorText);
                Alert.alert("Erro ao criar post", errorText);
            }
        } catch (err) {
            console.error("Erro desconhecido:", err);

        }
    };

    const pickImage = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ["images"],
            allowsEditing: true,
            quality: 1,
        });
        if (!result.canceled && result.assets && result.assets.length > 0) {
            setPostMidia(result.assets[0]);
            setPreviewMidia(result.assets[0].uri);
        }
        console.log(result);
    };

    return (
        <Layout>
            <View style={styles.container}>
                {/* Tabs */}
                <View style={styles.tabs}>
                    <TouchableOpacity
                        style={[styles.tab, feedTab === "geral" && styles.activeTab]}
                        onPress={() => setFeedTab("geral")}
                    >
                        <Text style={feedTab === "geral" ? styles.activeTabText : styles.tabText}>Para você</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.tab, feedTab === "amigos" && styles.activeTab]}
                        onPress={() => setFeedTab("amigos")}
                    >
                        <Text style={feedTab === "amigos" ? styles.activeTabText : styles.tabText}>Amigos</Text>
                    </TouchableOpacity>
                </View>

                <NewPostForm
                    conteudo={postConteudo}
                    onChangeConteudo={setPostConteudo}
                    onPickImage={pickImage}
                    onPublish={handlePost}
                    previewMidia={previewMidia}
                    onRemoveImage={() => {
                        setPostMidia(null);
                        setPreviewMidia(null);
                    }}

                />

                {/* Posts list */}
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
                                    ? `${SERVER_URL}${item.avatar}`
                                    : "https://cdn-icons-png.flaticon.com/512/709/709699.png"}
                                postText={item.conteudo}
                                postImage={item.midia
                                    ? item.midia.startsWith("http")
                                        ? item.midia
                                        : `${SERVER_URL}${item.midia.startsWith("/")
                                            ? item.midia
                                            : `/${item.midia}`}`
                                    : undefined}
                                onPostUpdated={fetchPosts}
                                createdAt={item.createdAt}
                                autorId={item.autor_id}
                                isAdmin={isAdmin}
                                isCommunityAuthor={false}
                                userId={userId ?? ""}                            />
                        )}
                        contentContainerStyle={{ paddingBottom: 100 }}
                    />
                )}
            </View>
        </Layout>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#fff", padding: 16 },
    tabs: { flexDirection: "row", marginBottom: 16 },
    tab: { flex: 1, padding: 12, alignItems: "center", borderBottomWidth: 2, borderBottomColor: "#eee" },
    activeTab: { borderBottomColor: "#EC68AA" },
    tabText: { color: "#333" },
    activeTabText: { color: "#EC68AA", fontWeight: "bold" },
    form: { backgroundColor: "#fafafa", padding: 12, borderRadius: 8, marginBottom: 16 },
    input: { borderWidth: 1, borderColor: "#ddd", borderRadius: 6, padding: 8, marginBottom: 8 },
    formRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
    imageButton: { flexDirection: "row", alignItems: "center", padding: 8 },
    publishButton: { flexDirection: "row", alignItems: "center", backgroundColor: "#EC68AA", padding: 10, borderRadius: 6 },
    previewContainer: { marginTop: 8, position: "relative", alignSelf: "flex-start" },
    previewImage: { width: 100, height: 100, borderRadius: 8 },
    removeImageButton: { position: "absolute", top: 2, right: 2, backgroundColor: "#EC68AA", borderRadius: 10, padding: 2 },
});

export default Feed;
