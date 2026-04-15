import React, {
  forwardRef,
  useCallback,
  useImperativeHandle,
  useMemo,
  useRef,
} from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
  BottomSheetModal,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import { bordas, cores, espacamento, tipografia } from '../../theme';

const NOMES_MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

const MESES_FUTUROS = 24;

export interface MonthBottomSheetRef {
  present: () => void;
  dismiss: () => void;
}

interface Props {
  mesSelecionado: number;
  anoSelecionado: number;
  onSelect: (mes: number, ano: number) => void;
}

interface OpcaoMes {
  mes: number;
  ano: number;
  label: string;
  key: string;
}

const MonthBottomSheet = forwardRef<MonthBottomSheetRef, Props>(
  ({ mesSelecionado, anoSelecionado, onSelect }, ref) => {
    const sheetRef = useRef<BottomSheetModal>(null);
    const snapPoints = useMemo(() => ['60%', '85%'], []);

    useImperativeHandle(ref, () => ({
      present: () => sheetRef.current?.present(),
      dismiss: () => sheetRef.current?.dismiss(),
    }));

    const opcoes = useMemo<OpcaoMes[]>(() => {
      const agora = new Date();
      const lista: OpcaoMes[] = [];
      for (let i = 0; i < MESES_FUTUROS; i++) {
        const data = new Date(agora.getFullYear(), agora.getMonth() + i, 1);
        const mes = data.getMonth() + 1;
        const ano = data.getFullYear();
        lista.push({
          mes,
          ano,
          label: `${NOMES_MESES[data.getMonth()]} ${ano}`,
          key: `${ano}-${mes}`,
        });
      }
      return lista;
    }, []);

    const renderBackdrop = useCallback(
      (props: BottomSheetBackdropProps) => (
        <BottomSheetBackdrop
          {...props}
          appearsOnIndex={0}
          disappearsOnIndex={-1}
          opacity={0.4}
        />
      ),
      [],
    );

    const handleSelect = useCallback(
      (mes: number, ano: number) => {
        onSelect(mes, ano);
        sheetRef.current?.dismiss();
      },
      [onSelect],
    );

    return (
      <BottomSheetModal
        ref={sheetRef}
        snapPoints={snapPoints}
        backdropComponent={renderBackdrop}
        handleIndicatorStyle={estilos.indicador}
        backgroundStyle={estilos.fundo}
      >
        <View style={estilos.cabecalho}>
          <Text style={estilos.titulo}>Selecionar Mês</Text>
          <Text style={estilos.subtitulo}>
            Escolha o mês e ano da sua viagem
          </Text>
        </View>

        <BottomSheetScrollView
          contentContainerStyle={estilos.listaConteudo}
          showsVerticalScrollIndicator={false}
        >
          {opcoes.map((opcao) => {
            const selecionado =
              opcao.mes === mesSelecionado && opcao.ano === anoSelecionado;
            return (
              <TouchableOpacity
                key={opcao.key}
                style={[estilos.item, selecionado && estilos.itemSelecionado]}
                activeOpacity={0.7}
                onPress={() => handleSelect(opcao.mes, opcao.ano)}
              >
                <Text
                  style={[
                    estilos.itemTexto,
                    selecionado && estilos.itemTextoSelecionado,
                  ]}
                >
                  {opcao.label}
                </Text>
                {selecionado && <Text style={estilos.check}>✓</Text>}
              </TouchableOpacity>
            );
          })}
        </BottomSheetScrollView>
      </BottomSheetModal>
    );
  },
);

MonthBottomSheet.displayName = 'MonthBottomSheet';

export default MonthBottomSheet;

const estilos = StyleSheet.create({
  fundo: {
    backgroundColor: cores.fundoCard,
    borderTopLeftRadius: bordas.raioGrande,
    borderTopRightRadius: bordas.raioGrande,
  },
  indicador: {
    backgroundColor: cores.borda,
    width: 40,
    height: 4,
  },
  cabecalho: {
    paddingHorizontal: espacamento.lg,
    paddingBottom: espacamento.md,
    borderBottomWidth: 1,
    borderBottomColor: cores.borda,
  },
  titulo: {
    fontSize: tipografia.tamanhoTitulo,
    fontWeight: tipografia.pesoBold,
    color: cores.texto,
    letterSpacing: 0.3,
  },
  subtitulo: {
    fontSize: tipografia.tamanhoPequeno,
    color: cores.textoSecundario,
    marginTop: 4,
  },
  listaConteudo: {
    paddingVertical: espacamento.sm,
    paddingHorizontal: espacamento.md,
    paddingBottom: espacamento.xl,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: espacamento.md,
    paddingHorizontal: espacamento.md,
    borderRadius: bordas.raioMedio,
    marginVertical: 2,
  },
  itemSelecionado: {
    backgroundColor: cores.secundaria + '15',
  },
  itemTexto: {
    fontSize: tipografia.tamanhoCorpo,
    color: cores.texto,
    fontWeight: tipografia.pesoNormal,
    letterSpacing: 0.2,
  },
  itemTextoSelecionado: {
    color: cores.secundaria,
    fontWeight: tipografia.pesoMedio,
  },
  check: {
    fontSize: 18,
    color: cores.secundaria,
    fontWeight: tipografia.pesoBold,
  },
});
