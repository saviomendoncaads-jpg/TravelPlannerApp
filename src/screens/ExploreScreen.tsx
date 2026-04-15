import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import SmartSearchBar from '../components/SearchBar/SmartSearchBar';
import DestinationCard from '../components/Cards/DestinationCard';
import { buscarDestinos, ResultadoBusca } from '../services/destinosService';
import { FiltrosBusca } from '../types';
import { cores, espacamento, tipografia } from '../theme';
import { RootStackParamList } from '../navigation/types';

type NavProp = NativeStackNavigationProp<RootStackParamList, 'Main'>;

// ============================================================
// Aba 1: Explorar Temporadas
// Sem login, sem bloqueio de 401 — Zero Friction
// ============================================================

export default function ExploreScreen() {
  const navigation = useNavigation<NavProp>();
  const [resultados, setResultados] = useState<ResultadoBusca[]>([]);
  const [carregando, setCarregando] = useState(false);
  const [filtrosUsados, setFiltrosUsados] = useState<FiltrosBusca | null>(null);

  const MESES = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];

  async function handleBuscar(filtros: FiltrosBusca) {
    setCarregando(true);
    setFiltrosUsados(filtros);
    try {
      const res = await buscarDestinos(filtros);
      setResultados(res);
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível buscar destinos. Verifique sua conexão.');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <SafeAreaView style={estilos.safeArea}>
      <ScrollView
        style={estilos.scroll}
        contentContainerStyle={estilos.conteudo}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={estilos.header}>
          <Text style={estilos.titulo}>Planner Viagens BR</Text>
          <Text style={estilos.subtitulo}>Quando ir, com quanto e com segurança</Text>
        </View>

        {/* Barra de Busca: Mês + Orçamento + Perfil */}
        <SmartSearchBar onBuscar={handleBuscar} carregando={carregando} />

        {/* Resultados */}
        {filtrosUsados && !carregando && (
          <View style={estilos.resultadosHeader}>
            <Text style={estilos.resultadosTitulo}>
              {resultados.length > 0
                ? `${resultados.length} destino${resultados.length > 1 ? 's' : ''} para ${MESES[filtrosUsados.mes - 1]}`
                : `Nenhum destino dentro do orçamento em ${MESES[filtrosUsados.mes - 1]}`}
            </Text>
          </View>
        )}

        {resultados.map(r => (
          <DestinationCard
            key={r.destino.id}
            resultado={r}
            onPress={() => navigation.navigate('DestinationDetails', { resultado: r })}
          />
        ))}

        {/* Estado vazio inicial */}
        {!filtrosUsados && (
          <View style={estilos.estadoVazio}>
            <Text style={estilos.estadoVazioEmoji}>🗺️</Text>
            <Text style={estilos.estadoVazioTexto}>
              Defina o mês, orçamento e perfil para descobrir os melhores destinos para você.
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: cores.fundo,
  },
  scroll: {
    flex: 1,
  },
  conteudo: {
    padding: espacamento.md,
    paddingBottom: espacamento.xxl,
  },
  header: {
    marginBottom: espacamento.lg,
    alignItems: 'center',
  },
  titulo: {
    fontSize: 26,
    fontWeight: tipografia.pesoBold,
    color: cores.primaria,
    letterSpacing: 0.3,
  },
  subtitulo: {
    fontSize: tipografia.tamanhoPequeno,
    color: cores.textoSecundario,
    marginTop: 4,
  },
  resultadosHeader: {
    marginTop: espacamento.lg,
    marginBottom: espacamento.sm,
  },
  resultadosTitulo: {
    fontSize: tipografia.tamanhoCorpo,
    fontWeight: tipografia.pesoMedio,
    color: cores.textoSecundario,
  },
  estadoVazio: {
    alignItems: 'center',
    marginTop: espacamento.xxl,
    paddingHorizontal: espacamento.xl,
  },
  estadoVazioEmoji: {
    fontSize: 64,
    marginBottom: espacamento.md,
  },
  estadoVazioTexto: {
    fontSize: tipografia.tamanhoCorpo,
    color: cores.textoSecundario,
    textAlign: 'center',
    lineHeight: 22,
  },
});
