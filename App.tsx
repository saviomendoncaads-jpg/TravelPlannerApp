import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { StatusBar } from 'expo-status-bar';
import RootNavigator from './src/navigation/RootNavigator';
import { cores } from './src/theme';
import { purgarCacheExpirado } from './src/services/cacheService';
import { preAquecer } from './src/services/atrativosPublicosService';

export default function App() {
  const [pronto, setPronto] = useState(false);

  useEffect(() => {
    // Remove entradas expiradas do cache SQLite
    purgarCacheExpirado().catch(() => {});
    // Pré-aquece o cache dos 6 destinos em background (não bloqueia UI)
    preAquecer().catch(() => {});
    setPronto(true);
  }, []);

  if (!pronto) {
    return (
      <View style={estilos.splash}>
        <Text style={estilos.splashEmoji}>🗺️</Text>
        <Text style={estilos.splashTitulo}>Planner Viagens BR</Text>
        <ActivityIndicator color={cores.secundaria} style={{ marginTop: 24 }} />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <BottomSheetModalProvider>
        <NavigationContainer>
          <StatusBar style="dark" backgroundColor={cores.fundo} />
          <RootNavigator />
        </NavigationContainer>
      </BottomSheetModalProvider>
    </GestureHandlerRootView>
  );
}

const estilos = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: cores.primaria,
    justifyContent: 'center',
    alignItems: 'center',
  },
  splashEmoji: {
    fontSize: 72,
    marginBottom: 16,
  },
  splashTitulo: {
    color: '#FFF',
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
