import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Platform
} from "react-native";
import axios from "axios";
import Constants from "expo-constants";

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

interface SolicitacaoAmizade {
  idSolicitacao: string;
  solicitante: Usuario;
  status: boolean;
}

interface AmigosProps {
  id: string;
}

const SolicitacaoAmizadeScreen: React.FC<AmigosProps> = ({ id }) => {
  const [solicitacoes, setSolicitacoes] = useState<SolicitacaoAmizade[]>([]);
  const [filtro, setFiltro] = useState("");
  const [enviandoId, setEnviandoId] = useState<string | null>(null);

  useEffect(() => {
    buscarSolicitacoes();
  }, [id]);

  const buscarSolicitacoes = async () => {
    try {
      const { data, status } = await axios.get(
        `${SERVER_URL}/api/amigos/buscarAmigos/${id}`
      );
      if (status !== 200) throw new Error("Erro ao buscar solicitações");

      const novasSolicitacoes = data
        .filter((amigo: any) =>
          amigo.status === false &&
          amigo.usuario2 &&
          amigo.usuario2._id === id &&
          amigo.usuario1._id !== id
        )
        .map((amigo: any) => ({
          idSolicitacao: amigo._id,
          solicitante: amigo.usuario1,
          status: amigo.status,
        }));

      setSolicitacoes(novasSolicitacoes);
    } catch (error) {
      console.error("Erro ao buscar solicitações:", error);
    }
  };

  const aceitarSolicitacao = async (solicitacaoId: string) => {
    try {
      setEnviandoId(solicitacaoId);
      const { status } = await axios.put(
        `${SERVER_URL}/api/amigos/aceitarAmizade/${solicitacaoId}`
      );
      if (status !== 200) throw new Error("Erro ao aceitar solicitação");
      removerSolicitacao(solicitacaoId);
    } catch (error) {
      alert("Erro ao aceitar solicitação.");
    } finally {
      setEnviandoId(null);
    }
  };

  const recusarSolicitacao = async (solicitacaoId: string) => {
    try {
      await axios.delete(`${SERVER_URL}/api/amigos/amigos/${solicitacaoId}`);
      removerSolicitacao(solicitacaoId);
    } catch (error) {
      console.error("Erro ao recusar solicitação:", error);
    }
  };

  const removerSolicitacao = (id: string) => {
    setSolicitacoes((prev) => prev.filter((s) => s.idSolicitacao !== id));
  };

  const solicitacoesFiltradas = solicitacoes.filter((s) =>
    s.solicitante.nome.toLowerCase().includes(filtro.toLowerCase())
  );

  const renderItem = ({ item }: { item: SolicitacaoAmizade }) => (
    <View style={styles.card}>
      <Image
        source={{
          uri: item.solicitante.fotoPerfil
            ? `${SERVER_URL}${item.solicitante.fotoPerfil}`
            : "https://thumbs.dreamstime.com/b/vetor-de-%C3%ADcone-perfil-do-avatar-padr%C3%A3o-foto-usu%C3%A1rio-m%C3%ADdia-social-183042379.jpg",
        }}
        style={styles.avatar}
      />
      <View style={styles.info}>
        <Text style={styles.name}>{item.solicitante.nome}</Text>
        <Text style={styles.email}>{item.solicitante.email}</Text>
      </View>
      <View style={styles.buttons}>
        <TouchableOpacity
          style={[styles.acceptBtn, enviandoId === item.idSolicitacao && styles.disabled]}
          disabled={enviandoId === item.idSolicitacao}
          onPress={() => aceitarSolicitacao(item.idSolicitacao)}
        >
          {enviandoId === item.idSolicitacao ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.btnText}>Aceitar</Text>
          )}
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.rejectBtn}
          onPress={() => recusarSolicitacao(item.idSolicitacao)}
        >
          <Text style={styles.btnText}>Recusar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.searchInput}
        placeholder="Buscar usuário"
        value={filtro}
        onChangeText={setFiltro}
      />
      <FlatList
        data={solicitacoesFiltradas}
        keyExtractor={(item) => item.idSolicitacao}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Nenhum usuário encontrado.</Text>
        }
        renderItem={renderItem}
      />
    </View>
  );
};

export default SolicitacaoAmizadeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#fff",
  },

  // → Barra de pesquisa idêntica à da aba “Amigos”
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

  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 10,
    backgroundColor: "#f9f9f9",
    marginBottom: 10,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 10,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#333",
  },
  email: {
    fontSize: 13,
    color: "#777",
  },
  buttons: {
    flexDirection: "row",
    gap: 8,
  },
  acceptBtn: {
    backgroundColor: "#ec4899",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    marginRight: 5,
  },
  rejectBtn: {
    backgroundColor: "#ccc",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  btnText: {
    color: "#fff",
    fontSize: 12,
  },
  disabled: {
    backgroundColor: "#aaa",
  },
  emptyText: {
    textAlign: "center",
    color: "#666",
    marginTop: 20,
  },
});
