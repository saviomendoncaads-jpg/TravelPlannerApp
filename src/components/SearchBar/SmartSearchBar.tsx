import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Ellipse, Line, Path, Rect } from 'react-native-svg';
import { cores, espacamento, tipografia, bordas, sombras } from '../../theme';
import { FiltrosBusca, PerfilViajante } from '../../types';
import MonthBottomSheet, { MonthBottomSheetRef } from '../common/MonthBottomSheet';

// ============================================================
// SmartSearchBar — Mês + Orçamento + Perfil
// Sem login obrigatório (Zero Friction)
// ============================================================

const NOMES_MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

type Regiao = 'norte' | 'nordeste' | 'centro_oeste' | 'sudeste' | 'sul';

const REGIOES: { label: string; value: Regiao; emoji: string }[] = [
  { label: 'Norte',        value: 'norte',        emoji: '🌿' },
  { label: 'Nordeste',     value: 'nordeste',     emoji: '☀️' },
  { label: 'Centro-Oeste', value: 'centro_oeste', emoji: '🌾' },
  { label: 'Sudeste',      value: 'sudeste',      emoji: '🏙️' },
  { label: 'Sul',          value: 'sul',          emoji: '⛰️' },
];

type IconName = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

const PERFIS: {
  label: string;
  value: PerfilViajante;
  icon: IconName;
  descricao: string;
}[] = [
  {
    label: 'Família',
    value: 'familia',
    icon: 'home-heart',
    descricao: 'Segurança e infraestrutura para toda a família',
  },
  {
    label: 'Casal',
    value: 'casal',
    icon: 'heart-outline',
    descricao: 'Romantismo, gastronomia e experiências a dois',
  },
  {
    label: 'Solo',
    value: 'solo',
    icon: 'account-outline',
    descricao: 'Liberdade, custo baixo e conexões únicas',
  },
  {
    label: 'Amigos',
    value: 'amigos',
    icon: 'account-group-outline',
    descricao: 'Aventura, agito e muita diversão em grupo',
  },
];

function IconeBussola({ size = 22, color = '#FFF' }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* Círculo externo */}
      <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="1.5" />
      {/* Seta Norte (laranja ponta) */}
      <Path d="M12 4 L14.2 11 L12 10 L9.8 11 Z" fill={color} opacity="0.95" />
      {/* Seta Sul */}
      <Path d="M12 20 L9.8 13 L12 14 L14.2 13 Z" fill={color} opacity="0.4" />
      {/* Ponto central */}
      <Circle cx="12" cy="12" r="1.2" fill={color} />
      {/* Marcadores cardeais */}
      <Line x1="12" y1="2.5" x2="12" y2="4" stroke={color} strokeWidth="1.2" strokeLinecap="round" />
      <Line x1="12" y1="20" x2="12" y2="21.5" stroke={color} strokeWidth="1.2" strokeLinecap="round" />
      <Line x1="2.5" y1="12" x2="4" y2="12" stroke={color} strokeWidth="1.2" strokeLinecap="round" />
      <Line x1="20" y1="12" x2="21.5" y2="12" stroke={color} strokeWidth="1.2" strokeLinecap="round" />
    </Svg>
  );
}

// ── Ícones de seção — outline fino uniforme (stroke 1.5) ──────

function IcCalendario({ size = 16, color = cores.textoSecundario }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* Corpo */}
      <Rect x="3" y="4" width="18" height="17" rx="2.5" stroke={color} strokeWidth="1.5" />
      {/* Cabeçalho */}
      <Line x1="3" y1="9" x2="21" y2="9" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
      {/* Argolas */}
      <Line x1="8"  y1="2" x2="8"  y2="6" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
      <Line x1="16" y1="2" x2="16" y2="6" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
      {/* Dias — 6 pontinhos em grade 3×2 */}
      <Circle cx="8"  cy="13" r="0.9" fill={color} />
      <Circle cx="12" cy="13" r="0.9" fill={color} />
      <Circle cx="16" cy="13" r="0.9" fill={color} />
      <Circle cx="8"  cy="17" r="0.9" fill={color} />
      <Circle cx="12" cy="17" r="0.9" fill={color} />
      <Circle cx="16" cy="17" r="0.9" fill={color} />
    </Svg>
  );
}

function IcBussolaPin({ size = 16, color = cores.textoSecundario }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* Pin / gota */}
      <Path
        d="M12 22 C12 22 4.5 14.5 4.5 9.5 A7.5 7.5 0 0 1 19.5 9.5 C19.5 14.5 12 22 12 22 Z"
        stroke={color} strokeWidth="1.5" strokeLinejoin="round"
      />
      {/* Círculo interno da bússola */}
      <Circle cx="12" cy="9.5" r="2.8" stroke={color} strokeWidth="1.3" />
      {/* Agulha Norte */}
      <Path d="M12 7.2 L13 9.5 L12 9 L11 9.5 Z" fill={color} />
      {/* Agulha Sul */}
      <Path d="M12 11.8 L11 9.5 L12 10 L13 9.5 Z" fill={color} opacity="0.35" />
    </Svg>
  );
}

function IcMoedasRS({ size = 16, color = cores.textoSecundario }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* Moeda traseira */}
      <Ellipse cx="12" cy="16" rx="7.5" ry="2.2" stroke={color} strokeWidth="1.4" />
      <Line x1="4.5"  y1="12.5" x2="4.5"  y2="16" stroke={color} strokeWidth="1.4" />
      <Line x1="19.5" y1="12.5" x2="19.5" y2="16" stroke={color} strokeWidth="1.4" />
      {/* Moeda do meio */}
      <Ellipse cx="12" cy="12.5" rx="7.5" ry="2.2" stroke={color} strokeWidth="1.4" />
      <Line x1="4.5"  y1="9" x2="4.5"  y2="12.5" stroke={color} strokeWidth="1.4" />
      <Line x1="19.5" y1="9" x2="19.5" y2="12.5" stroke={color} strokeWidth="1.4" />
      {/* Moeda frontal */}
      <Ellipse cx="12" cy="9" rx="7.5" ry="2.2" stroke={color} strokeWidth="1.4" />
      {/* Símbolo R$ na moeda frontal — traço vertical + barra */}
      <Line x1="12" y1="7.4" x2="12" y2="10.6" stroke={color} strokeWidth="1.3" strokeLinecap="round" />
      <Path d="M10.5 7.4 Q13.8 7.4 13.8 8.2 Q13.8 9 10.5 9" stroke={color} strokeWidth="1.1" strokeLinecap="round" fill="none" />
      <Line x1="10.5" y1="8.6" x2="13.8" y2="10.2" stroke={color} strokeWidth="1.1" strokeLinecap="round" />
    </Svg>
  );
}

function IcMalaRodinhas({ size = 16, color = cores.textoSecundario }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* Corpo da mala */}
      <Rect x="4" y="7" width="16" height="13" rx="2.5" stroke={color} strokeWidth="1.5" />
      {/* Alça */}
      <Path
        d="M9 7 L9 4.5 Q9 2.5 12 2.5 Q15 2.5 15 4.5 L15 7"
        stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"
      />
      {/* Divisória horizontal (fecho) */}
      <Line x1="4" y1="13.5" x2="20" y2="13.5" stroke={color} strokeWidth="1.3" strokeLinecap="round" />
      {/* Puxador vertical */}
      <Line x1="12" y1="9.5" x2="12" y2="12" stroke={color} strokeWidth="1.3" strokeLinecap="round" />
      {/* Eixo das rodas */}
      <Line x1="7.5" y1="20.5" x2="16.5" y2="20.5" stroke={color} strokeWidth="1.3" strokeLinecap="round" />
      {/* Rodas */}
      <Circle cx="8"  cy="21.5" r="1.1" stroke={color} strokeWidth="1.3" />
      <Circle cx="16" cy="21.5" r="1.1" stroke={color} strokeWidth="1.3" />
    </Svg>
  );
}

// Helper: linha de rótulo com ícone SVG à esquerda
function RotuloIcone({ icone, texto }: { icone: React.ReactNode; texto: string }) {
  return (
    <View style={estilosRotulo.row}>
      {icone}
      <Text style={estilosRotulo.texto}>{texto}</Text>
    </View>
  );
}

const estilosRotulo = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: espacamento.xs,
  },
  texto: {
    fontSize: tipografia.tamanhoPequeno,
    fontWeight: tipografia.pesoMedio,
    color: cores.textoSecundario,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});

interface Props {
  onBuscar: (filtros: FiltrosBusca) => void;
  carregando?: boolean;
}

export default function SmartSearchBar({ onBuscar, carregando = false }: Props) {
  const agora = new Date();
  const [mes, setMes] = useState<number>(agora.getMonth() + 1);
  const [ano, setAno] = useState<number>(agora.getFullYear());
  const [orcamento, setOrcamento] = useState<number>(3000);
  const [modoManual, setModoManual] = useState(false);
  const [inputManual, setInputManual] = useState('');
  const [perfil, setPerfil] = useState<PerfilViajante>('familia');
  const [regiao, setRegiao] = useState<Regiao | undefined>(undefined);
  const monthSheetRef = useRef<MonthBottomSheetRef>(null);

  function ativarModoManual() {
    setModoManual(true);
    setInputManual(String(orcamento));
  }

  function handleInputManual(texto: string) {
    setInputManual(texto);
    const num = parseInt(texto.replace(/\D/g, ''), 10);
    if (!isNaN(num) && num > 0) setOrcamento(num);
  }

  function handleSliderChange(v: number) {
    setOrcamento(v);
    if (modoManual) {
      // slider retornou do modo manual — volta para display
      setModoManual(false);
    }
  }

  function selecionarChipRapido(v: number) {
    setOrcamento(v);
    setModoManual(false);
  }

  function handleBuscar() {
    if (!orcamento || orcamento <= 0) return;

    onBuscar({
      mes,
      orcamento_total: orcamento,
      perfil,
      ...(regiao && { regiao }),
    });
  }

  return (
    <View style={estilos.container}>
      <Text style={estilos.titulo}>Quando e como você quer viajar?</Text>

      {/* Seletor de Mês */}
      <View style={estilos.campo}>
        <RotuloIcone icone={<IcCalendario />} texto="Mês da viagem" />
        <TouchableOpacity
          style={estilos.seletorMes}
          onPress={() => monthSheetRef.current?.present()}
          activeOpacity={0.8}
        >
          <Text style={estilos.seletorMesTexto}>
            {NOMES_MESES[mes - 1]} {ano}
          </Text>
          <Text style={estilos.chevron}>▾</Text>
        </TouchableOpacity>
      </View>

      <MonthBottomSheet
        ref={monthSheetRef}
        mesSelecionado={mes}
        anoSelecionado={ano}
        onSelect={(novoMes, novoAno) => {
          setMes(novoMes);
          setAno(novoAno);
        }}
      />

      {/* Região */}
      <View style={estilos.campo}>
        <RotuloIcone icone={<IcBussolaPin />} texto="Para onde vamos?" />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={estilos.regiaoScroll}
        >
          {REGIOES.map((r) => {
            const ativo = regiao === r.value;
            return (
              <TouchableOpacity
                key={r.value}
                style={[estilos.chipRegiao, ativo && estilos.chipRegiaoAtivo]}
                onPress={() => setRegiao(ativo ? undefined : r.value)}
                activeOpacity={0.75}
              >
                <Text style={estilos.chipRegiaoEmoji}>{r.emoji}</Text>
                <Text style={[estilos.chipRegiaoTexto, ativo && estilos.chipRegiaoTextoAtivo]}>
                  {r.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Orçamento */}
      <View style={estilos.campo}>
        <RotuloIcone icone={<IcMoedasRS />} texto="Orçamento total" />

        {/* Display / Input manual */}
        {modoManual ? (
          <View style={estilos.orcamentoInputWrapper}>
            <Text style={estilos.orcamentoInputPrefixo}>R$</Text>
            <TextInput
              style={estilos.orcamentoInput}
              value={inputManual}
              onChangeText={handleInputManual}
              keyboardType="numeric"
              autoFocus
              selectTextOnFocus
              placeholder="Digite o valor"
              placeholderTextColor={cores.textoMuted}
            />
          </View>
        ) : (
          <View style={estilos.orcamentoDisplay}>
            <Text style={estilos.orcamentoValor}>
              R$ {orcamento.toLocaleString('pt-BR')}
            </Text>
          </View>
        )}

        {/* Slider — value clampado a 10.000; acima disso o manual assume */}
        <Slider
          style={estilos.slider}
          minimumValue={500}
          maximumValue={10000}
          step={500}
          value={Math.min(orcamento, 10000)}
          onValueChange={(v) => {
            handleSliderChange(v);
            if (v === 10000) ativarModoManual();
          }}
          minimumTrackTintColor={cores.secundaria}
          maximumTrackTintColor={cores.borda}
          thumbTintColor={cores.secundaria}
        />
        <View style={estilos.sliderLimites}>
          <Text style={estilos.sliderLimiteTexto}>R$ 500</Text>
          <Text style={estilos.sliderLimiteTexto}>R$ 10.000+</Text>
        </View>

        {/* Chips rápidos + chip manual */}
        <View style={estilos.atalhoOrcamento}>
          {[1000, 2000, 3000, 5000].map(v => (
            <TouchableOpacity
              key={v}
              style={[
                estilos.chipOrcamento,
                !modoManual && orcamento === v && estilos.chipOrcamentoAtivo,
              ]}
              onPress={() => selecionarChipRapido(v)}
            >
              <Text style={[
                estilos.chipOrcamentoTexto,
                !modoManual && orcamento === v && estilos.chipOrcamentoTextoAtivo,
              ]}>
                R$ {v.toLocaleString('pt-BR')}
              </Text>
            </TouchableOpacity>
          ))}

          {/* Chip "+ Outro" */}
          <TouchableOpacity
            style={[estilos.chipOrcamento, estilos.chipOutro, modoManual && estilos.chipOrcamentoAtivo]}
            onPress={ativarModoManual}
          >
            <Text style={[estilos.chipOrcamentoTexto, modoManual && estilos.chipOrcamentoTextoAtivo]}>
              + Outro
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Perfil do Viajante */}
      <View style={estilos.campo}>
        <RotuloIcone icone={<IcMalaRodinhas />} texto="Perfil do viajante" />
        <View style={estilos.gradePerfilContainer}>
          {PERFIS.map((p) => {
            const ativo = p.value === perfil;
            return (
              <TouchableOpacity
                key={p.value}
                style={[estilos.cardPerfil, ativo && estilos.cardPerfilAtivo]}
                onPress={() => setPerfil(p.value)}
                activeOpacity={0.75}
              >
                <View style={[estilos.cardIconeWrapper, ativo && estilos.cardIconeWrapperAtivo]}>
                  <MaterialCommunityIcons
                    name={p.icon}
                    size={26}
                    color={ativo ? cores.secundaria : cores.textoSecundario}
                  />
                </View>
                <Text style={[estilos.cardPerfilTitulo, ativo && estilos.cardPerfilTituloAtivo]}>
                  {p.label}
                </Text>
                <Text style={estilos.cardPerfilDescricao} numberOfLines={2}>
                  {p.descricao}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Botão Buscar */}
      <TouchableOpacity
        style={[estilos.botaoBuscarWrapper, carregando && estilos.botaoBuscarDesabilitado]}
        onPress={handleBuscar}
        disabled={carregando}
        activeOpacity={0.85}
      >
        <LinearGradient
          colors={['#FF8C55', '#FF6B35', '#E8521A']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={estilos.botaoBuscar}
        >
          {carregando ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <View style={estilos.botaoConteudo}>
              <IconeBussola size={20} color="#FFF" />
              <Text style={estilos.textoBotao}>Encontrar Destinos</Text>
            </View>
          )}
        </LinearGradient>
      </TouchableOpacity>

      <Text style={estilos.notaZeroFriction}>
        Sem cadastro necessário para explorar
      </Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  container: {
    backgroundColor: cores.fundoCard,
    borderRadius: bordas.raioGrande,
    padding: espacamento.lg,
    ...sombras.card,
  },
  titulo: {
    fontSize: tipografia.tamanhoSubtitulo,
    fontWeight: tipografia.pesoBold,
    color: cores.texto,
    marginBottom: espacamento.lg,
    textAlign: 'center',
  },
  campo: {
    marginBottom: espacamento.md,
  },
  rotulo: {
    fontSize: tipografia.tamanhoPequeno,
    fontWeight: tipografia.pesoMedio,
    color: cores.textoSecundario,
    marginBottom: espacamento.xs,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  seletorMes: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1.5,
    borderColor: cores.borda,
    borderRadius: bordas.raioMedio,
    paddingHorizontal: espacamento.md,
    paddingVertical: espacamento.md,
    backgroundColor: cores.fundoCard,
  },
  seletorMesTexto: {
    fontSize: tipografia.tamanhoCorpo,
    color: cores.texto,
    fontWeight: tipografia.pesoMedio,
    letterSpacing: 0.2,
  },
  orcamentoDisplay: {
    alignItems: 'center',
    paddingVertical: espacamento.sm,
    marginBottom: espacamento.xs,
  },
  orcamentoValor: {
    fontSize: 28,
    fontWeight: tipografia.pesoBold,
    color: cores.texto,
    letterSpacing: 0.5,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  sliderLimites: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: -4,
    marginBottom: espacamento.sm,
  },
  sliderLimiteTexto: {
    fontSize: tipografia.tamanhoBadge,
    color: cores.textoMuted,
  },
  atalhoOrcamento: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: espacamento.xs,
    marginTop: espacamento.sm,
  },
  chipOrcamento: {
    paddingHorizontal: espacamento.sm,
    paddingVertical: 4,
    borderRadius: bordas.raioCirculo,
    borderWidth: 1.5,
    borderColor: cores.borda,
  },
  chipOrcamentoAtivo: {
    borderColor: cores.secundaria,
    backgroundColor: cores.secundaria,
  },
  chipOrcamentoTexto: {
    fontSize: tipografia.tamanhoBadge,
    color: cores.textoSecundario,
    fontWeight: tipografia.pesoMedio,
  },
  chipOrcamentoTextoAtivo: {
    color: '#FFF',
  },
  chipOutro: {
    borderStyle: 'dashed',
  },
  orcamentoInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: cores.secundaria,
    borderRadius: bordas.raioMedio,
    paddingHorizontal: espacamento.md,
    paddingVertical: 6,
    marginBottom: espacamento.xs,
    backgroundColor: cores.secundaria + '08',
  },
  orcamentoInputPrefixo: {
    fontSize: 22,
    fontWeight: tipografia.pesoBold,
    color: cores.textoSecundario,
    marginRight: 6,
  },
  orcamentoInput: {
    fontSize: 28,
    fontWeight: tipografia.pesoBold,
    color: cores.texto,
    minWidth: 120,
    textAlign: 'center',
    padding: 0,
  },
  gradePerfilContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: espacamento.sm,
  },
  cardPerfil: {
    width: '47.5%',
    backgroundColor: cores.fundo,
    borderRadius: bordas.raioGrande,
    borderWidth: 1.5,
    borderColor: cores.borda,
    padding: espacamento.md,
    alignItems: 'flex-start',
    gap: 6,
  },
  cardPerfilAtivo: {
    borderColor: cores.secundaria,
    backgroundColor: cores.fundoCard,
    shadowColor: cores.secundaria,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4,
  },
  cardIconeWrapper: {
    width: 44,
    height: 44,
    borderRadius: bordas.raioMedio,
    backgroundColor: cores.borda,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  cardIconeWrapperAtivo: {
    backgroundColor: cores.secundaria + '18',
  },
  cardPerfilTitulo: {
    fontSize: tipografia.tamanhoCorpo,
    fontWeight: tipografia.pesoBold,
    color: cores.textoSecundario,
  },
  cardPerfilTituloAtivo: {
    color: cores.texto,
  },
  cardPerfilDescricao: {
    fontSize: tipografia.tamanhoBadge,
    color: cores.textoMuted,
    lineHeight: 15,
  },
  regiaoScroll: {
    flexDirection: 'row',
    gap: espacamento.sm,
    paddingVertical: 2,
  },
  chipRegiao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: espacamento.md,
    paddingVertical: 8,
    borderRadius: bordas.raioCirculo,
    borderWidth: 1.5,
    borderColor: cores.borda,
    backgroundColor: cores.fundo,
  },
  chipRegiaoAtivo: {
    borderColor: cores.secundaria,
    backgroundColor: cores.secundaria + '18',
  },
  chipRegiaoEmoji: {
    fontSize: 14,
  },
  chipRegiaoTexto: {
    fontSize: tipografia.tamanhoPequeno,
    fontWeight: tipografia.pesoMedio,
    color: cores.textoSecundario,
  },
  chipRegiaoTextoAtivo: {
    color: cores.secundaria,
    fontWeight: tipografia.pesoBold,
  },
  botaoBuscarWrapper: {
    marginTop: espacamento.sm,
    borderRadius: bordas.raioMedio,
    shadowColor: cores.secundaria,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 14,
    elevation: 8,
  },
  botaoBuscar: {
    borderRadius: bordas.raioMedio,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botaoBuscarDesabilitado: {
    opacity: 0.6,
  },
  botaoConteudo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  textoBotao: {
    color: '#FFF',
    fontSize: tipografia.tamanhoCorpo,
    fontWeight: tipografia.pesoBold,
    letterSpacing: 0.6,
  },
  notaZeroFriction: {
    textAlign: 'center',
    fontSize: tipografia.tamanhoBadge,
    color: cores.textoMuted,
    marginTop: espacamento.sm,
  },
});
