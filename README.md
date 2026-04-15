# Planner Viagens BR

App mobile de planejamento de viagens inteligente focado em **Sazonalidade**, **Custo Real** e **Segurança**.

> **Diferencial:** Não apenas *onde ir*, mas *quando ir com base no bolso e na segurança.*

---

## Stack

| Camada | Tecnologia |
|--------|-----------|
| Mobile | React Native (Expo SDK 51) |
| Linguagem | TypeScript |
| Banco de dados | **Azure SQL Database** |
| API Layer | Azure Functions (HTTP Triggers) |
| Mapas | react-native-maps (Google Maps Provider) |
| Navegação | React Navigation v6 (Bottom Tabs) |

---

## Arquitetura

```
App (React Native/Expo)
    │
    ├── src/services/apiClient.ts   ← Todas as chamadas HTTP
    │         │
    │         ▼
    │   Azure Functions API          ← Nenhuma credencial SQL no app
    │         │
    │         ▼
    │   Azure SQL Database
    │
    ├── src/screens/
    │   ├── ExploreScreen    (Aba 1 — Temporadas)
    │   ├── MapScreen        (Aba 2 — Mapa de Risco)
    │   └── PlanningScreen   (Aba 3 — Calculadora de Rota)
    │
    └── src/database/schema.sql  ← Schema para Azure SQL
```

---

## Setup

### 1. Instalar dependências

```bash
cd TravelPlannerApp
npm install
```

### 2. Configurar variáveis de ambiente

```bash
cp .env.example .env
# Edite .env com suas chaves Azure e Google Maps
```

### 3. Banco Azure SQL

Execute o arquivo `src/database/schema.sql` no seu Azure SQL Database:

```bash
# Via Azure CLI
az sql db import --resource-group <rg> --server <server> --name planner_viagens ...

# Ou use o Azure Data Studio / SSMS para executar o schema.sql
```

### 4. Rodar o projeto

```bash
npx expo start
# Android: npx expo start --android
# iOS: npx expo start --ios
```

---

## Estrutura de Pastas

```
src/
├── components/
│   ├── SearchBar/SmartSearchBar.tsx   # Busca: Mês + Orçamento + Perfil
│   ├── MapView/
│   │   ├── MapContainer.tsx           # Mapa principal
│   │   ├── RiskLayer.tsx              # Polígonos de risco
│   │   └── LogisticaMarkers.tsx       # POIs: supermercado, farmácia, lavanderia...
│   └── Cards/DestinationCard.tsx      # Card de resultado de busca
├── screens/
│   ├── ExploreScreen.tsx              # Aba 1: Explorar Temporadas
│   ├── MapScreen.tsx                  # Aba 2: Mapa de Custos/Risco
│   └── PlanningScreen.tsx             # Aba 3: Meu Planejamento
├── services/
│   ├── apiClient.ts                   # Cliente HTTP para Azure
│   ├── destinosService.ts             # Engine de Sazonalidade
│   ├── calculadoraCusto.ts            # Custo de rota + pedágios (padrão ANTT)
│   └── mapaService.ts                 # Zonas de risco + POIs
├── data/                              # Mocks JSON (fallback offline)
│   ├── destinos.json
│   ├── dados_sazonais.json
│   └── pedagios_mock.json
├── database/
│   └── schema.sql                     # Schema Azure SQL (PT-BR)
├── navigation/TabNavigator.tsx
├── theme/index.ts
└── types/index.ts
```

---

## Tabelas do Banco (Azure SQL — todas em PT-BR)

| Tabela | Descrição |
|--------|-----------|
| `destinos` | Cidades/destinos brasileiros |
| `dados_sazonais` | Clima × Preço × Eventos por mês |
| `pontos_logistica` | Supermercados, lavanderias, farmácias... |
| `pedagios` | Praças de pedágio com tarifas por eixo (ANTT) |
| `zonas_risco` | Polígonos de áreas de atenção |
| `perfis_usuario` | Perfil local (login opcional) |
| `roteiros_salvos` | Roteiros (requer login para sincronizar) |
| `cache_rotas` | Cache de cálculos de rota |

---

## Filosofia Zero Friction

- Toda navegação e busca funciona **sem login**
- Login é solicitado **somente** ao tentar salvar um roteiro favorito
- Dados mock JSON funcionam como fallback se a API Azure estiver offline
