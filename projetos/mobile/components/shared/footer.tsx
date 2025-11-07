import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { useAuth } from '../../app/contexts/AuthContext';

type RootStackParamList = {
  RegisterScreen: undefined;
  feed: undefined;
  Login: undefined;
  chat: undefined;
  amigos: undefined
  userPerfil: {id: string | null}
  criarcomunidade: undefined
  searchPage: undefined
};


const Footer = () => {
  const navigation = useNavigation<any>();
  const { usuarioAtual } = useAuth();

  return (
    <View style={styles.footer}>
      {/* Botão Home */}
      <TouchableOpacity
        style={styles.footerButton}
        onPress={() => navigation.navigate('feed')}
      >
        <Icon name="home-outline" size={24} color="#EC68AA" />
      </TouchableOpacity>

      {/* Botão Busca de Pessoas e comunidades*/}
      <TouchableOpacity
        style={styles.footerButton}
        onPress={() => navigation.navigate('searchPage')}
      >
        <Icon name="search-outline" size={24} color="#EC68AA" />
      </TouchableOpacity>

      {/* Botão Chat */}
      <TouchableOpacity
        style={styles.footerButton}
        onPress={() => navigation.navigate('chat')}
      >
        <Icon name="chatbubble-outline" size={24} color="#EC68AA" />
      </TouchableOpacity>

      {/* Botão Amigos */}
      <TouchableOpacity
        style={styles.footerButton}
        onPress={() => navigation.navigate('amigos')}
      >
        <Icon name="people-outline" size={24} color="#EC68AA" />
      </TouchableOpacity>

      {/* Botão Comunidades */}
      <TouchableOpacity
        style={styles.footerButton}
        onPress={() => navigation.navigate('criarcomunidade')}
      >
        <Icon name="add-circle-outline" size={24} color="#EC68AA" />
      </TouchableOpacity>

      {/* Botão Perfil */}
      <TouchableOpacity
        style={styles.footerButton}
        onPress={() => navigation.navigate('userPerfil', { id: null })}
      >
        <Icon name="person-outline" size={24} color="#EC68AA" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#f2f3f4',
    height: 60,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  footerButton: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
  },
});

export default Footer;