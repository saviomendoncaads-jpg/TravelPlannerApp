import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { cores, espacamento, tipografia, bordas, sombras } from '../../theme';
import { ResultadoBusca } from '../../services/destinosService';

const COR_TEMPORADA: Record<string, string> = {
  baixa:     cores.temporadaBaixa,
  media:     cores.temporadaMedia,
  alta:      cores.temporadaAlta,
  altissima: cores.temporadaAltissima,
};

const LABEL_TEMPORADA: Record<string, string> = {
  baixa:     'Baixa Temporada',
  media:     'Temporada Média',
  alta:      'Alta Temporada',
  altissima: 'Altíssima Temporada',
};

interface Props {
  resultado: ResultadoBusca;
  onPress: () => void;
}

export default function DestinationCard({ resultado, onPress }: Props) {
  const { destino, sazonal, score_ajustado, motivo_recomendacao } = resultado;
  const corTemporada = COR_TEMPORADA[sazonal.preco.temporada];

  return (
    <TouchableOpacity style={estilos.card} onPress={onPress} activeOpacity={0.88}>

      {/* Header: nome + score */}
      <View style={estilos.header}>
        <View style={{ flex: 1 }}>
          <Text style={estilos.nome}>{destino.nome}</Text>
          <Text style={estilos.estado}>{destino.estado}</Text>
        </View>
        <View style={estilos.scoreBadge}>
          <Text style={estilos.scoreValor}>{score_ajustado}</Text>
          <Text style={estilos.scoreLabel}>score</Text>
        </View>
      </View>

      {/* Clima */}
      <View style={estilos.climaRow}>
        <Text style={estilos.climaIcone}>{sazonal.clima.icone}</Text>
        <Text style={estilos.climaTexto}>{sazonal.clima.descricao}</Text>
        <Text style={estilos.climaTemp}>
          {sazonal.clima.temperatura_min}° – {sazonal.clima.temperatura_max}°C
        </Text>
      </View>

      {/* Preços */}
      <View style={estilos.precosRow}>
        <View style={[estilos.badgeTemporada, { backgroundColor: corTemporada + '20', borderColor: corTemporada }]}>
          <Text style={[estilos.badgeTemporadaTexto, { color: corTemporada }]}>
            {LABEL_TEMPORADA[sazonal.preco.temporada]}
          </Text>
        </View>
        <View style={estilos.precosDetalhes}>
          <Text style={estilos.precoItem}>
            🏨 R$ {sazonal.preco.diaria_media_hotel?.toLocaleString('pt-BR')}/noite
          </Text>
          <Text style={estilos.precoItem}>
            🍽️ R$ {sazonal.preco.refeicao_media?.toFixed(0)}/refeição
          </Text>
        </View>
      </View>

      {/* Eventos */}
      {sazonal.eventos.length > 0 && (
        <View style={estilos.eventosRow}>
          {sazonal.eventos.slice(0, 2).map((e, i) => (
            <View key={i} style={[
              estilos.eventoChip,
              e.impacto_preco === 'muito_aumenta' && estilos.eventoChipAlerta,
            ]}>
              <Text style={estilos.eventoTexto}>{e.nome}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Motivo */}
      <Text style={estilos.motivo}>{motivo_recomendacao}</Text>

      {/* Footer: tags */}
      <View style={estilos.tagsRow}>
        {destino.tags.slice(0, 4).map((t, i) => (
          <View key={i} style={estilos.tag}>
            <Text style={estilos.tagTexto}>{t}</Text>
          </View>
        ))}
      </View>
    </TouchableOpacity>
  );
}

const estilos = StyleSheet.create({
  card: {
    backgroundColor: cores.fundoCard,
    borderRadius: bordas.raioGrande,
    padding: espacamento.lg,
    marginBottom: espacamento.md,
    ...sombras.card,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: espacamento.sm,
  },
  nome: {
    fontSize: tipografia.tamanhoSubtitulo,
    fontWeight: tipografia.pesoBold,
    color: cores.texto,
  },
  estado: {
    fontSize: tipografia.tamanhoPequeno,
    color: cores.textoSecundario,
    marginTop: 2,
  },
  scoreBadge: {
    backgroundColor: cores.primaria,
    borderRadius: bordas.raioMedio,
    paddingHorizontal: espacamento.sm,
    paddingVertical: 4,
    alignItems: 'center',
    minWidth: 52,
  },
  scoreValor: {
    color: '#FFF',
    fontWeight: tipografia.pesoBold,
    fontSize: tipografia.tamanhoSubtitulo,
  },
  scoreLabel: {
    color: '#FFF',
    fontSize: 9,
    opacity: 0.8,
  },
  climaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacamento.sm,
    paddingVertical: espacamento.sm,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: cores.borda,
    marginBottom: espacamento.sm,
  },
  climaIcone: {
    fontSize: 20,
  },
  climaTexto: {
    flex: 1,
    fontSize: tipografia.tamanhoPequeno,
    color: cores.textoSecundario,
  },
  climaTemp: {
    fontSize: tipografia.tamanhoPequeno,
    fontWeight: tipografia.pesoMedio,
    color: cores.texto,
  },
  precosRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espacamento.sm,
    marginBottom: espacamento.sm,
    flexWrap: 'wrap',
  },
  badgeTemporada: {
    paddingHorizontal: espacamento.sm,
    paddingVertical: 3,
    borderRadius: bordas.raioCirculo,
    borderWidth: 1.5,
  },
  badgeTemporadaTexto: {
    fontSize: tipografia.tamanhoBadge,
    fontWeight: tipografia.pesoBold,
  },
  precosDetalhes: {
    flexDirection: 'row',
    gap: espacamento.md,
    flex: 1,
    flexWrap: 'wrap',
  },
  precoItem: {
    fontSize: tipografia.tamanhoBadge,
    color: cores.textoSecundario,
  },
  eventosRow: {
    flexDirection: 'row',
    gap: espacamento.xs,
    marginBottom: espacamento.sm,
    flexWrap: 'wrap',
  },
  eventoChip: {
    backgroundColor: cores.acento + '20',
    paddingHorizontal: espacamento.sm,
    paddingVertical: 2,
    borderRadius: bordas.raioCirculo,
  },
  eventoChipAlerta: {
    backgroundColor: cores.riscoAlto + '20',
  },
  eventoTexto: {
    fontSize: tipografia.tamanhoBadge,
    color: cores.texto,
    fontWeight: tipografia.pesoMedio,
  },
  motivo: {
    fontSize: tipografia.tamanhoPequeno,
    color: cores.primaria,
    fontStyle: 'italic',
    marginBottom: espacamento.sm,
    lineHeight: 18,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: espacamento.xs,
  },
  tag: {
    backgroundColor: cores.fundo,
    paddingHorizontal: espacamento.sm,
    paddingVertical: 3,
    borderRadius: bordas.raioCirculo,
  },
  tagTexto: {
    fontSize: tipografia.tamanhoBadge,
    color: cores.textoSecundario,
  },
});
