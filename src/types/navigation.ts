import type { Category } from './index';

export type RootStackParamList = {
  Main: undefined;
  SearchResults: { category?: Category; query?: string };
  ItemDetail: { itemId: string };
  ReportPrice: { itemId?: string } | undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Alerts: undefined;
  Savings: undefined;
  Settings: undefined;
};
