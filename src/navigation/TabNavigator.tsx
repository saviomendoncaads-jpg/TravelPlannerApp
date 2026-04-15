import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Svg, { Circle, Path, Line, Rect, Polyline } from 'react-native-svg';
import ExploreScreen  from '../screens/ExploreScreen';
import MapScreen      from '../screens/MapScreen';
import PlanningScreen from '../screens/PlanningScreen';
import { cores, tipografia, bordas } from '../theme';

const Tab = createBottomTabNavigator();

const COR_ATIVO   = cores.secundaria; // #FF6B35
const COR_INATIVO = '#B0B7C3';
const STROKE      = 1.6;

// ── Ícones SVG outline fino e uniforme ─────────────────────────

function IcGlobo({ color }: { color: string }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="9.5" stroke={color} strokeWidth={STROKE} />
      {/* meridianos */}
      <Path d="M12 2.5 C8.5 7 8.5 17 12 21.5" stroke={color} strokeWidth={STROKE} strokeLinecap="round" />
      <Path d="M12 2.5 C15.5 7 15.5 17 12 21.5" stroke={color} strokeWidth={STROKE} strokeLinecap="round" />
      {/* paralelo */}
      <Line x1="2.5" y1="12" x2="21.5" y2="12" stroke={color} strokeWidth={STROKE} strokeLinecap="round" />
      {/* paralelo superior */}
      <Path d="M4.5 7.5 Q12 5.5 19.5 7.5" stroke={color} strokeWidth={STROKE} strokeLinecap="round" fill="none" />
      {/* paralelo inferior */}
      <Path d="M4.5 16.5 Q12 18.5 19.5 16.5" stroke={color} strokeWidth={STROKE} strokeLinecap="round" fill="none" />
    </Svg>
  );
}

function IcMapa({ color }: { color: string }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
      {/* mapa dobrado */}
      <Path
        d="M9 4 L3 7 L3 20 L9 17 L15 20 L21 17 L21 4 L15 7 Z"
        stroke={color} strokeWidth={STROKE} strokeLinejoin="round" strokeLinecap="round"
      />
      <Line x1="9" y1="4" x2="9" y2="17" stroke={color} strokeWidth={STROKE} strokeLinecap="round" />
      <Line x1="15" y1="7" x2="15" y2="20" stroke={color} strokeWidth={STROKE} strokeLinecap="round" />
      {/* pino de risco */}
      <Circle cx="12" cy="11" r="1.4" stroke={color} strokeWidth={STROKE} />
    </Svg>
  );
}

function IcMaleta({ color }: { color: string }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
      {/* corpo */}
      <Rect x="2.5" y="9" width="19" height="12" rx="2.5" stroke={color} strokeWidth={STROKE} />
      {/* alça */}
      <Path d="M8 9 L8 6.5 C8 5.1 9.1 4 10.5 4 L13.5 4 C14.9 4 16 5.1 16 6.5 L16 9"
        stroke={color} strokeWidth={STROKE} strokeLinecap="round" />
      {/* divisória central */}
      <Line x1="12" y1="9" x2="12" y2="21" stroke={color} strokeWidth={STROKE} strokeLinecap="round" />
      {/* fecho */}
      <Line x1="2.5" y1="14" x2="21.5" y2="14" stroke={color} strokeWidth={STROKE} strokeLinecap="round" />
    </Svg>
  );
}

function IcPerfil({ color }: { color: string }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none">
      {/* círculo exterior */}
      <Circle cx="12" cy="12" r="9.5" stroke={color} strokeWidth={STROKE} />
      {/* cabeça */}
      <Circle cx="12" cy="9.5" r="3" stroke={color} strokeWidth={STROKE} />
      {/* ombros */}
      <Path d="M5.5 20 C5.5 16.5 8.5 14 12 14 C15.5 14 18.5 16.5 18.5 20"
        stroke={color} strokeWidth={STROKE} strokeLinecap="round" />
    </Svg>
  );
}

// ── Tab item ───────────────────────────────────────────────────

interface TabItemProps {
  icon: React.ReactNode;
  label: string;
  focused: boolean;
}

function TabItem({ icon, label, focused }: TabItemProps) {
  return (
    <View style={estilos.tabItem}>
      <View style={[estilos.iconePill, focused && estilos.iconePillAtivo]}>
        {icon}
      </View>
      {focused && (
        <Text style={estilos.tabLabel}>{label}</Text>
      )}
    </View>
  );
}

// ── Navigator ──────────────────────────────────────────────────

export default function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: estilos.tabBar,
      }}
    >
      <Tab.Screen
        name="Explorar"
        component={ExploreScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabItem
              icon={<IcGlobo color={focused ? COR_ATIVO : COR_INATIVO} />}
              label="Temporadas"
              focused={focused}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Mapa"
        component={MapScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabItem
              icon={<IcMapa color={focused ? COR_ATIVO : COR_INATIVO} />}
              label="Mapa/Risco"
              focused={focused}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Planejamento"
        component={PlanningScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabItem
              icon={<IcMaleta color={focused ? COR_ATIVO : COR_INATIVO} />}
              label="Planejar"
              focused={focused}
            />
          ),
        }}
      />
      <Tab.Screen
        name="Perfil"
        component={PlanningScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabItem
              icon={<IcPerfil color={focused ? COR_ATIVO : COR_INATIVO} />}
              label="Perfil"
              focused={focused}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

// ── Estilos ────────────────────────────────────────────────────

const estilos = StyleSheet.create({
  tabBar: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 0,
    height: Platform.OS === 'ios' ? 80 : 68,
    paddingBottom: Platform.OS === 'ios' ? 20 : 8,
    paddingTop: 8,
    // sombra superior
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 16,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  iconePill: {
    width: 44,
    height: 36,
    borderRadius: bordas.raioCirculo,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconePillAtivo: {
    backgroundColor: COR_ATIVO + '18', // laranja 10% opacidade
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: tipografia.pesoBold,
    color: COR_ATIVO,
    letterSpacing: 0.2,
  },
});
