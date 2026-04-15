import React from 'react';
import { Polygon, Marker, Callout } from 'react-native-maps';
import { View, Text, StyleSheet } from 'react-native';
import { ZonaRisco } from '../../types';
import { obterCorRisco } from '../../services/mapaService';
import { cores, tipografia, bordas, espacamento } from '../../theme';

// ============================================================
// RiskLayer — Polígono de zona de risco no mapa
// ============================================================

const LABEL_NIVEL: Record<string, string> = {
  baixo:   '🟢 Baixo Risco',
  medio:   '🟡 Risco Médio',
  alto:    '🔴 Alto Risco',
  critico: '🟣 Risco Crítico',
};

interface Props {
  zona: ZonaRisco;
}

export default function RiskLayer({ zona }: Props) {
  const cor = obterCorRisco(zona.nivel);

  // Centroide simples para posicionar o Callout
  const centroide = zona.coordenadas.reduce(
    (acc, p) => ({ latitude: acc.latitude + p.latitude, longitude: acc.longitude + p.longitude }),
    { latitude: 0, longitude: 0 }
  );
  centroide.latitude /= zona.coordenadas.length;
  centroide.longitude /= zona.coordenadas.length;

  return (
    <>
      <Polygon
        coordinates={zona.coordenadas}
        fillColor={cor.fill + Math.round(cor.opacity * 255).toString(16).padStart(2, '0')}
        strokeColor={cor.stroke}
        strokeWidth={2}
        tappable
      />
      <Marker
        coordinate={centroide}
        anchor={{ x: 0.5, y: 0.5 }}
        opacity={0}  // invisível — apenas para o Callout
      >
        <Callout tooltip>
          <View style={[estilos.callout, { borderLeftColor: cor.stroke }]}>
            <Text style={estilos.calloutNivel}>{LABEL_NIVEL[zona.nivel]}</Text>
            <Text style={estilos.calloutNome}>{zona.nome}</Text>
            {zona.descricao && (
              <Text style={estilos.calloutDescricao}>{zona.descricao}</Text>
            )}
            <Text style={estilos.calloutFonte}>Fonte: {zona.fonte}</Text>
          </View>
        </Callout>
      </Marker>
    </>
  );
}

const estilos = StyleSheet.create({
  callout: {
    backgroundColor: '#FFF',
    borderRadius: bordas.raioMedio,
    padding: espacamento.md,
    maxWidth: 220,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  calloutNivel: {
    fontSize: tipografia.tamanhoPequeno,
    fontWeight: tipografia.pesoBold,
    marginBottom: 2,
  },
  calloutNome: {
    fontSize: tipografia.tamanhoCorpo,
    fontWeight: tipografia.pesoMedio,
    color: cores.texto,
    marginBottom: 4,
  },
  calloutDescricao: {
    fontSize: tipografia.tamanhoBadge,
    color: cores.textoSecundario,
    lineHeight: 16,
    marginBottom: 4,
  },
  calloutFonte: {
    fontSize: 10,
    color: cores.textoMuted,
    fontStyle: 'italic',
  },
});
