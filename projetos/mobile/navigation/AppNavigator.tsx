import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { NavigationContainer } from "@react-navigation/native";

import LoginScreen from "../app/(tabs)/LoginScreen";
import RegisterScreen from "../app/(tabs)/RegisterScreen";
import FeedScreen from "../app/(tabs)/feed";
import EditProfileScreen from "../app/(tabs)/EditProfileScreen";
import ComunidadeScreen from "@/app/(tabs)/comunidade";

import { RootStackParamList } from "./types";
import { AuthProvider } from "@/app/contexts/AuthContext";
import PerfilMobileLayout from "@/app/(tabs)/userPerfil";

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="Feed" component={FeedScreen} />
        <Stack.Screen name="EditProfile" component={EditProfileScreen} />
        <Stack.Screen name="comunidade" component={ComunidadeScreen}/>
        <Stack.Screen name="userPerfil" component={PerfilMobileLayout} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
