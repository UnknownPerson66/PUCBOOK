import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import axios from "axios";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Usuario } from "../types/Usuario";
import { Platform } from "react-native";
import Constants from 'expo-constants';

const getServerUrl = () => {
    const host = Constants.manifest?.debuggerHost?.split(':')[0];
    if (host) return `http://${host}:5000`;
    return Platform.OS === 'android' || Platform.OS === 'ios'
        ? 'http://192.168.100.44:5000'
        : 'http://localhost:5000';
};
const SERVER_URL = getServerUrl();

interface AuthContextData {
  usuarioAtual: Usuario | null;
  setUsuarioAtual: React.Dispatch<React.SetStateAction<Usuario | null>>;
  loading: boolean;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextData | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [usuarioAtual, setUsuarioAtual] = useState<Usuario | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const userId = await AsyncStorage.getItem('userId');
        if (userId) {
          const res = await axios.get<{ usuario: Usuario }>(
            `${SERVER_URL}/api/usuarios/${userId}`
          );
          setUsuarioAtual(res.data.usuario);
          await AsyncStorage.setItem("usuario", JSON.stringify(res.data.usuario));
        }
      } finally {
        setLoading(false);
      }
    };
    initAuth();
  }, []);

  const logout = async () => {
  try {
    await AsyncStorage.multiRemove(['userId', 'token', 'isAdmin', 'usuario']);
    setUsuarioAtual(null);
  } catch (err) {
    console.error('Erro ao fazer logout:', err);
  }
};

  return (
    <AuthContext.Provider value={{ usuarioAtual, setUsuarioAtual, loading, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextData => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth deve ser usado dentro de AuthProvider");
  }
  return context;
};
