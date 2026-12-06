export type Category = 'groceries' | 'gas' | 'haircuts' | 'food';
export type StoreType = 'grocery_store' | 'gas_station' | 'salon_barber' | 'restaurant';

export interface Store {
  id: string;
  name: string;
  category: Category;
  storeType: StoreType;
  address: string;
  lat: number;
  lng: number;
}

export interface Item {
  id: string;
  name: string;
  category: Category;
  unit: string;
  aliases?: string[];
}

export interface PriceReport {
  id: string;
  itemId: string;
  storeId: string;
  price: number;
  userId: string;
  timestamp: string;
}

export interface Alert {
  id: string;
  itemId: string;
  targetPrice: number;
  radiusMiles: number;
  enabled: boolean;
}

export interface UserSettings {
  radiusMiles: number;
  mpg: number;
  maxAlertsPerDay: number;
  quietHoursStart: string;
  quietHoursEnd: string;
}

export interface Budget {
  weeklyGroceries: number;
  weeklyGas: number;
}
