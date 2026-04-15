import { ResultadoBusca } from '../services/destinosService';

export type RootStackParamList = {
  Main:               undefined;
  DestinationDetails: { resultado: ResultadoBusca };
};
