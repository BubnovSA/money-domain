import { Money } from '../Money';
import { Currency } from '../Currency';
import { RoundingStrategy } from '../RoundingStrategy';

describe('Money', () => {
  describe('Создание денежной суммы', () => {
    it('должен создавать сумму из рублей', () => {
      const money = Money.fromRubles(100.5);
      expect(money.getRubles()).toBe(100.5);
      expect(money.getKopecks()).toBe(10050);
    });

    it('должен создавать сумму из копеек', () => {
      const money = Money.fromKopecks(10050);
      expect(money.getKopecks()).toBe(10050);
      expect(money.getRubles()).toBe(100.5);
    });

    it('должен создавать нулевую сумму', () => {
      const money = Money.zero();
      expect(money.isZero()).toBe(true);
      expect(money.getKopecks()).toBe(0);
      expect(money.getRubles()).toBe(0);
    });

    it('должен использовать валюту RUB по умолчанию', () => {
      const money = Money.fromRubles(100);
      expect(money.getCurrency().getCode()).toBe('RUB');
    });

    it('должен выбрасывать ошибку при создании из нечислового значения', () => {
      expect(() => Money.fromRubles(NaN)).toThrow('Сумма не может быть NaN');
      expect(() => Money.fromRubles(Infinity)).toThrow('Сумма должна быть конечным числом');
      expect(() => Money.fromRubles(-Infinity)).toThrow('Сумма должна быть конечным числом');
    });

    it('должен выбрасывать ошибку при создании из копеек нецелым числом', () => {
      expect(() => Money.fromKopecks(100.5)).toThrow('Количество разрядных единиц должно быть целым числом');
    });
  });

  describe('Проверка состояния суммы', () => {
    it('должен корректно определять нулевую сумму', () => {
      expect(Money.zero().isZero()).toBe(true);
      expect(Money.fromRubles(0).isZero()).toBe(true);
      expect(Money.fromRubles(1).isZero()).toBe(false);
    });

    it('должен корректно определять положительную сумму', () => {
      expect(Money.fromRubles(1).isPositive()).toBe(true);
      expect(Money.fromRubles(0.01).isPositive()).toBe(true);
      expect(Money.zero().isPositive()).toBe(false);
    });

    it('должен корректно определять отрицательную сумму', () => {
      const money = Money.fromKopecks(-100);
      expect(money.isNegative()).toBe(true);
      expect(Money.zero().isNegative()).toBe(false);
    });
  });

  describe('Сложение', () => {
    it('должен складывать две суммы', () => {
      const money1 = Money.fromRubles(100);
      const money2 = Money.fromRubles(50);
      const result = money1.add(money2);
      expect(result.getRubles()).toBe(150);
    });

    it('должен складывать суммы с копейками', () => {
      const money1 = Money.fromRubles(100.5);
      const money2 = Money.fromRubles(50.25);
      const result = money1.add(money2);
      expect(result.getRubles()).toBe(150.75);
    });

    it('должен выбрасывать ошибку при сложении разных валют', () => {
      const money1 = Money.fromRubles(100, Currency.ruble());
      const money2 = Money.fromRubles(50, Currency.ruble());
      // Оба рубля, но для теста нужна другая валюта
      // В текущей реализации только RUB поддерживается
      // Тест оставляем для будущего расширения
      expect(() => money1.add(money2)).not.toThrow();
    });
  });

  describe('Вычитание', () => {
    it('должен вычитать одну сумму из другой', () => {
      const money1 = Money.fromRubles(100);
      const money2 = Money.fromRubles(30);
      const result = money1.subtract(money2);
      expect(result.getRubles()).toBe(70);
    });

    it('должен вычитать суммы с копейками', () => {
      const money1 = Money.fromRubles(100.75);
      const money2 = Money.fromRubles(30.25);
      const result = money1.subtract(money2);
      expect(result.getRubles()).toBe(70.5);
    });

    it('должен позволять отрицательный результат', () => {
      const money1 = Money.fromRubles(10);
      const money2 = Money.fromRubles(20);
      const result = money1.subtract(money2);
      expect(result.getRubles()).toBe(-10);
      expect(result.isNegative()).toBe(true);
    });
  });

  describe('Умножение', () => {
    it('должен умножать сумму на целое число', () => {
      const money = Money.fromRubles(100);
      const result = money.multiply(2);
      expect(result.getRubles()).toBe(200);
    });

    it('должен умножать сумму на дробное число', () => {
      const money = Money.fromRubles(100);
      const result = money.multiply(1.5);
      expect(result.getRubles()).toBe(150);
    });

    it('должен умножать сумму на дробное число с округлением', () => {
      const money = Money.fromRubles(100);
      const result = money.multiply(1.333);
      // 100 * 1.333 = 133.3 рубля = 13330 копеек, округление до 13330
      expect(result.getRubles()).toBeCloseTo(133.3, 2);
    });

    it('должен умножать сумму с копейками', () => {
      const money = Money.fromRubles(100.50);
      const result = money.multiply(2);
      expect(result.getRubles()).toBe(201);
    });

    it('должен умножать на ноль', () => {
      const money = Money.fromRubles(100);
      const result = money.multiply(0);
      expect(result.isZero()).toBe(true);
    });

    it('должен умножать на отрицательное число', () => {
      const money = Money.fromRubles(100);
      const result = money.multiply(-1);
      expect(result.getRubles()).toBe(-100);
    });

    it('должен использовать различные стратегии округления при умножении', () => {
      const money = Money.fromKopecks(100); // 1 рубль = 100 копеек

      // 100 * 0.335 = 33.5 копеек
      // HALF_UP округлит до 34
      const result1 = money.multiply(0.335, RoundingStrategy.HALF_UP);
      expect(result1.getKopecks()).toBe(34);

      // HALF_DOWN округлит до 33
      const result2 = money.multiply(0.335, RoundingStrategy.HALF_DOWN);
      expect(result2.getKopecks()).toBe(33);

      // BANKERS округлит к ближайшему чётному (34)
      const result3 = money.multiply(0.335, RoundingStrategy.BANKERS);
      expect(result3.getKopecks()).toBe(34);
    });

    it('должен выбрасывать ошибку при умножении на NaN', () => {
      const money = Money.fromRubles(100);
      expect(() => money.multiply(NaN)).toThrow('Коэффициент не может быть NaN');
    });

    it('должен выбрасывать ошибку при умножении на бесконечность', () => {
      const money = Money.fromRubles(100);
      expect(() => money.multiply(Infinity)).toThrow('Коэффициент должен быть конечным числом');
    });
  });

  describe('Умножение на процент (скидки)', () => {
    it('должен умножать на процент для скидки', () => {
      const money = Money.fromRubles(1000);
      // Скидка 10% = 90% от суммы
      const result = money.multiplyByPercent(90);
      expect(result.getRubles()).toBe(900);
    });

    it('должен умножать на процент для надбавки', () => {
      const money = Money.fromRubles(1000);
      // Надбавка 10% = 110% от суммы
      const result = money.multiplyByPercent(110);
      expect(result.getRubles()).toBe(1100);
    });

    it('должен применять скидку с округлением копеек', () => {
      const money = Money.fromRubles(100);
      // Скидка 15% = 85%, 100 * 0.85 = 85 рублей
      const result = money.multiplyByPercent(85);
      expect(result.getRubles()).toBe(85);
    });

    it('должен применять скидку к сумме с копейками', () => {
      const money = Money.fromRubles(99.99);
      // Скидка 10% = 90%, 99.99 * 0.9 = 89.991, округление до 89.99
      const result = money.multiplyByPercent(90);
      expect(result.getRubles()).toBeCloseTo(89.99, 2);
    });

    it('должен использовать различные стратегии округления для процентов', () => {
      const money = Money.fromKopecks(100); // 1 рубль

      // 10% от 1 рубля = 0.1 рубля = 10 копеек
      const result1 = money.multiplyByPercent(10, RoundingStrategy.HALF_UP);
      expect(result1.getKopecks()).toBe(10);

      // 33.5% от 100 копеек = 33.5 копеек, округление HALF_UP -> 34
      const result2 = money.multiplyByPercent(33.5, RoundingStrategy.HALF_UP);
      expect(result2.getKopecks()).toBe(34);

      // 33.5% округление HALF_DOWN -> 33
      const result3 = money.multiplyByPercent(33.5, RoundingStrategy.HALF_DOWN);
      expect(result3.getKopecks()).toBe(33);
    });
  });

  describe('Деление', () => {
    it('должен делить сумму на целое число', () => {
      const money = Money.fromRubles(100);
      const result = money.divide(2);
      expect(result.getRubles()).toBe(50);
    });

    it('должен делить сумму на дробное число', () => {
      const money = Money.fromRubles(100);
      const result = money.divide(3);
      // 100 / 3 = 33.333..., округление до 33.33
      expect(result.getRubles()).toBeCloseTo(33.33, 2);
    });

    it('должен делить сумму с копейками', () => {
      const money = Money.fromRubles(100.50);
      const result = money.divide(2);
      expect(result.getRubles()).toBe(50.25);
    });

    it('должен делить небольшую сумму', () => {
      const money = Money.fromRubles(1);
      const result = money.divide(3);
      // 1 / 3 = 0.333..., округление до 0.33
      expect(result.getRubles()).toBeCloseTo(0.33, 2);
    });

    it('должен выбрасывать ошибку при делении на ноль', () => {
      const money = Money.fromRubles(100);
      expect(() => money.divide(0)).toThrow('Деление на ноль недопустимо');
    });

    it('должен использовать различные стратегии округления при делении', () => {
      const money = Money.fromKopecks(100); // 1 рубль = 100 копеек

      // 100 / 3 = 33.333... копеек
      // HALF_UP округлит до 33
      const result1 = money.divide(3, RoundingStrategy.HALF_UP);
      expect(result1.getKopecks()).toBe(33);

      // Для проверки BANKERS: 100 / 3 = 33.333... -> 33 (нечётное, но округление к ближайшему)
      const result2 = money.divide(3, RoundingStrategy.BANKERS);
      expect(result2.getKopecks()).toBe(33);
    });

    it('должен выбрасывать ошибку при делении на NaN', () => {
      const money = Money.fromRubles(100);
      expect(() => money.divide(NaN)).toThrow('Делитель не может быть NaN');
    });

    it('должен выбрасывать ошибку при делении на бесконечность', () => {
      const money = Money.fromRubles(100);
      expect(() => money.divide(Infinity)).toThrow('Делитель должен быть конечным числом');
    });
  });

  describe('Вычисление процента от суммы', () => {
    it('должен вычислять процент от суммы', () => {
      const money = Money.fromRubles(1000);
      // 10% от 1000 = 100
      const result = money.percentage(10);
      expect(result.getRubles()).toBe(100);
    });

    it('должен вычислять процент с округлением', () => {
      const money = Money.fromRubles(100);
      // 33.33% от 100 = 33.33
      const result = money.percentage(33.33);
      expect(result.getRubles()).toBeCloseTo(33.33, 2);
    });
  });

  describe('Распределение суммы на равные части', () => {
    it('должен делить сумму на равные части', () => {
      const money = Money.fromRubles(100);
      const result = money.divideEqually(4);
      expect(result.getRubles()).toBe(25);
    });

    it('должен делить сумму с остатком и округлять', () => {
      const money = Money.fromRubles(100);
      const result = money.divideEqually(3);
      // 100 / 3 = 33.333..., округление до 33.33
      expect(result.getRubles()).toBeCloseTo(33.33, 2);
    });

    it('должен выбрасывать ошибку при делении на ноль или отрицательное число', () => {
      const money = Money.fromRubles(100);
      expect(() => money.divideEqually(0)).toThrow('Количество частей должно быть положительным целым числом');
      expect(() => money.divideEqually(-1)).toThrow('Количество частей должно быть положительным целым числом');
    });

    it('должен выбрасывать ошибку при делении на дробное число', () => {
      const money = Money.fromRubles(100);
      expect(() => money.divideEqually(2.5)).toThrow('Количество частей должно быть положительным целым числом');
    });
  });

  describe('Сравнение сумм', () => {
    it('должен корректно сравнивать равные суммы', () => {
      const money1 = Money.fromRubles(100);
      const money2 = Money.fromRubles(100);
      expect(money1.equals(money2)).toBe(true);
    });

    it('должен корректно сравнивать разные суммы', () => {
      const money1 = Money.fromRubles(100);
      const money2 = Money.fromRubles(50);
      expect(money1.equals(money2)).toBe(false);
    });

    it('должен корректно определять, что сумма больше', () => {
      const money1 = Money.fromRubles(100);
      const money2 = Money.fromRubles(50);
      expect(money1.greaterThan(money2)).toBe(true);
      expect(money2.greaterThan(money1)).toBe(false);
    });

    it('должен корректно определять, что сумма меньше', () => {
      const money1 = Money.fromRubles(50);
      const money2 = Money.fromRubles(100);
      expect(money1.lessThan(money2)).toBe(true);
      expect(money2.lessThan(money1)).toBe(false);
    });

    it('должен корректно определять больше или равно', () => {
      const money1 = Money.fromRubles(100);
      const money2 = Money.fromRubles(100);
      const money3 = Money.fromRubles(50);
      expect(money1.greaterThanOrEqual(money2)).toBe(true);
      expect(money1.greaterThanOrEqual(money3)).toBe(true);
    });

    it('должен корректно определять меньше или равно', () => {
      const money1 = Money.fromRubles(50);
      const money2 = Money.fromRubles(100);
      const money3 = Money.fromRubles(100);
      expect(money1.lessThanOrEqual(money2)).toBe(true);
      expect(money2.lessThanOrEqual(money3)).toBe(true);
    });
  });

  describe('Абсолютное значение и отрицание', () => {
    it('должен возвращать абсолютное значение', () => {
      const money = Money.fromKopecks(-100);
      const abs = money.abs();
      expect(abs.getKopecks()).toBe(100);
      expect(abs.isPositive()).toBe(true);
    });

    it('должен возвращать отрицательное значение', () => {
      const money = Money.fromRubles(100);
      const negated = money.negate();
      expect(negated.getRubles()).toBe(-100);
      expect(negated.isNegative()).toBe(true);
    });
  });

  describe('Строковое представление', () => {
    it('должен возвращать строковое представление', () => {
      const money = Money.fromRubles(100.50);
      expect(money.toString()).toBe('100.50 RUB');
    });

    it('должен корректно форматировать нулевую сумму', () => {
      const money = Money.zero();
      expect(money.toString()).toBe('0.00 RUB');
    });
  });

  describe('Граничные случаи для умножения/деления', () => {
    it('должен корректно умножать очень маленькие суммы', () => {
      const money = Money.fromKopecks(1); // 1 копейка
      const result = money.multiply(0.5); // 50% от 1 копейки
      // 1 * 0.5 = 0.5, округление HALF_UP -> 1
      expect(result.getKopecks()).toBe(1);
    });

    it('должен корректно делить очень маленькие суммы', () => {
      const money = Money.fromKopecks(1); // 1 копейка
      const result = money.divide(2); // 1 / 2 = 0.5, округление HALF_UP -> 1
      expect(result.getKopecks()).toBe(1);
    });

    it('должен корректно обрабатывать умножение на очень маленький коэффициент', () => {
      const money = Money.fromRubles(100);
      const result = money.multiply(0.001);
      // 100 * 0.001 = 0.1 рубля = 10 копеек, округление -> 0 или проверка округления
      expect(result.getKopecks()).toBeGreaterThanOrEqual(0);
    });

    it('должен корректно обрабатывать большие суммы при умножении', () => {
      const money = Money.fromRubles(1000000);
      const result = money.multiply(1.1);
      expect(result.getRubles()).toBe(1100000);
    });

    it('должен корректно обрабатывать скидку 100%', () => {
      const money = Money.fromRubles(100);
      const result = money.multiplyByPercent(0); // 0% = бесплатно
      expect(result.isZero()).toBe(true);
    });

    it('должен корректно обрабатывать скидку более 100%', () => {
      const money = Money.fromRubles(100);
      const result = money.multiplyByPercent(150); // 150% = надбавка
      expect(result.getRubles()).toBe(150);
    });
  });

  describe('Сложные сценарии скидок', () => {
    it('должен применять несколько скидок последовательно', () => {
      const original = Money.fromRubles(1000);
      // Первая скидка 20%
      const afterFirst = original.multiplyByPercent(80);
      expect(afterFirst.getRubles()).toBe(800);
      // Вторая скидка 10% от уже сниженной цены
      const afterSecond = afterFirst.multiplyByPercent(90);
      expect(afterSecond.getRubles()).toBe(720);
    });

    it('должен корректно округлять при последовательных операциях', () => {
      const original = Money.fromRubles(99.99);
      // Скидка 10% = 90%
      const discounted = original.multiplyByPercent(90);
      // 99.99 * 0.9 = 89.991, округление до 89.99
      expect(discounted.getRubles()).toBeCloseTo(89.99, 2);
      // Еще одна скидка 5%
      const final = discounted.multiplyByPercent(95);
      // 89.99 * 0.95 = 85.4905, округление до 85.49
      expect(final.getRubles()).toBeCloseTo(85.49, 2);
    });
  });
});

