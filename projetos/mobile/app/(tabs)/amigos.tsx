import React, { useState, useMemo, useEffect } from "react";
import axios from "axios";
import {
  View,
  Text,
  Image,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Alert,
  ActivityIndicator,
  Platform
} from "react-native";
import Layout from "@/components/shared/layout";
import { useAuth } from "../contexts/AuthContext";
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import Constants from 'expo-constants'
import SolicitacaoAmizadeScreen from "./solicitarAmigos"; 

const getServerUrl = () => {
    const host = Constants.manifest?.debuggerHost?.split(':')[0];
    if (host) return `http://${host}:5000`;
    return Platform.OS === 'android' || Platform.OS === 'ios'
        ? 'http:<ipv4>:5000'
        : 'http://localhost:5000';
};
const SERVER_URL = getServerUrl();

interface Usuario {
  _id: string;
  nome: string;
  email: string;
  fotoPerfil: string;
}

interface Amizade {
  _id: string;
  usuario1: Usuario;
  usuario2: Usuario;
  status: boolean;
}

interface AmigoFormatado {
  _id: string;
  amigo: Usuario;
}

interface Comunidade {
  _id: string;
  nome: string;
  categoria: string
  fotoPerfilComunidade?: string;
  membros: string[];
}

type amigosRouteParams = {
  id: string;
};

type amigosRouteProp = RouteProp<{ Amigos: amigosRouteParams }, 'Amigos'>;

interface AmigosProps {
  simplificado?: boolean;
  onCloseModal?: () => void;
}

const Amigos: React.FC<AmigosProps> = ({ simplificado = false, onCloseModal }) => {

  const navigation = useNavigation<any>();
  const [activeTab, setActiveTab] = useState<"amigos" | "comunidades">("amigos");
  const [activeSubTab, setActiveSubTab] = useState<"amigos" | "solicitacoes">("amigos");
  const [usuarios, setUsuarios] = useState<AmigoFormatado[]>([]);
  const [comunidades, setComunidades] = useState<Comunidade[]>([]);
  const [search, setSearch] = useState("");
  const { usuarioAtual, loading: authLoading } = useAuth();
  const route = useRoute<amigosRouteProp>();
  const perfilId = route?.params?.id || null;
  const [loadingComus, setLoadingComus] = useState(true);
  const [loadingAmigos, setLoadingAmigos] = useState(true);
  const [searchComunidade, setSearchComunidade] = useState("")
  const [categoriaSelecionada, setCategoriaSelecionada] = useState<string | null>(null);
  const abaAtiva = simplificado ? 'amigos' : activeTab;
  const isOwnProfile = !perfilId || perfilId === usuarioAtual?._id;

  useEffect(() => {
    const buscarAmigos = async () => {
      if (!usuarioAtual?._id) {
        setLoadingAmigos(false);
        return;
      }

      try {
        const resposta = await axios.get<Amizade[]>(
          `${SERVER_URL}/api/amigos/buscarAmigos/${perfilId || usuarioAtual._id}`
        );

        const amigosValidos = resposta.data.filter(
          (amigo) =>
            amigo?.usuario1?._id &&
            amigo?.usuario2?._id &&
            amigo?.status === true
        );

        const outrosUsuarios = amigosValidos.map((amigo) => {
          const outroUsuario =
            amigo.usuario1._id !== (perfilId || usuarioAtual._id)
              ? amigo.usuario1
              : amigo.usuario2;

          return {
            _id: amigo._id,
            amigo: outroUsuario,
          };
        });

        setUsuarios(outrosUsuarios);
      } catch (erro) {
        console.error("Erro ao buscar amigos:", erro);
      } finally {
        setLoadingAmigos(false);
      }
    };

    const buscarComunidades = async () => {
  if (!usuarioAtual?._id) {
    setLoadingComus(false);
    return;
  }

  try {
    const resposta = await axios.get<Comunidade[]>(
      `${SERVER_URL}/api/comunidades`
    );
    
    const comunidadesDoUsuario = resposta.data.filter(comunidade => 
      comunidade.membros.includes(perfilId || usuarioAtual._id)
    );
    
    setComunidades(comunidadesDoUsuario);
  } catch (erro) {
    console.error("Erro ao buscar comunidades:", erro);
  } finally {
    setLoadingComus(false);
  }
};

    if (!authLoading) {
      buscarAmigos();
      buscarComunidades();
    }
  }, [usuarioAtual, authLoading, perfilId]);

  const filteredUsers = useMemo(() => {
    return usuarios.filter((item) =>
      item.amigo.nome.toLowerCase().includes(search.toLowerCase())
    );
  }, [search, usuarios]);

   const comunidadesFiltradas = useMemo(() => {
    return comunidades.filter(comunidade => {
      const termo = searchComunidade.toLowerCase();
      const nome = comunidade.nome?.toLowerCase() || "";
      const categoria = comunidade.categoria?.toLowerCase() || "";
      
      if (categoriaSelecionada && comunidade.categoria !== categoriaSelecionada) {
        return false;
      }
      
      return nome.includes(termo) || categoria.includes(termo);
    });
  }, [comunidades, searchComunidade, categoriaSelecionada]);

  

  const removerUsuario = (amizadeId: string) => {
    setUsuarios((prev) => prev.filter((item) => item._id !== amizadeId));
  };

  const recusarSolicitacao = async (amizadeId: string) => {
    try {
      await axios.delete(`${SERVER_URL}/api/amigos/amigos/${amizadeId}`);
      removerUsuario(amizadeId);
      Alert.alert("Sucesso", "Amigo removido com sucesso!");
    } catch (error) {
      console.error("Erro ao recusar solicitação:", error);
      Alert.alert("Erro", "Erro ao recusar solicitação.");
    }
  };

  const renderItemAmigo = ({ item }: { item: AmigoFormatado }) => {
    const imagemUrl = item.amigo.fotoPerfil
      ? item.amigo.fotoPerfil.startsWith("http")
        ? item.amigo.fotoPerfil
        : `${SERVER_URL}${item.amigo.fotoPerfil}`
      : "https://thumbs.dreamstime.com/b/vetor-de-%C3%ADcone-perfil-do-avatar-padr%C3%A3o-foto-usu%C3%A1rio-m%C3%ADdia-social-183042379.jpg";

    return (
      <View style={styles.card}>
        <TouchableOpacity 
          style={{flexDirection: 'row', alignItems: 'center', flex: 1}}
          onPress={() => {
            if (onCloseModal) onCloseModal();
            navigation.navigate('userPerfil', { id: item.amigo._id });
          }}
        >
          <Image source={{ uri: imagemUrl }} style={styles.image} />
          <Text style={styles.name}>{item.amigo.nome}</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          onPress={() => recusarSolicitacao(item._id)}
          style={styles.removeButton}
        >
          <Text style={styles.removeText}>Remover</Text>
        </TouchableOpacity>
      </View>
    );
  };

   const renderItemComunidade = ({ item }: { item: Comunidade }) => {
    const categoria = item.categoria || "Sem categoria";
    const imagemUrl = item.fotoPerfilComunidade
      ? item.fotoPerfilComunidade.startsWith('http')
        ? item.fotoPerfilComunidade
        : `${SERVER_URL}${item.fotoPerfilComunidade}`
      : 'https://cdn-icons-png.flaticon.com/512/2102/2102647.png';

    return (
      <TouchableOpacity style={styles.card}
      onPress={() => navigation.navigate('comunidade', { communityId: item._id })}
      >
        <Image source={{ uri: imagemUrl }} style={styles.image} />
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{item.nome}</Text>
          {item.categoria && (
            <Text style={styles.categoria}>{categoria}</Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  // Conteúdo principal
 const conteudoPrincipal = (
    <View style={[styles.container, simplificado && styles.containerSimplificado]}>
      {/* Renderizar barra de abas apenas se não for simplificado */}
      {!simplificado && (
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tabButton, abaAtiva === 'amigos' && styles.activeTabButton]}
            onPress={() => setActiveTab('amigos')}
          >
            <Text style={[styles.tabText, abaAtiva === 'amigos' && styles.activeTabText]}>
              Amigos
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabButton, abaAtiva === 'comunidades' && styles.activeTabButton]}
            onPress={() => setActiveTab('comunidades')}
          >
            <Text style={[styles.tabText, abaAtiva === 'comunidades' && styles.activeTabText]}>
              Comunidades
            </Text>
          </TouchableOpacity>
        </View>
      )}

{abaAtiva === "amigos" ? (
        <>
          {/* → SUB-ABAS: somente se não for simplificado e for meu próprio perfil */}
          {!simplificado && isOwnProfile && (
            <View style={styles.subTabContainer}>
              <TouchableOpacity
                style={[
                  styles.subTabButton,
                  activeSubTab === "amigos" && styles.activeSubTabButton,
                ]}
                onPress={() => setActiveSubTab("amigos")}
              >
                <Text
                  style={[
                    styles.subTabText,
                    activeSubTab === "amigos" && styles.activeSubTabText,
                  ]}
                >
                  Amigos
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.subTabButton,
                  activeSubTab === "solicitacoes" && styles.activeSubTabButton,
                ]}
                onPress={() => setActiveSubTab("solicitacoes")}
              >
                <Text
                  style={[
                    styles.subTabText,
                    activeSubTab === "solicitacoes" && styles.activeSubTabText,
                  ]}
                >
                  Solicitações
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* → CONTEÚDO: 
                - Se simplificado, mostramos sempre a lista de “Amigos”
                - Se não for simplificado, respeitamos activeSubTab */}
          {(simplificado || activeSubTab === "amigos") ? (
            <>
              <TextInput
                placeholder="Buscar amigo"
                style={styles.searchInput}
                value={search}
                onChangeText={setSearch}
              />
              {loadingAmigos ? (
                <ActivityIndicator size="large" color="#EC68AA" />
              ) : (
                <FlatList
                  data={filteredUsers}
                  renderItem={renderItemAmigo}
                  contentContainerStyle={[
                    styles.listContent,
                    simplificado && { paddingBottom: 20 },
                  ]}
                  ListEmptyComponent={
                    <Text style={styles.emptyText}>Nenhum amigo encontrado.</Text>
                  }
                />
              )}
            </>
          ) : (
            <SolicitacaoAmizadeScreen id={usuarioAtual?._id || ""} />
          )}
        </>
      ) : (
        <>
          {/* Campo de busca para comunidades */}
          <TextInput
            placeholder="Buscar comunidade por nome ou categoria..."
            style={styles.searchInput}
            value={searchComunidade}
            onChangeText={setSearchComunidade}
          />

          {loadingComus ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#EC68AA" />
            </View>
          ) : (
            <FlatList
              data={comunidadesFiltradas}
              keyExtractor={(item) => item._id}
              renderItem={renderItemComunidade}
              contentContainerStyle={styles.listContent}
              ListEmptyComponent={<Text style={styles.emptyText}>Não encontramos nenhuma comunidade que você faça parte.</Text>}
            />
          )}
        </>
      )}
    </View>
  );

  if (simplificado) {
    return conteudoPrincipal;
  }

  return (
    <Layout>
      {conteudoPrincipal}
    </Layout>
  );
};

export default Amigos;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: 16,
    paddingHorizontal: 12,
    marginBottom: "2%",
  },
  containerSimplificado: {
    marginTop: 0,
    paddingHorizontal: 0,
    marginBottom: 0,
  },
  tabContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  tabButton: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderBottomWidth: 2,
    borderBottomColor: "transparent",
  },
  activeTabButton: {
    borderBottomColor: "#EC68AA",
  },
  tabText: {
    fontSize: 16,
    color: "#666",
  },
  activeTabText: {
    color: "#EC68AA",
    fontWeight: "bold",
  },
  searchInput: {
    backgroundColor: "#ffffff",
    borderRadius: 6,          
    paddingVertical: 8,       
    paddingHorizontal: 12,    
    fontSize: 14,             
    marginBottom: 16,
    borderColor: "#EC68AA",
    borderWidth: 1,
  },

  listContent: {
    paddingBottom: 100,
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 8,    
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    marginBottom: 10,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    justifyContent: "space-between",
  },
  image: {
    width: 50,
    height: 50,
    borderRadius: 25,
    resizeMode: "cover",
    marginRight: 12,
  },
  name: {
    flex: 1,
    fontSize: 14,
    fontWeight: "500",
    color: "#333",
  },
  removeButton: {
    backgroundColor: "#EC68AA",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 4,        
  },
  removeText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 12,
  },

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    textAlign: "center",
    marginTop: 20,
    color: "#666",
  },

  categoriasContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 10,
    gap: 8,
  },
  categoriaButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: "#eee",
  },
  categoriaSelecionada: {
    backgroundColor: "#EC68AA",
  },
  categoriaText: {
    fontSize: 12,
    color: "#555",
  },
  categoriaSelecionadaText: {
    color: "white",
  },
  categoria: {
    fontSize: 12,
    color: "#777",
    marginTop: 2,
  },
  subTabContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 16,
  },
  subTabButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,          
    backgroundColor: "#f0f0f0",
    marginHorizontal: 8,
  },
  activeSubTabButton: {
    backgroundColor: "#EC68AA",
  },
  subTabText: {
    fontSize: 14,
    color: "#555",
    textAlign: "center",
  },
  activeSubTabText: {
    color: "#ffffff",
    fontWeight: "bold",
  },
});
