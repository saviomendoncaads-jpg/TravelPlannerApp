import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import MapContainer from '../components/MapView/MapContainer';
import { cores, espacamento, tipografia, bordas, sombras } from '../theme';
import { PontoLogistica } from '../types';

// ============================================================
// Aba 2: Mapa de Custos / Risco
// ============================================================

type CamadaAtiva = 'risco' | 'logistica' | 'ambas';

const TIPOS_LOGISTICA: PontoLogistica['tipo'][] = [
  'supermercado', 'lavanderia', 'farmacia', 'hospital', 'posto_gasolina', 'wifi_publico',
];

const LABEL_CAMADA: Record<CamadaAtiva, string> = {
  risco:     '🔴 Áreas de Risco',
  logistica: '🛒 Logística',
  ambas:     '🗺️ Risco + Logística',
};

export default function MapScreen() {
  const [camadaAtiva, setCamadaAtiva] = useState<CamadaAtiva>('risco');
  const [filtroLogistica, setFiltroLogistica] = useState<PontoLogistica['tipo'][]>([
    'supermercado', 'farmacia',
  ]);

  function toggleTipoLogistica(tipo: PontoLogistica['tipo']) {
    setFiltroLogistica(prev =>
      prev.includes(tipo) ? prev.filter(t => t !== tipo) : [...prev, tipo]
    );
  }

  const mostrarRisco    = camadaAtiva === 'risco'    || camadaAtiva === 'ambas';
  const mostrarLogistica = camadaAtiva === 'logistica' || camadaAtiva === 'ambas';

  return (
    <SafeAreaView style={estilos.container}>
      {/* Controles no topo */}
      <View style={estilos.controles}>
        <Text style={estilos.titulo}>Mapa Inteligente</Text>

        {/* Seletor de camada */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={estilos.camadaScroll}>
          {(['risco', 'logistica', 'ambas'] as CamadaAtiva[]).map(c => (
            <TouchableOpacity
              key={c}
              style={[estilos.chipCamada, camadaAtiva === c && estilos.chipCamadaAtivo]}
              onPress={() => setCamadaAtiva(c)}
            >
              <Text style={[estilos.chipCamadaTexto, camadaAtiva === c && estilos.chipCamadaTextoAtivo]}>
                {LABEL_CAMADA[c]}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Filtros de logística */}
        {(camadaAtiva === 'logistica' || camadaAtiva === 'ambas') && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={estilos.logisticaFiltros}>
            {TIPOS_LOGISTICA.map(tipo => {
              const icones: Record<string, string> = {
                supermercado: '🛒', lavanderia: '👕', farmacia: '💊',
                hospital: '🏥', posto_gasolina: '⛽', wifi_publico: '📶',
              };
              const ativo = filtroLogistica.includes(tipo);
              return (
                <TouchableOpacity
                  key={tipo}
                  style={[estilos.chipLogistica, ativo && estilos.chipLogisticaAtivo]}
                  onPress={() => toggleTipoLogistica(tipo)}
                >
                  <Text style={estilos.chipLogisticaIcone}>{icones[tipo]}</Text>
                  <Text style={[estilos.chipLogisticaTexto, ativo && { color: cores.primaria }]}>
                    {tipo.replace('_', ' ')}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        )}

        {/* Legenda de risco */}
        {mostrarRisco && (
          <View style={estilos.legenda}>
            {[
              { nivel: 'baixo',   cor: cores.riscoLow,    label: 'Baixo' },
              { nivel: 'medio',   cor: cores.riscoMedio,  label: 'Médio' },
              { nivel: 'alto',    cor: cores.riscoAlto,   label: 'Alto' },
              { nivel: 'critico', cor: cores.riscoCritico, label: 'Crítico' },
            ].map(item => (
              <View key={item.nivel} style={estilos.legendaItem}>
                <View style={[estilos.legendaSquare, { backgroundColor: item.cor }]} />
                <Text style={estilos.legendaTexto}>{item.label}</Text>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* Mapa */}
      <MapContainer
        mostrarRisco={mostrarRisco}
        mostrarLogistica={mostrarLogistica}
        tiposLogistica={filtroLogistica.length > 0 ? filtroLogistica : undefined}
      />
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: cores.fundo,
  },
  controles: {
    backgroundColor: cores.fundoCard,
    paddingHorizontal: espacamento.md,
    paddingTop: espacamento.sm,
    paddingBottom: espacamento.md,
    ...sombras.card,
    zIndex: 10,
  },
  titulo: {
    fontSize: tipografia.tamanhoSubtitulo,
    fontWeight: tipografia.pesoBold,
    color: cores.texto,
    marginBottom: espacamento.sm,
  },
  camadaScroll: {
    marginBottom: espacamento.sm,
  },
  chipCamada: {
    paddingHorizontal: espacamento.md,
    paddingVertical: 6,
    borderRadius: bordas.raioCirculo,
    borderWidth: 1.5,
    borderColor: cores.borda,
    marginRight: espacamento.sm,
    backgroundColor: cores.fundo,
  },
  chipCamadaAtivo: {
    backgroundColor: cores.primaria,
    borderColor: cores.primaria,
  },
  chipCamadaTexto: {
    fontSize: tipografia.tamanhoPequeno,
    color: cores.textoSecundario,
    fontWeight: tipografia.pesoMedio,
  },
  chipCamadaTextoAtivo: {
    color: '#FFF',
  },
  logisticaFiltros: {
    marginBottom: espacamento.sm,
  },
  chipLogistica: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: espacamento.sm,
    paddingVertical: 4,
    borderRadius: bordas.raioCirculo,
    borderWidth: 1.5,
    borderColor: cores.borda,
    marginRight: espacamento.xs,
    backgroundColor: cores.fundo,
  },
  chipLogisticaAtivo: {
    borderColor: cores.primaria,
    backgroundColor: cores.primaria + '12',
  },
  chipLogisticaIcone: {
    fontSize: 13,
  },
  chipLogisticaTexto: {
    fontSize: tipografia.tamanhoBadge,
    color: cores.textoSecundario,
  },
  legenda: {
    flexDirection: 'row',
    gap: espacamento.md,
  },
  legendaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendaSquare: {
    width: 12,
    height: 12,
    borderRadius: 3,
  },
  legendaTexto: {
    fontSize: tipografia.tamanhoBadge,
    color: cores.textoSecundario,
  },
});
