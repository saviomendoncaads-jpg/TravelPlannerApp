export const cores = {
  primaria: '#1A1F3C',       // Azul marinho profundo
  secundaria: '#FF6B35',     // Laranja vibrante (CTA)
  acento: '#00C9A7',         // Verde-água (sucesso/baixo risco)
  fundo: '#F4F6FA',
  fundoCard: '#FFFFFF',
  texto: '#1A1F3C',
  textoSecundario: '#6B7280',
  textoMuted: '#9CA3AF',
  borda: '#E5E7EB',

  // Risco
  riscoLow: '#22C55E',
  riscoMedio: '#F59E0B',
  riscoAlto: '#EF4444',
  riscoCritico: '#7C3AED',

  // Temporadas
  temporadaBaixa: '#22C55E',
  temporadaMedia: '#3B82F6',
  temporadaAlta: '#F59E0B',
  temporadaAltissima: '#EF4444',

  // Tab bar
  tabAtiva: '#FF6B35',
  tabInativa: '#9CA3AF',
};

export const espacamento = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const tipografia = {
  tamanhoTitulo: 22,
  tamanhoSubtitulo: 18,
  tamanhoCorpo: 15,
  tamanhoPequeno: 13,
  tamanhoBadge: 11,
  pesoNormal: '400' as const,
  pesoMedio: '500' as const,
  pesoBold: '700' as const,
};

export const bordas = {
  raioSmall: 8,
  raioMedio: 12,
  raioGrande: 20,
  raioCirculo: 999,
};

export const sombras = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  modal: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
};
