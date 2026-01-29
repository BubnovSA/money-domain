import { BigNumber, Rounding, RoundingStrategy } from '../math';
import { Currency } from './Currency';

type BigNumberType = BigNumber;

/**
 * Value Object для представления денежной суммы
 * Неизменяемый объект, хранящий сумму в разрядных единицах с использованием BigNumber для точности
 */
export class Money {

  /**
   * Создание денежной суммы из основной единицы валюты
   * @param amount - сумма в основной единице валюты (дробное число)
   * @param currency - валюта (по умолчанию RUB)
   */
  static fromAmount(amount: number | string | BigNumberType, currency: Currency = Currency.ruble()): Money {
    try {
      const amountBigNumber = new BigNumber(amount);

      if (amountBigNumber.isNaN()) {
        throw new Error('Сумма не может быть NaN');
      }

      if (!amountBigNumber.isFinite()) {
        throw new Error('Сумма должна быть конечным числом');
      }

      // Конвертируем основную единицу в разрядные единицы и округляем до целого числа
      const multiplier = new BigNumber(currency.getMultiplier());
      const minorUnitsBigNumber = amountBigNumber
        .times(multiplier)
        .toDecimalPlaces(0, BigNumber.ROUND_HALF_UP);

      return new Money(minorUnitsBigNumber, currency);
    } catch (error) {
      if (error instanceof Error && error.message.includes('Invalid')) {
        throw new Error('Некорректное значение суммы');
      }
      throw error;
    }
  }

  /**
   * Создание денежной суммы из рублей (для обратной совместимости)
   * @param rubles - сумма в рублях (дробное число)
   * @param currency - валюта (по умолчанию RUB)
   * @deprecated Используйте fromAmount() для универсального создания
   */
  static fromRubles(rubles: number | string | BigNumberType, currency: Currency = Currency.ruble()): Money {
    return Money.fromAmount(rubles, currency);
  }

  /**
   * Создание денежной суммы из разрядных единиц
   * @param minorUnits - сумма в разрядных единицах (целое число)
   * @param currency - валюта (по умолчанию RUB)
   */
  static fromMinorUnits(minorUnits: number | string | BigNumberType, currency: Currency = Currency.ruble()): Money {
    try {
      const minorUnitsBigNumber = new BigNumber(minorUnits);

      if (!minorUnitsBigNumber.isInteger()) {
        throw new Error('Количество разрядных единиц должно быть целым числом');
      }

      if (!minorUnitsBigNumber.isFinite()) {
        throw new Error('Количество разрядных единиц должно быть конечным числом');
      }

      return new Money(minorUnitsBigNumber, currency);
    } catch (error) {
      if (error instanceof Error && error.message.includes('Invalid')) {
        throw new Error('Некорректное значение разрядных единиц');
      }
      throw error;
    }
  }

  /**
   * Создание денежной суммы из копеек (для обратной совместимости)
   * @param kopecks - сумма в копейках (целое число)
   * @param currency - валюта (по умолчанию RUB)
   * @deprecated Используйте fromMinorUnits() для универсального создания
   */
  static fromKopecks(kopecks: number | string | BigNumberType, currency: Currency = Currency.ruble()): Money {
    return Money.fromMinorUnits(kopecks, currency);
  }

  /**
   * Нулевая сумма
   */
  static zero(currency: Currency = Currency.ruble()): Money {
    return new Money(new BigNumber(0), currency);
  }

  /**
   * Суммирование массива денежных сумм
   */
  static sum(moneys: readonly Money[]): Money {
    if (moneys.length === 0) {
      throw new Error('Нельзя суммировать пустой массив');
    }

    if (moneys.length === 1) {
      return moneys[0];
    }

    // Проверяем, что все суммы в одной валюте
    const firstCurrency = moneys[0].getCurrency();
    for (let i = 1; i < moneys.length; i++) {
      if (!moneys[i].getCurrency().equals(firstCurrency)) {
        throw new Error('Нельзя суммировать суммы разных валют');
      }
    }

    let result = moneys[0];
    for (let i = 1; i < moneys.length; i++) {
      result = result.add(moneys[i]);
    }

    return result;
  }

  /**
   * Нахождение минимальной суммы из массива
   */
  static min(moneys: readonly Money[]): Money {
    if (moneys.length === 0) {
      throw new Error('Нельзя найти минимум в пустом массиве');
    }

    if (moneys.length === 1) {
      return moneys[0];
    }

    // Проверяем, что все суммы в одной валюте
    const firstCurrency = moneys[0].getCurrency();
    for (let i = 1; i < moneys.length; i++) {
      if (!moneys[i].getCurrency().equals(firstCurrency)) {
        throw new Error('Нельзя сравнивать суммы разных валют');
      }
    }

    let minMoney = moneys[0];
    for (let i = 1; i < moneys.length; i++) {
      if (moneys[i].lessThan(minMoney)) {
        minMoney = moneys[i];
      }
    }

    return minMoney;
  }

  /**
   * Нахождение максимальной суммы из массива
   */
  static max(moneys: readonly Money[]): Money {
    if (moneys.length === 0) {
      throw new Error('Нельзя найти максимум в пустом массиве');
    }

    if (moneys.length === 1) {
      return moneys[0];
    }

    // Проверяем, что все суммы в одной валюте
    const firstCurrency = moneys[0].getCurrency();
    for (let i = 1; i < moneys.length; i++) {
      if (!moneys[i].getCurrency().equals(firstCurrency)) {
        throw new Error('Нельзя сравнивать суммы разных валют');
      }
    }

    let maxMoney = moneys[0];
    for (let i = 1; i < moneys.length; i++) {
      if (moneys[i].greaterThan(maxMoney)) {
        maxMoney = moneys[i];
      }
    }

    return maxMoney;
  }

  private constructor(
    private readonly minorUnits: BigNumberType,
    private readonly currency: Currency
  ) { }

  /**
   * Получить сумму в разрядных единицах
   */
  getMinorUnits(): number {
    return this.minorUnits.toNumber();
  }

  /**
   * Получить сумму в основной единице валюты
   */
  getAmount(): number {
    return this.getAmountBigNumber().toNumber();
  }

  /**
   * Получить сумму в основной единице валюты как BigNumber (для точных вычислений)
   */
  getAmountBigNumber(): BigNumberType {
    const multiplier = new BigNumber(this.currency.getMultiplier());
    return this.minorUnits.dividedBy(multiplier);
  }

  /**
   * Получить сумму в копейках (для обратной совместимости)
   * @deprecated Используйте getMinorUnits() для универсального доступа
   */
  getKopecks(): number {
    return this.getMinorUnits();
  }

  /**
   * Получить сумму в рублях (для обратной совместимости)
   * @deprecated Используйте getAmount() для универсального доступа
   */
  getRubles(): number {
    return this.getAmount();
  }

  /**
   * Получить сумму в рублях как BigNumber (для обратной совместимости)
   * @deprecated Используйте getAmountBigNumber() для универсального доступа
   */
  getRublesDecimal(): BigNumberType {
    return this.getAmountBigNumber();
  }

  /**
   * Получить валюту
   */
  getCurrency(): Currency {
    return this.currency;
  }

  /**
   * Проверка на нулевую сумму
   */
  isZero(): boolean {
    return this.minorUnits.isZero();
  }

  /**
   * Проверка на положительную сумму
   */
  isPositive(): boolean {
    return this.minorUnits.gt(0);
  }

  /**
   * Проверка на отрицательную сумму
   */
  isNegative(): boolean {
    return this.minorUnits.lt(0);
  }

  /**
   * Сложение денежных сумм
   */
  add(other: Money): Money {
    this.assertSameCurrency(other);
    return new Money(this.minorUnits.plus(other.minorUnits), this.currency);
  }

  /**
   * Вычитание денежных сумм
   */
  subtract(other: Money): Money {
    this.assertSameCurrency(other);
    return new Money(this.minorUnits.minus(other.minorUnits), this.currency);
  }

  /**
   * Умножение на коэффициент (например, для скидки)
   * Использует округление до ближайшей разрядной единицы
   */
  multiply(
    factor: number | string | BigNumberType,
    roundingStrategy: RoundingStrategy = RoundingStrategy.HALF_UP
  ): Money {
    try {
      const factorBigNumber = new BigNumber(factor);

      if (factorBigNumber.isNaN()) {
        throw new Error('Коэффициент не может быть NaN');
      }

      if (!factorBigNumber.isFinite()) {
        throw new Error('Коэффициент должен быть конечным числом');
      }

      // Умножаем разрядные единицы на коэффициент и округляем до целого числа
      const resultMinorUnits = Rounding.round(
        this.minorUnits.times(factorBigNumber),
        // Здесь мы передаем стратегию, но так как BigNumber.toDecimalPlaces принимает number (mode), 
        // а Rounding.round делает преобразование внутри, нам нужно чтобы Rounding.round принимал именно RoundingStrategy.
        // Rounding.round аргумент 3: decimalPlaces, аргумент 4: strategy. 
        // Подождите, Rounding.round(value, places, strategy).
        // Моя реализация Rounding.round(value, decimalPlaces = 0, strategy = HALF_UP).
        // Значит здесь нужно:
        0,
        roundingStrategy
      );

      return new Money(resultMinorUnits, this.currency);
    } catch (error) {
      if (error instanceof Error && error.message.includes('Invalid')) {
        throw new Error('Некорректное значение коэффициента');
      }
      throw error;
    }
  }

  /**
   * Умножение на процент (для скидок)
   * Например, multiplyByPercent(10) означает умножение на 0.1 (скидка 10%)
   * multiplyByPercent(110) означает умножение на 1.1 (надбавка 10%)
   */
  multiplyByPercent(
    percent: number | string | BigNumberType,
    roundingStrategy: RoundingStrategy = RoundingStrategy.HALF_UP
  ): Money {
    const percentBigNumber = new BigNumber(percent);
    const factor = percentBigNumber.dividedBy(100);
    return this.multiply(factor, roundingStrategy);
  }

  /**
   * Деление на число
   * Использует округление до ближайшей разрядной единицы
   */
  divide(
    divisor: number | string | BigNumberType,
    roundingStrategy: RoundingStrategy = RoundingStrategy.HALF_UP
  ): Money {
    try {
      const divisorBigNumber = new BigNumber(divisor);

      if (divisorBigNumber.isNaN()) {
        throw new Error('Делитель не может быть NaN');
      }

      if (!divisorBigNumber.isFinite()) {
        throw new Error('Делитель должен быть конечным числом');
      }

      if (divisorBigNumber.isZero()) {
        throw new Error('Деление на ноль недопустимо');
      }

      // Делим разрядные единицы на делитель и округляем до целого числа
      const resultMinorUnits = Rounding.round(
        this.minorUnits.dividedBy(divisorBigNumber),
        0,
        roundingStrategy
      );

      return new Money(resultMinorUnits, this.currency);
    } catch (error) {
      if (error instanceof Error && error.message.includes('Invalid')) {
        throw new Error('Некорректное значение делителя');
      }
      throw error;
    }
  }

  /**
   * Вычисление процента от суммы
   * Например, percentage(10) возвращает 10% от суммы
   */
  percentage(
    percent: number | string | BigNumberType,
    roundingStrategy: RoundingStrategy = RoundingStrategy.HALF_UP
  ): Money {
    return this.multiplyByPercent(percent, roundingStrategy);
  }

  /**
   * Распределение суммы на равные части
   */
  divideEqually(
    parts: number | string | BigNumberType,
    roundingStrategy: RoundingStrategy = RoundingStrategy.HALF_UP
  ): Money {
    const partsBigNumber = new BigNumber(parts);

    if (!partsBigNumber.isInteger() || partsBigNumber.lte(0)) {
      throw new Error('Количество частей должно быть положительным целым числом');
    }

    return this.divide(parts, roundingStrategy);
  }

  /**
   * Сравнение сумм
   */
  equals(other: Money): boolean {
    return this.minorUnits.equals(other.minorUnits) && this.currency.equals(other.currency);
  }

  /**
   * Сравнение: больше чем
   */
  greaterThan(other: Money): boolean {
    this.assertSameCurrency(other);
    return this.minorUnits.gt(other.minorUnits);
  }

  /**
   * Сравнение: больше или равно
   */
  greaterThanOrEqual(other: Money): boolean {
    this.assertSameCurrency(other);
    return this.minorUnits.gte(other.minorUnits);
  }

  /**
   * Сравнение: меньше чем
   */
  lessThan(other: Money): boolean {
    this.assertSameCurrency(other);
    return this.minorUnits.lt(other.minorUnits);
  }

  /**
   * Сравнение: меньше или равно
   */
  lessThanOrEqual(other: Money): boolean {
    this.assertSameCurrency(other);
    return this.minorUnits.lte(other.minorUnits);
  }

  /**
   * Абсолютное значение суммы
   */
  abs(): Money {
    return new Money(this.minorUnits.abs(), this.currency);
  }

  /**
   * Отрицательное значение суммы
   */
  negate(): Money {
    return new Money(this.minorUnits.neg(), this.currency);
  }

  /**
   * Проверка на одинаковую валюту
   */
  private assertSameCurrency(other: Money): void {
    if (!this.currency.equals(other.currency)) {
      throw new Error(
        `Операции возможны только с одинаковой валютой. Текущая: ${this.currency.getCode()}, другая: ${other.currency.getCode()}`
      );
    }
  }

  /**
   * Строковое представление
   */
  toString(): string {
    const amount = this.getAmountBigNumber();
    const decimalPlaces = this.currency.getMinorUnits();
    return `${amount.toFixed(decimalPlaces)} ${this.currency.getCode()}`;
  }
}

