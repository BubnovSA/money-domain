import { CURRENCY_REGISTRY, type CurrencyInfo } from './CurrencyInfo';

/**
 * Value Object для представления валюты
 * Неизменяемый объект, идентифицируемый по коду ISO 4217
 */
export class Currency {
  private static readonly SUPPORTED_CURRENCIES = Object.keys(CURRENCY_REGISTRY) as readonly string[];

  private constructor(
    private readonly code: string,
    private readonly info: CurrencyInfo
  ) {}

  /**
   * Создание валюты по коду
   */
  static of(code: string): Currency {
    if (!code || code.trim().length === 0) {
      throw new Error('Код валюты не может быть пустым');
    }

    const normalizedCode = code.toUpperCase().trim();

    // Валидация формата ISO 4217 (3 буквы)
    if (normalizedCode.length !== 3) {
      throw new Error(`Код валюты должен содержать 3 символа. Получено: ${code}`);
    }

    if (!/^[A-Z]{3}$/.test(normalizedCode)) {
      throw new Error(`Код валюты должен содержать только буквы. Получено: ${code}`);
    }

    const info = CURRENCY_REGISTRY[normalizedCode];
    
    if (!info) {
      throw new Error(
        `Неподдерживаемая валюта: ${code}. Поддерживаемые валюты: ${Currency.SUPPORTED_CURRENCIES.join(', ')}`
      );
    }

    return new Currency(normalizedCode, info);
  }

  /**
   * Российский рубль
   */
  static ruble(): Currency {
    return Currency.of('RUB');
  }

  /**
   * Доллар США
   */
  static dollar(): Currency {
    return Currency.of('USD');
  }

  /**
   * Евро
   */
  static euro(): Currency {
    return Currency.of('EUR');
  }

  /**
   * Тайский бат
   */
  static baht(): Currency {
    return Currency.of('THB');
  }

  /**
   * Японская иена
   */
  static yen(): Currency {
    return Currency.of('JPY');
  }

  /**
   * Бахрейнский динар
   */
  static dinar(): Currency {
    return Currency.of('BHD');
  }

  /**
   * Чилийская единица
   */
  static unidadDeFomento(): Currency {
    return Currency.of('CLF');
  }

  /**
   * Получить код валюты
   */
  getCode(): string {
    return this.code;
  }

  /**
   * Получить количество разрядных единиц (minor units)
   */
  getMinorUnits(): number {
    return this.info.minorUnits;
  }

  /**
   * Получить множитель для конвертации основной единицы в разрядную
   * Например, для RUB: 100 (1 рубль = 100 копеек)
   * Для JPY: 1 (нет дробной части)
   */
  getMultiplier(): number {
    return Math.pow(10, this.info.minorUnits);
  }

  /**
   * Проверка, является ли валюта рублём
   */
  isRuble(): boolean {
    return this.code === 'RUB';
  }

  /**
   * Сравнение валют
   */
  equals(other: Currency): boolean {
    return this.code === other.code;
  }

  /**
   * Получить информацию о валюте
   */
  getInfo(): CurrencyInfo {
    return this.info;
  }

  /**
   * Строковое представление
   */
  toString(): string {
    return this.code;
  }
}

