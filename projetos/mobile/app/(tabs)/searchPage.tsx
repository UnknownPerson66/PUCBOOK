// SearchHeaderScreen.tsx
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Text,
  Image,
  Keyboard,
  Platform
} from 'react-native';
import axios from 'axios';
import Constants from 'expo-constants';
import { useNavigation } from '@react-navigation/native';
import Layout from '@/components/shared/layout'

interface Usuario {
  _id: string;
  nome: string;
  email: string;
  fotoPerfil?: string;
  isAdmin?: boolean;
}

interface Comunidade {
  _id: string;
  nome: string;
  categoria: string;
  fotoPerfilComunidade?: string;
}

const getServerUrl = () => {
  const manifest = Constants.manifest as any;
  const host = manifest?.debuggerHost?.split(':')[0];
  if (host) {
    return `http://${host}:5000`;
  }
  if (Platform.OS === 'android' || Platform.OS === 'ios') {
    return 'http://<ipv4>:5000';
  }
  return 'http://localhost:5000';
};

const SERVER_URL = getServerUrl();

const SearchHeaderScreen: React.FC = () => {
  const navigation = useNavigation<any>();

  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [comunidades, setComunidades] = useState<Comunidade[]>([]);
  const [filtro, setFiltro] = useState('');
  const [mostrarResultados, setMostrarResultados] = useState(false);

  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    axios
      .get<Usuario[]>(`${SERVER_URL}/api/usuarios`)
      .then(res => {
        setUsuarios(res.data);
      })
      .catch(err => {
        console.error('Erro ao buscar usuários:', err);
      });
  }, []);

  useEffect(() => {
    axios
      .get<Comunidade[]>(`${SERVER_URL}/api/comunidades`)
      .then(res => {
        setComunidades(res.data);
      })
      .catch(err => {
        console.error('Erro ao buscar comunidades:', err);
      });
  }, []);

  const usuariosFiltrados = usuarios.filter(u =>
    u.nome.toLowerCase().includes(filtro.toLowerCase())
  );

  const comunidadesFiltradas = comunidades.filter(c => {
    const nome = c.nome?.toLowerCase() || '';
    const categoria = c.categoria?.toLowerCase() || '';
    return (
      nome.includes(filtro.toLowerCase()) ||
      categoria.includes(filtro.toLowerCase())
    );
  });

  const tratarBlur = () => {
    setTimeout(() => {
      setMostrarResultados(false);
    }, 200);
  };

  const formatarCategoria = (categoria: string) => {
    if (!categoria) return 'Sem categoria';
    return categoria[0].toUpperCase() + categoria.slice(1).toLowerCase();
  };

  const renderUsuario = ({ item }: { item: Usuario }) => {
    const uriFoto = item.fotoPerfil
      ? item.fotoPerfil.startsWith('http')
        ? item.fotoPerfil
        : `${SERVER_URL}/${item.fotoPerfil.replace(/^\/+/, '')}`
      : 'https://thumbs.dreamstime.com/b/vetor-de-ícone-perfil-do-avatar-padrão-foto-usuário-mídia-social-183042379.jpg';

    return (
      <TouchableOpacity
        style={styles.itemContainer}
        onPress={() => {
          setMostrarResultados(false);
          console.log('Navegando para perfil do usuário:', item._id);
          navigation.navigate('userPerfil', { id: item._id });
        }}
      >
        <Image source={{ uri: uriFoto }} style={styles.avatar} />
        <Text style={styles.itemText}>{item.nome}</Text>
      </TouchableOpacity>
    );
  };

  // 4) Render de cada comunidade
  const renderComunidade = ({ item }: { item: Comunidade }) => {
    const uriFoto = item.fotoPerfilComunidade
      ? item.fotoPerfilComunidade.startsWith('http')
        ? item.fotoPerfilComunidade
        : `${SERVER_URL}/${item.fotoPerfilComunidade.replace(/^\/+/, '')}`
      : 'https://thumbs.dreamstime.com/b/vetor-de-ícone-perfil-do-avatar-padrão-foto-usuário-mídia-social-183042379.jpg';

    return (
      <TouchableOpacity
        style={styles.itemContainer}
        onPress={() => {
          console.log("ID da comunidade sendo enviado:", item._id);
          setMostrarResultados(false);
          navigation.navigate('comunidade', { communityId: item._id });
        }}
      >
        <Image source={{ uri: uriFoto }} style={[styles.avatar, { width: 50, height: 50 }]} />
        <View style={{ flexDirection: 'column' }}>
          <Text style={styles.itemText}>{item.nome}</Text>
          <Text style={styles.subText}>{formatarCategoria(item.categoria || '')}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <Layout>
    <View style={styles.container}>
      {/* 3) Input de busca */}
      <View style={styles.searchContainer}>
        <TextInput
          ref={inputRef}
          style={styles.input}
          placeholder="Buscar usuário ou comunidade..."
          value={filtro}
          onChangeText={text => {
            setFiltro(text);
            setMostrarResultados(true);
          }}
          onBlur={tratarBlur}
          returnKeyType="done"
        />
      </View>

      {mostrarResultados && filtro.length > 0 && (
        <View style={styles.resultsContainer}>
          {/* Seção Usuários */}
          <View style={{ marginBottom: 12 }}>
            <Text style={styles.sectionTitle}>Usuários</Text>
            {usuariosFiltrados.length === 0 ? (
              <Text style={styles.noResultsText}>Nenhum usuário encontrado.</Text>
            ) : (
              <FlatList
                data={usuariosFiltrados}
                keyExtractor={item => item._id}
                renderItem={renderUsuario}
                keyboardShouldPersistTaps="handled"
              />
            )}
          </View>

          {/* Linha divisória */}
          <View style={styles.divider} />

          {/* Seção Comunidades */}
          <View>
            <Text style={styles.sectionTitle}>Comunidades</Text>
            {comunidadesFiltradas.length === 0 ? (
              <Text style={styles.noResultsText}>Nenhuma comunidade encontrada.</Text>
            ) : (
              <FlatList
                data={comunidadesFiltradas}
                keyExtractor={item => item._id}
                renderItem={renderComunidade}
                keyboardShouldPersistTaps="handled"
              />
            )}
          </View>
        </View>
      )}
    </View>
    </Layout>
  );
};

export default SearchHeaderScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? 50 : 40,
    backgroundColor: '#FFF',
  },
  searchContainer: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  input: {
    height: 40,
    backgroundColor: '#ffffff',
    borderRadius: 20,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#cccccc',
  },
  resultsContainer: {
    flex: 1,
    marginHorizontal: 16,
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 8,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4a4a4a',
    marginBottom: 4,
  },
  noResultsText: {
    fontSize: 12,
    color: '#909090',
    marginVertical: 4,
    paddingLeft: 8,
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 4,
    borderRadius: 8,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 8,
    backgroundColor: '#e1e1e1',
  },
  itemText: {
    fontSize: 14,
    color: '#333333',
  },
  subText: {
    fontSize: 12,
    color: '#777777',
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: '#ececec',
    marginVertical: 8,
  },
});