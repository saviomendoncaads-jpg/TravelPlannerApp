import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, Platform, Text, ActivityIndicator } from 'react-native';
import MapView, { PROVIDER_GOOGLE, PROVIDER_DEFAULT, Region } from 'react-native-maps';
import RiskLayer from './RiskLayer';
import LogisticaMarkers from './LogisticaMarkers';
import { ZonaRisco, PontoLogistica } from '../../types';
import { buscarZonasRisco, buscarPOIsLogistica } from '../../services/mapaService';
import { cores } from '../../theme';

// ============================================================
// MapContainer — Mapa principal com Camada de Risco + POIs
// Provider Google (Android/iOS) | Default (fallback)
// ============================================================

const REGIAO_INICIAL: Region = {
  latitude:      -15.7801,
  longitude:     -47.9292,
  latitudeDelta:  30,
  longitudeDelta: 35,
};

interface Props {
  mostrarRisco?: boolean;
  mostrarLogistica?: boolean;
  tiposLogistica?: Array<PontoLogistica['tipo']>;
  onRegiaoChange?: (regiao: Region) => void;
}

export default function MapContainer({
  mostrarRisco = true,
  mostrarLogistica = false,
  tiposLogistica,
  onRegiaoChange,
}: Props) {
  const mapRef = useRef<MapView>(null);
  const [zonas, setZonas] = useState<ZonaRisco[]>([]);
  const [pois, setPois] = useState<PontoLogistica[]>([]);
  const [carregando, setCarregando] = useState(false);
  const [regiaoAtual, setRegiaoAtual] = useState<Region>(REGIAO_INICIAL);

  async function carregarCamadas(regiao: Region) {
    if (!mostrarRisco && !mostrarLogistica) return;
    setCarregando(true);

    const latDelta = regiao.latitudeDelta / 2;
    const lngDelta = regiao.longitudeDelta / 2;

    if (mostrarRisco) {
      const zonasResult = await buscarZonasRisco({
        latMin: regiao.latitude - latDelta,
        latMax: regiao.latitude + latDelta,
        lngMin: regiao.longitude - lngDelta,
        lngMax: regiao.longitude + lngDelta,
      });
      setZonas(zonasResult);
    }

    if (mostrarLogistica) {
      const poisResult = await buscarPOIsLogistica(
        regiao.latitude,
        regiao.longitude,
        Math.max(10, regiao.latitudeDelta * 111),
        tiposLogistica
      );
      setPois(poisResult);
    }

    setCarregando(false);
  }

  function handleRegiaoChange(regiao: Region) {
    setRegiaoAtual(regiao);
    onRegiaoChange?.(regiao);
    // Só recarrega se o zoom for relevante (delta pequeno = muito zoom)
    if (regiao.latitudeDelta < 5) {
      carregarCamadas(regiao);
    }
  }

  useEffect(() => {
    carregarCamadas(REGIAO_INICIAL);
  }, [mostrarRisco, mostrarLogistica]);

  return (
    <View style={estilos.container}>
      <MapView
        ref={mapRef}
        style={estilos.mapa}
        // Google Maps em produção (melhor para BR); Default no simulador sem chave
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : PROVIDER_DEFAULT}
        initialRegion={REGIAO_INICIAL}
        onRegionChangeComplete={handleRegiaoChange}
        showsUserLocation
        showsMyLocationButton
        showsCompass
        rotateEnabled={false}
        mapType="standard"
      >
        {/* Camada de Risco */}
        {mostrarRisco && zonas.map(zona => (
          <RiskLayer key={zona.id} zona={zona} />
        ))}

        {/* POIs de Logística */}
        {mostrarLogistica && (
          <LogisticaMarkers pontos={pois} />
        )}
      </MapView>

      {/* Indicador de carregamento */}
      {carregando && (
        <View style={estilos.loadingOverlay}>
          <ActivityIndicator size="small" color={cores.secundaria} />
          <Text style={estilos.loadingTexto}>Carregando dados...</Text>
        </View>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
  },
  mapa: {
    flex: 1,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(255,255,255,0.92)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 3,
  },
  loadingTexto: {
    fontSize: 12,
    color: cores.textoSecundario,
    fontWeight: '500',
  },
});
