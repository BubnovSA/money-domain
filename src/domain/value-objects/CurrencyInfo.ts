/**
 * Метаданные валюты
 */
export interface CurrencyInfo {
  /**
   * Код валюты по ISO 4217
   */
  code: string;
  
  /**
   * Количество разрядных единиц (minor units)
   * 0 - без дробной части (JPY)
   * 2 - стандартные валюты с 2 знаками (RUB, USD, EUR, THB)
   * 3 - валюты с 3 знаками (BHD)
   * 4 - валюты с 4 знаками (CLF)
   */
  minorUnits: number;
}

/**
 * Реестр валют с их метаданными
 */
export const CURRENCY_REGISTRY: Record<string, CurrencyInfo> = {
  RUB: { code: 'RUB', minorUnits: 2 }, // Российский рубль
  USD: { code: 'USD', minorUnits: 2 }, // Доллар США
  EUR: { code: 'EUR', minorUnits: 2 }, // Евро
  THB: { code: 'THB', minorUnits: 2 }, // Тайский бат
  JPY: { code: 'JPY', minorUnits: 0 }, // Японская иена (без дробной части)
  BHD: { code: 'BHD', minorUnits: 3 }, // Бахрейнский динар
  CLF: { code: 'CLF', minorUnits: 4 }, // Чилийская единица
};

