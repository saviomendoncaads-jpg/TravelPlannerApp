import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import { cores, espacamento, tipografia, bordas, sombras } from '../theme';
import { calcularRota, formatarMoeda, MULTIPLICADOR_EIXO } from '../services/calculadoraCusto';
import { CategoriaVeiculo, CalculoRota } from '../types';

// ============================================================
// Aba 3: Meu Planejamento
// Calculadora de rota + custo + pedágios
// Login apenas para SALVAR roteiro
// ============================================================

const CATEGORIAS: { value: CategoriaVeiculo; label: string; emoji: string }[] = [
  { value: 'moto',       label: 'Moto',        emoji: '🏍️' },
  { value: 'carro',      label: 'Carro',       emoji: '🚗' },
  { value: 'camionete',  label: 'Camionete',   emoji: '🛻' },
  { value: 'van',        label: 'Van',         emoji: '🚐' },
  { value: 'onibus',     label: 'Ônibus',      emoji: '🚌' },
];

export default function PlanningScreen() {
  const [origem, setOrigem] = useState('');
  const [destino, setDestino] = useState('');
  const [categoria, setCategoria] = useState<CategoriaVeiculo>('carro');
  const [consumo, setConsumo] = useState('12');
  const [usaTag, setUsaTag] = useState(false);
  const [resultado, setResultado] = useState<CalculoRota | null>(null);
  const [carregando, setCarregando] = useState(false);

  async function handleCalcular() {
    if (!origem.trim() || !destino.trim()) {
      Alert.alert('Atenção', 'Informe a cidade de origem e destino.');
      return;
    }
    setCarregando(true);
    const res = await calcularRota({
      origem:               origem.trim(),
      destino:              destino.trim(),
      categoria_veiculo:    categoria,
      consumo_km_l:         parseFloat(consumo) || 12,
      usa_tag:              usaTag,
    });
    setResultado(res);
    setCarregando(false);
  }

  function handleSalvar() {
    // Login obrigatório APENAS aqui
    Alert.alert(
      'Salvar Roteiro',
      'Para salvar e sincronizar seu roteiro, faça login ou crie uma conta gratuita.',
      [
        { text: 'Agora não', style: 'cancel' },
        { text: 'Entrar / Cadastrar', onPress: () => { /* TODO: nav para AuthScreen */ } },
      ]
    );
  }

  return (
    <SafeAreaView style={estilos.safeArea}>
      <ScrollView
        style={estilos.scroll}
        contentContainerStyle={estilos.conteudo}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={estilos.titulo}>Calculadora de Rota</Text>
        <Text style={estilos.subtitulo}>Combustível + Pedágios por categoria de veículo</Text>

        {/* Origem / Destino */}
        <View style={estilos.card}>
          <Text style={estilos.rotulo}>Origem</Text>
          <TextInput
            style={estilos.input}
            value={origem}
            onChangeText={setOrigem}
            placeholder="Ex: São Paulo, SP"
            placeholderTextColor={cores.textoMuted}
          />
          <Text style={[estilos.rotulo, { marginTop: espacamento.sm }]}>Destino</Text>
          <TextInput
            style={estilos.input}
            value={destino}
            onChangeText={setDestino}
            placeholder="Ex: Florianópolis, SC"
            placeholderTextColor={cores.textoMuted}
          />
        </View>

        {/* Veículo */}
        <View style={estilos.card}>
          <Text style={estilos.rotulo}>Tipo de Veículo</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: espacamento.sm }}>
            {CATEGORIAS.map(c => (
              <TouchableOpacity
                key={c.value}
                style={[estilos.chipVeiculo, categoria === c.value && estilos.chipVeiculoAtivo]}
                onPress={() => setCategoria(c.value)}
              >
                <Text style={estilos.chipVeiculoEmoji}>{c.emoji}</Text>
                <Text style={[estilos.chipVeiculoTexto, categoria === c.value && { color: '#FFF' }]}>
                  {c.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <View style={estilos.row}>
            <View style={{ flex: 1 }}>
              <Text style={estilos.rotulo}>Consumo (km/L)</Text>
              <TextInput
                style={estilos.input}
                value={consumo}
                onChangeText={setConsumo}
                keyboardType="numeric"
                placeholder="12"
                placeholderTextColor={cores.textoMuted}
              />
            </View>
            <TouchableOpacity
              style={[estilos.tagToggle, usaTag && estilos.tagToggleAtivo]}
              onPress={() => setUsaTag(!usaTag)}
            >
              <Text style={estilos.tagToggleEmoji}>🏷️</Text>
              <Text style={[estilos.tagToggleTexto, usaTag && { color: '#FFF' }]}>
                {usaTag ? 'Com tag' : 'Sem tag'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Botão Calcular */}
        <TouchableOpacity
          style={[estilos.botao, carregando && { opacity: 0.6 }]}
          onPress={handleCalcular}
          disabled={carregando}
        >
          <Text style={estilos.botaoTexto}>
            {carregando ? 'Calculando...' : '⚡  Calcular Custo Total'}
          </Text>
        </TouchableOpacity>

        {/* Resultado */}
        {resultado && (
          <View style={estilos.resultado}>
            <Text style={estilos.resultadoTitulo}>
              {resultado.origem} → {resultado.destino}
            </Text>

            <View style={estilos.resultadoGrid}>
              <View style={estilos.resultadoItem}>
                <Text style={estilos.resultadoValor}>{resultado.distancia_km} km</Text>
                <Text style={estilos.resultadoLabel}>Distância</Text>
              </View>
              <View style={estilos.resultadoItem}>
                <Text style={estilos.resultadoValor}>
                  {Math.floor(resultado.tempo_estimado_min / 60)}h{resultado.tempo_estimado_min % 60}min
                </Text>
                <Text style={estilos.resultadoLabel}>Tempo est.</Text>
              </View>
            </View>

            <View style={estilos.custosDetalhe}>
              <View style={estilos.linhaDetalhe}>
                <Text style={estilos.linhaLabel}>⛽ Combustível ({resultado.detalhamento.litros_necessarios}L)</Text>
                <Text style={estilos.linhaValor}>{formatarMoeda(resultado.custo_combustivel)}</Text>
              </View>
              <View style={estilos.linhaDetalhe}>
                <Text style={estilos.linhaLabel}>🛣️ Pedágios ({resultado.pedagios.length} praças)</Text>
                <Text style={estilos.linhaValor}>{formatarMoeda(resultado.custo_pedagio_total)}</Text>
              </View>
              <View style={[estilos.linhaDetalhe, estilos.linhaTotalBorder]}>
                <Text style={[estilos.linhaLabel, { fontWeight: tipografia.pesoBold, color: cores.texto }]}>
                  Total
                </Text>
                <Text style={[estilos.linhaValor, { fontSize: 20, color: cores.secundaria }]}>
                  {formatarMoeda(resultado.custo_total)}
                </Text>
              </View>
            </View>

            {/* Salvar — só aqui pede login */}
            <TouchableOpacity style={estilos.botaoSalvar} onPress={handleSalvar}>
              <Text style={estilos.botaoSalvarTexto}>💾  Salvar este Roteiro</Text>
            </TouchableOpacity>
            <Text style={estilos.notaLogin}>Login necessário apenas para salvar</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: cores.fundo },
  scroll: { flex: 1 },
  conteudo: { padding: espacamento.md, paddingBottom: espacamento.xxl },
  titulo: {
    fontSize: tipografia.tamanhoTitulo,
    fontWeight: tipografia.pesoBold,
    color: cores.texto,
    marginBottom: 4,
  },
  subtitulo: {
    fontSize: tipografia.tamanhoPequeno,
    color: cores.textoSecundario,
    marginBottom: espacamento.lg,
  },
  card: {
    backgroundColor: cores.fundoCard,
    borderRadius: bordas.raioGrande,
    padding: espacamento.lg,
    marginBottom: espacamento.md,
    ...sombras.card,
  },
  rotulo: {
    fontSize: tipografia.tamanhoBadge,
    fontWeight: tipografia.pesoMedio,
    color: cores.textoSecundario,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1.5,
    borderColor: cores.borda,
    borderRadius: bordas.raioMedio,
    paddingHorizontal: espacamento.md,
    paddingVertical: 10,
    fontSize: tipografia.tamanhoCorpo,
    color: cores.texto,
  },
  row: {
    flexDirection: 'row',
    gap: espacamento.md,
    alignItems: 'flex-end',
  },
  chipVeiculo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: espacamento.md,
    paddingVertical: 8,
    borderRadius: bordas.raioCirculo,
    borderWidth: 1.5,
    borderColor: cores.borda,
    marginRight: espacamento.sm,
    backgroundColor: cores.fundo,
  },
  chipVeiculoAtivo: {
    backgroundColor: cores.primaria,
    borderColor: cores.primaria,
  },
  chipVeiculoEmoji: { fontSize: 18 },
  chipVeiculoTexto: {
    fontSize: tipografia.tamanhoPequeno,
    color: cores.textoSecundario,
    fontWeight: tipografia.pesoMedio,
  },
  tagToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: espacamento.md,
    paddingVertical: 10,
    borderRadius: bordas.raioMedio,
    borderWidth: 1.5,
    borderColor: cores.borda,
    marginTop: 22,
  },
  tagToggleAtivo: {
    backgroundColor: cores.acento,
    borderColor: cores.acento,
  },
  tagToggleEmoji: { fontSize: 18 },
  tagToggleTexto: {
    fontSize: tipografia.tamanhoPequeno,
    color: cores.textoSecundario,
    fontWeight: tipografia.pesoMedio,
  },
  botao: {
    backgroundColor: cores.secundaria,
    borderRadius: bordas.raioMedio,
    paddingVertical: espacamento.md,
    alignItems: 'center',
    marginBottom: espacamento.lg,
    ...sombras.card,
  },
  botaoTexto: {
    color: '#FFF',
    fontWeight: tipografia.pesoBold,
    fontSize: tipografia.tamanhoCorpo,
  },
  resultado: {
    backgroundColor: cores.fundoCard,
    borderRadius: bordas.raioGrande,
    padding: espacamento.lg,
    ...sombras.card,
  },
  resultadoTitulo: {
    fontSize: tipografia.tamanhoCorpo,
    fontWeight: tipografia.pesoBold,
    color: cores.texto,
    marginBottom: espacamento.md,
    textAlign: 'center',
  },
  resultadoGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: espacamento.md,
  },
  resultadoItem: { alignItems: 'center' },
  resultadoValor: {
    fontSize: tipografia.tamanhoSubtitulo,
    fontWeight: tipografia.pesoBold,
    color: cores.primaria,
  },
  resultadoLabel: {
    fontSize: tipografia.tamanhoBadge,
    color: cores.textoSecundario,
  },
  custosDetalhe: {
    backgroundColor: cores.fundo,
    borderRadius: bordas.raioMedio,
    padding: espacamento.md,
    marginBottom: espacamento.md,
  },
  linhaDetalhe: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  linhaTotalBorder: {
    borderTopWidth: 1,
    borderTopColor: cores.borda,
    marginTop: 4,
    paddingTop: 10,
  },
  linhaLabel: {
    fontSize: tipografia.tamanhoPequeno,
    color: cores.textoSecundario,
  },
  linhaValor: {
    fontSize: tipografia.tamanhoCorpo,
    fontWeight: tipografia.pesoBold,
    color: cores.texto,
  },
  botaoSalvar: {
    backgroundColor: cores.primaria,
    borderRadius: bordas.raioMedio,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 6,
  },
  botaoSalvarTexto: {
    color: '#FFF',
    fontWeight: tipografia.pesoBold,
    fontSize: tipografia.tamanhoCorpo,
  },
  notaLogin: {
    textAlign: 'center',
    fontSize: tipografia.tamanhoBadge,
    color: cores.textoMuted,
  },
});
