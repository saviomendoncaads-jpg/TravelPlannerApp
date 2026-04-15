import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Animated,
  Platform,
  LayoutAnimation,
  UIManager,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import MapViewDirections from 'react-native-maps-directions';
import * as Location from 'expo-location';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';
import { RootStackParamList } from '../navigation/types';
import { Atracao, CategoriaAtracao } from '../data/atracoes';
import { buscarAtrativosParaDestino } from '../services/atrativosPublicosService';
import { cores, espacamento, tipografia, bordas, sombras } from '../theme';

// Android precisa dessa flag para LayoutAnimation funcionar
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// ── Chave do Google Maps (substitua pela sua) ─────────────────
const GMAPS_KEY = process.env.EXPO_PUBLIC_GMAPS_KEY ?? '';

// ── Cores por categoria ───────────────────────────────────────
const COR_CATEGORIA: Record<CategoriaAtracao, string> = {
  Natureza:     '#22C55E',
  Histórico:    '#8B5CF6',
  Aventura:     '#FF6B35',
  Gastronomia:  '#F59E0B',
  Cultura:      '#3B82F6',
  Lazer:        '#06B6D4',
};

type Props = NativeStackScreenProps<RootStackParamList, 'DestinationDetails'>;

// ── Ícone SVG "Voltar" ────────────────────────────────────────
function IcVoltar({ color = cores.texto }: { color?: string }) {
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" fill="none">
      <Path d="M15 18 L9 12 L15 6" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

// ── Ícone SVG "Localização" (no painel flutuante) ─────────────
function IcPin({ color = cores.secundaria }: { color?: string }) {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Path d="M12 21 C12 21 5 14 5 9 A7 7 0 0 1 19 9 C19 14 12 21 12 21 Z"
        stroke={color} strokeWidth="1.6" />
      <Circle cx="12" cy="9" r="2.5" stroke={color} strokeWidth="1.6" />
    </Svg>
  );
}

// ── Ícone SVG "Relógio" ───────────────────────────────────────
function IcRelogio({ color = cores.textoSecundario }: { color?: string }) {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.6" />
      <Line x1="12" y1="7" x2="12" y2="12" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
      <Line x1="12" y1="12" x2="15.5" y2="14.5" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
    </Svg>
  );
}

// ── Ícone SVG "Rota" ─────────────────────────────────────────
function IcRota({ color = cores.textoSecundario }: { color?: string }) {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
      <Circle cx="6"  cy="19" r="2.5" stroke={color} strokeWidth="1.6" />
      <Circle cx="18" cy="5"  r="2.5" stroke={color} strokeWidth="1.6" />
      <Path d="M6 16.5 C6 12 18 12 18 7.5" stroke={color} strokeWidth="1.6"
        strokeLinecap="round" fill="none" />
    </Svg>
  );
}

// ── Skeleton ─────────────────────────────────────────────────
function SkeletonBox({ width, height, style }: {
  width?: number | string;
  height: number;
  style?: object;
}) {
  const opacity = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1,   duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.4, duration: 700, useNativeDriver: true }),
      ])
    ).start();
  }, [opacity]);

  return (
    <Animated.View
      style={[{ width, height, borderRadius: 12, backgroundColor: '#E5E7EB', opacity }, style]}
    />
  );
}

function SkeletonCard() {
  return (
    <View style={estilos.skeletonCard}>
      <SkeletonBox width="100%" height={160} style={{ borderRadius: 16, marginBottom: 10 }} />
      <SkeletonBox width="60%"  height={14}  style={{ marginBottom: 6 }} />
      <SkeletonBox width="30%"  height={10} />
    </View>
  );
}

// ── Painel flutuante de trajeto ───────────────────────────────
interface PainelTrajetoProps {
  distanciaKm: number;
  duracaoMin:  number;
  nomeDestino: string;
  onFechar:    () => void;
}

function PainelTrajeto({ distanciaKm, duracaoMin, nomeDestino, onFechar }: PainelTrajetoProps) {
  const translateY = useRef(new Animated.Value(120)).current;

  useEffect(() => {
    Animated.spring(translateY, {
      toValue: 0, useNativeDriver: true, tension: 60, friction: 10,
    }).start();
  }, []);

  const horas  = Math.floor(duracaoMin / 60);
  const minutos = duracaoMin % 60;
  const eta = horas > 0 ? `${horas}h ${minutos}min` : `${minutos} min`;

  return (
    <Animated.View style={[estilos.painelTrajeto, { transform: [{ translateY }] }]}>
      <View style={estilos.painelHeader}>
        <Text style={estilos.painelTitulo} numberOfLines={1}>{nomeDestino}</Text>
        <TouchableOpacity onPress={onFechar} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Text style={estilos.painelFechar}>✕</Text>
        </TouchableOpacity>
      </View>
      <View style={estilos.painelMetricas}>
        <View style={estilos.painelMetrica}>
          <IcRota color={cores.secundaria} />
          <Text style={estilos.painelMetricaValor}>{distanciaKm.toFixed(1)} km</Text>
          <Text style={estilos.painelMetricaLabel}>distância</Text>
        </View>
        <View style={estilos.painelDivisor} />
        <View style={estilos.painelMetrica}>
          <IcRelogio color={cores.secundaria} />
          <Text style={estilos.painelMetricaValor}>{eta}</Text>
          <Text style={estilos.painelMetricaLabel}>estimado</Text>
        </View>
      </View>
    </Animated.View>
  );
}

// ── Modal de Mapa ─────────────────────────────────────────────
interface MapaModalProps {
  atracao:         Atracao;
  localizacaoUser: { latitude: number; longitude: number } | null;
  onFechar:        () => void;
}

function MapaModal({ atracao, localizacaoUser, onFechar }: MapaModalProps) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const [distancia, setDistancia]  = useState<number | null>(null);
  const [duracao,   setDuracao]    = useState<number | null>(null);
  const [rotaErro,  setRotaErro]   = useState(false);
  const mapRef = useRef<MapView>(null);

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 260, useNativeDriver: true }).start();
  }, []);

  function fechar() {
    Animated.timing(fadeAnim, { toValue: 0, duration: 180, useNativeDriver: true }).start(onFechar);
  }

  const origem = localizacaoUser ?? {
    // fallback: centro de São Paulo
    latitude:  -23.5505,
    longitude: -46.6333,
  };

  const regiao = {
    latitude:       (origem.latitude  + atracao.latitude)  / 2,
    longitude:      (origem.longitude + atracao.longitude) / 2,
    latitudeDelta:  Math.abs(origem.latitude  - atracao.latitude)  * 1.6 + 0.05,
    longitudeDelta: Math.abs(origem.longitude - atracao.longitude) * 1.6 + 0.05,
  };

  return (
    <Animated.View style={[estilos.mapaOverlay, { opacity: fadeAnim }]}>
      {/* Botão fechar */}
      <SafeAreaView style={estilos.mapaFecharWrapper}>
        <TouchableOpacity style={estilos.mapaFecharBtn} onPress={fechar}>
          <IcVoltar color="#FFF" />
          <Text style={estilos.mapaFecharTexto}>Fechar</Text>
        </TouchableOpacity>
        <Text style={estilos.mapaTitulo} numberOfLines={1}>{atracao.nome}</Text>
      </SafeAreaView>

      <MapView
        ref={mapRef}
        style={{ flex: 1 }}
        provider={PROVIDER_GOOGLE}
        initialRegion={regiao}
        showsUserLocation
        showsMyLocationButton={false}
      >
        {/* Marcador de destino */}
        <Marker
          coordinate={{ latitude: atracao.latitude, longitude: atracao.longitude }}
          title={atracao.nome}
          description={atracao.categoria}
          pinColor={cores.secundaria}
        />

        {/* Rota */}
        {GMAPS_KEY !== '' && (
          <MapViewDirections
            origin={origem}
            destination={{ latitude: atracao.latitude, longitude: atracao.longitude }}
            apikey={GMAPS_KEY}
            strokeWidth={4}
            strokeColor={cores.secundaria}
            optimizeWaypoints
            onReady={(result) => {
              setDistancia(result.distance);
              setDuracao(Math.round(result.duration));
              mapRef.current?.fitToCoordinates(result.coordinates, {
                edgePadding: { top: 80, right: 40, bottom: 200, left: 40 },
                animated: true,
              });
            }}
            onError={() => setRotaErro(true)}
          />
        )}
      </MapView>

      {/* Painel flutuante */}
      {distancia !== null && duracao !== null && (
        <PainelTrajeto
          distanciaKm={distancia}
          duracaoMin={duracao}
          nomeDestino={atracao.nome}
          onFechar={fechar}
        />
      )}

      {/* Loading da rota */}
      {!distancia && !rotaErro && GMAPS_KEY !== '' && (
        <View style={estilos.mapaLoadingRota}>
          <ActivityIndicator color={cores.secundaria} />
          <Text style={estilos.mapaLoadingTexto}>Calculando rota…</Text>
        </View>
      )}

      {/* Sem chave de API */}
      {GMAPS_KEY === '' && (
        <View style={estilos.mapaLoadingRota}>
          <IcPin color={cores.textoMuted} />
          <Text style={estilos.mapaLoadingTexto}>
            Configure EXPO_PUBLIC_GMAPS_KEY para traçar a rota
          </Text>
        </View>
      )}
    </Animated.View>
  );
}

// ── Card de Atração ───────────────────────────────────────────
interface CardAtracaoProps {
  atracao:  Atracao;
  onPress:  () => void;
  indice:   number;
}

function CardAtracao({ atracao, onPress, indice }: CardAtracaoProps) {
  const [imgCarregada, setImgCarregada] = useState(false);
  const fadeImg = useRef(new Animated.Value(0)).current;
  const slideIn = useRef(new Animated.Value(40)).current;

  useEffect(() => {
    Animated.spring(slideIn, {
      toValue: 0, delay: indice * 80,
      useNativeDriver: true, tension: 70, friction: 12,
    }).start();
  }, []);

  function onImgLoad() {
    setImgCarregada(true);
    Animated.timing(fadeImg, { toValue: 1, duration: 400, useNativeDriver: true }).start();
  }

  const corCat = COR_CATEGORIA[atracao.categoria];

  return (
    <Animated.View style={{ transform: [{ translateY: slideIn }] }}>
      <TouchableOpacity style={estilos.cardAtracao} onPress={onPress} activeOpacity={0.88}>
        {/* Imagem com skeleton */}
        <View style={estilos.cardImgWrapper}>
          {!imgCarregada && <SkeletonBox width="100%" height={160} />}
          <Animated.Image
            source={{ uri: atracao.imagemUrl }}
            style={[estilos.cardImg, { opacity: fadeImg }]}
            onLoad={onImgLoad}
          />
          {/* Tag de categoria */}
          <View style={[estilos.categoriaBadge, { backgroundColor: corCat }]}>
            <Text style={estilos.categoriaTexto}>{atracao.categoria}</Text>
          </View>
        </View>

        <View style={estilos.cardInfo}>
          <Text style={estilos.cardNome}>{atracao.nome}</Text>
          <Text style={estilos.cardDescricao} numberOfLines={2}>{atracao.descricao}</Text>
          <View style={estilos.cardVerRota}>
            <IcPin color={cores.secundaria} />
            <Text style={estilos.cardVerRotaTexto}>Ver no mapa e traçar rota</Text>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

// ── Tela principal ────────────────────────────────────────────
export default function DestinationDetailsScreen({ route, navigation }: Props) {
  const { resultado } = route.params;
  const { destino, sazonal, score_ajustado } = resultado;

  const [atracoes,          setAtracoes]          = useState<Atracao[]>([]);
  const [localizacaoUser,   setLocalizacaoUser]   = useState<{ latitude: number; longitude: number } | null>(null);
  const [atracaoSelecionada, setAtracaoSelecionada] = useState<Atracao | null>(null);
  const [carregandoAtracoes, setCarregandoAtracoes] = useState(true);

  // Carrega atrativos: cache SQLite → API MTUR → dados locais
  useEffect(() => {
    let cancelado = false;
    setCarregandoAtracoes(true);
    buscarAtrativosParaDestino(destino.id)
      .then(lista => { if (!cancelado) setAtracoes(lista); })
      .catch(() => {})
      .finally(() => { if (!cancelado) setCarregandoAtracoes(false); });
    return () => { cancelado = true; };
  }, [destino.id]);

  // Solicita localização do usuário
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        setLocalizacaoUser({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });
      }
    })();
  }, []);

  function abrirMapa(atracao: Atracao) {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setAtracaoSelecionada(atracao);
  }

  function fecharMapa() {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setAtracaoSelecionada(null);
  }

  return (
    <View style={{ flex: 1, backgroundColor: cores.fundo }}>
      <SafeAreaView style={estilos.safeArea}>
        {/* Header */}
        <View style={estilos.header}>
          <TouchableOpacity style={estilos.btnVoltar} onPress={() => navigation.goBack()}>
            <IcVoltar />
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <Text style={estilos.headerNome} numberOfLines={1}>{destino.nome}</Text>
            <Text style={estilos.headerEstado}>{destino.estado}</Text>
          </View>
          <View style={estilos.scoreBadge}>
            <Text style={estilos.scoreValor}>{score_ajustado}</Text>
            <Text style={estilos.scoreLabel}>score</Text>
          </View>
        </View>
      </SafeAreaView>

      <ScrollView contentContainerStyle={estilos.scroll} showsVerticalScrollIndicator={false}>
        {/* Resumo sazonal */}
        <View style={estilos.resumoCard}>
          <Text style={estilos.resumoClima}>
            {sazonal.clima.icone}  {sazonal.clima.descricao}
          </Text>
          <Text style={estilos.resumoTemp}>
            {sazonal.clima.temperatura_min}° – {sazonal.clima.temperatura_max}°C  ·  {sazonal.clima.precipitacao_mm} mm/mês
          </Text>
          <Text style={estilos.resumoDescricao}>{destino.descricao}</Text>
        </View>

        {/* Seção Pontos Imperdíveis */}
        <View style={estilos.secaoHeader}>
          <Text style={estilos.secaoTitulo}>Pontos Imperdíveis</Text>
          <Text style={estilos.secaoSubtitulo}>
            {carregandoAtracoes
              ? 'Carregando dados públicos…'
              : `${atracoes.length} atrações · toque para ver no mapa`}
          </Text>
        </View>

        {carregandoAtracoes ? (
          // Skeleton state
          <View style={{ paddingHorizontal: espacamento.md }}>
            {[0, 1, 2].map(i => <SkeletonCard key={i} />)}
          </View>
        ) : (
          <View style={estilos.listaAtracoes}>
            {atracoes.map((a, i) => (
              <CardAtracao
                key={a.id}
                atracao={a}
                indice={i}
                onPress={() => abrirMapa(a)}
              />
            ))}
          </View>
        )}

        <View style={{ height: espacamento.xxl }} />
      </ScrollView>

      {/* Modal de mapa (overlay fullscreen) */}
      {atracaoSelecionada && (
        <MapaModal
          atracao={atracaoSelecionada}
          localizacaoUser={localizacaoUser}
          onFechar={fecharMapa}
        />
      )}
    </View>
  );
}

// ── Estilos ───────────────────────────────────────────────────
const estilos = StyleSheet.create({
  safeArea: {
    backgroundColor: cores.fundoCard,
    ...sombras.card,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: espacamento.md,
    paddingVertical: espacamento.sm,
    gap: espacamento.sm,
  },
  btnVoltar: {
    width: 38,
    height: 38,
    borderRadius: bordas.raioCirculo,
    borderWidth: 1.5,
    borderColor: cores.borda,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerNome: {
    fontSize: tipografia.tamanhoSubtitulo,
    fontWeight: tipografia.pesoBold,
    color: cores.texto,
  },
  headerEstado: {
    fontSize: tipografia.tamanhoBadge,
    color: cores.textoSecundario,
  },
  scoreBadge: {
    backgroundColor: cores.primaria,
    borderRadius: bordas.raioMedio,
    paddingHorizontal: espacamento.sm,
    paddingVertical: 4,
    alignItems: 'center',
    minWidth: 48,
  },
  scoreValor: {
    color: '#FFF',
    fontWeight: tipografia.pesoBold,
    fontSize: 18,
  },
  scoreLabel: {
    color: '#FFF',
    fontSize: 9,
    opacity: 0.8,
  },
  scroll: {
    paddingTop: espacamento.md,
  },
  resumoCard: {
    backgroundColor: cores.fundoCard,
    marginHorizontal: espacamento.md,
    borderRadius: bordas.raioGrande,
    padding: espacamento.lg,
    marginBottom: espacamento.lg,
    ...sombras.card,
  },
  resumoClima: {
    fontSize: tipografia.tamanhoCorpo,
    fontWeight: tipografia.pesoMedio,
    color: cores.texto,
    marginBottom: 4,
  },
  resumoTemp: {
    fontSize: tipografia.tamanhoPequeno,
    color: cores.textoSecundario,
    marginBottom: espacamento.sm,
  },
  resumoDescricao: {
    fontSize: tipografia.tamanhoPequeno,
    color: cores.textoSecundario,
    lineHeight: 20,
  },
  secaoHeader: {
    paddingHorizontal: espacamento.md,
    marginBottom: espacamento.md,
  },
  secaoTitulo: {
    fontSize: tipografia.tamanhoSubtitulo,
    fontWeight: tipografia.pesoBold,
    color: cores.texto,
  },
  secaoSubtitulo: {
    fontSize: tipografia.tamanhoBadge,
    color: cores.textoMuted,
    marginTop: 2,
  },
  listaAtracoes: {
    paddingHorizontal: espacamento.md,
    gap: espacamento.md,
  },
  skeletonCard: {
    marginBottom: espacamento.md,
  },
  // Card de atração
  cardAtracao: {
    backgroundColor: cores.fundoCard,
    borderRadius: bordas.raioGrande,
    overflow: 'hidden',
    ...sombras.card,
  },
  cardImgWrapper: {
    position: 'relative',
    height: 160,
    backgroundColor: cores.borda,
  },
  cardImg: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    width: '100%',
    height: 160,
    resizeMode: 'cover',
  },
  categoriaBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: bordas.raioCirculo,
  },
  categoriaTexto: {
    fontSize: tipografia.tamanhoBadge,
    fontWeight: tipografia.pesoBold,
    color: '#FFF',
  },
  cardInfo: {
    padding: espacamento.md,
  },
  cardNome: {
    fontSize: tipografia.tamanhoCorpo,
    fontWeight: tipografia.pesoBold,
    color: cores.texto,
    marginBottom: 4,
  },
  cardDescricao: {
    fontSize: tipografia.tamanhoPequeno,
    color: cores.textoSecundario,
    lineHeight: 18,
    marginBottom: espacamento.sm,
  },
  cardVerRota: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  cardVerRotaTexto: {
    fontSize: tipografia.tamanhoBadge,
    color: cores.secundaria,
    fontWeight: tipografia.pesoMedio,
  },
  // Mapa overlay
  mapaOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000',
    zIndex: 100,
  },
  mapaFecharWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: espacamento.md,
    paddingTop: Platform.OS === 'android' ? 36 : 12,
    paddingBottom: 10,
    backgroundColor: 'rgba(0,0,0,0.5)',
    gap: espacamento.sm,
  },
  mapaFecharBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  mapaFecharTexto: {
    color: '#FFF',
    fontSize: tipografia.tamanhoPequeno,
    fontWeight: tipografia.pesoMedio,
  },
  mapaTitulo: {
    flex: 1,
    color: '#FFF',
    fontSize: tipografia.tamanhoCorpo,
    fontWeight: tipografia.pesoBold,
    textAlign: 'right',
  },
  mapaLoadingRota: {
    position: 'absolute',
    bottom: 30,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: cores.fundoCard,
    paddingHorizontal: espacamento.md,
    paddingVertical: espacamento.sm,
    borderRadius: bordas.raioCirculo,
    ...sombras.card,
  },
  mapaLoadingTexto: {
    fontSize: tipografia.tamanhoPequeno,
    color: cores.textoSecundario,
    maxWidth: 200,
  },
  // Painel trajeto
  painelTrajeto: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: cores.fundoCard,
    borderTopLeftRadius:  bordas.raioGrande,
    borderTopRightRadius: bordas.raioGrande,
    padding: espacamento.lg,
    paddingBottom: Platform.OS === 'ios' ? 34 : espacamento.lg,
    ...sombras.modal,
  },
  painelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: espacamento.md,
  },
  painelTitulo: {
    fontSize: tipografia.tamanhoCorpo,
    fontWeight: tipografia.pesoBold,
    color: cores.texto,
    flex: 1,
  },
  painelFechar: {
    fontSize: 16,
    color: cores.textoMuted,
    paddingLeft: espacamento.md,
  },
  painelMetricas: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  painelMetrica: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  painelDivisor: {
    width: 1,
    height: 40,
    backgroundColor: cores.borda,
  },
  painelMetricaValor: {
    fontSize: tipografia.tamanhoSubtitulo,
    fontWeight: tipografia.pesoBold,
    color: cores.texto,
  },
  painelMetricaLabel: {
    fontSize: tipografia.tamanhoBadge,
    color: cores.textoMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
});
