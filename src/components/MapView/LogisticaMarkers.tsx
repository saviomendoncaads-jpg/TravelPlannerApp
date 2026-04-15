import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Marker, Callout } from 'react-native-maps';
import { PontoLogistica } from '../../types';
import { obterIconePOI } from '../../services/mapaService';
import { cores, bordas, espacamento, tipografia } from '../../theme';

interface Props {
  pontos: PontoLogistica[];
}

export default function LogisticaMarkers({ pontos }: Props) {
  return (
    <>
      {pontos.map(ponto => (
        <Marker
          key={ponto.id}
          coordinate={{ latitude: ponto.latitude, longitude: ponto.longitude }}
          anchor={{ x: 0.5, y: 0.5 }}
        >
          <View style={estilos.pinContainer}>
            <Text style={estilos.pinIcone}>{obterIconePOI(ponto.tipo)}</Text>
          </View>
          <Callout tooltip>
            <View style={estilos.callout}>
              <Text style={estilos.calloutIcone}>{obterIconePOI(ponto.tipo)}</Text>
              <Text style={estilos.calloutNome}>{ponto.nome}</Text>
              {ponto.horario && (
                <Text style={estilos.calloutInfo}>⏰ {ponto.horario}</Text>
              )}
              {ponto.avaliacao && (
                <Text style={estilos.calloutInfo}>⭐ {ponto.avaliacao.toFixed(1)}</Text>
              )}
              {ponto.gratuito ? (
                <Text style={estilos.calloutGratuito}>✅ Gratuito</Text>
              ) : null}
            </View>
          </Callout>
        </Marker>
      ))}
    </>
  );
}

const estilos = StyleSheet.create({
  pinContainer: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1.5,
    borderColor: cores.borda,
  },
  pinIcone: {
    fontSize: 18,
  },
  callout: {
    backgroundColor: '#FFF',
    borderRadius: bordas.raioMedio,
    padding: espacamento.md,
    minWidth: 160,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
    alignItems: 'center',
  },
  calloutIcone: {
    fontSize: 24,
    marginBottom: 4,
  },
  calloutNome: {
    fontSize: tipografia.tamanhoPequeno,
    fontWeight: tipografia.pesoBold,
    color: cores.texto,
    textAlign: 'center',
    marginBottom: 4,
  },
  calloutInfo: {
    fontSize: tipografia.tamanhoBadge,
    color: cores.textoSecundario,
  },
  calloutGratuito: {
    fontSize: tipografia.tamanhoBadge,
    color: cores.riscoLow,
    fontWeight: tipografia.pesoMedio,
    marginTop: 2,
  },
});
