import { Money } from '../Money';
import { Currency } from '../Currency';

describe('Money - Расширенная поддержка валют', () => {
  describe('Работа с валютами с 2 знаками', () => {
    it('должен работать с USD', () => {
      const money = Money.fromAmount(100.50, Currency.dollar());
      expect(money.getAmount()).toBe(100.50);
      expect(money.getMinorUnits()).toBe(10050); // центы
      expect(money.getCurrency().getCode()).toBe('USD');
    });

    it('должен работать с EUR', () => {
      const money = Money.fromAmount(50.25, Currency.euro());
      expect(money.getAmount()).toBe(50.25);
      expect(money.getMinorUnits()).toBe(5025); // центы
    });

    it('должен работать с THB', () => {
      const money = Money.fromAmount(1000.99, Currency.baht());
      expect(money.getAmount()).toBe(1000.99);
      expect(money.getMinorUnits()).toBe(100099); // сатанги
    });
  });

  describe('Работа с валютами без дробной части (JPY)', () => {
    it('должен работать с JPY - без дробной части', () => {
      const money = Money.fromAmount(1000, Currency.yen());
      expect(money.getAmount()).toBe(1000);
      expect(money.getMinorUnits()).toBe(1000);
    });

    it('должен округлять JPY при дробных значениях', () => {
      const money = Money.fromAmount(1000.5, Currency.yen());
      // 1000.5 иен округляется до 1001 иены (нет дробной части)
      expect(money.getAmount()).toBe(1001);
      expect(money.getMinorUnits()).toBe(1001);
    });

    it('должен выполнять операции с JPY', () => {
      const money1 = Money.fromAmount(1000, Currency.yen());
      const money2 = Money.fromAmount(500, Currency.yen());
      const result = money1.add(money2);
      expect(result.getAmount()).toBe(1500);
    });
  });

  describe('Работа с валютами с 3 знаками (BHD)', () => {
    it('должен работать с BHD - 3 знака', () => {
      const money = Money.fromAmount(100.123, Currency.dinar());
      expect(money.getAmount()).toBe(100.123);
      expect(money.getMinorUnits()).toBe(100123); // филсы
    });

    it('должен корректно округлять BHD', () => {
      const money = Money.fromAmount(100.1234, Currency.dinar());
      // 100.1234 динаров = 100123.4 филсов, округление до 100123
      expect(money.getAmount()).toBeCloseTo(100.123, 3);
    });
  });

  describe('Работа с валютами с 4 знаками (CLF)', () => {
    it('должен работать с CLF - 4 знака', () => {
      const money = Money.fromAmount(100.1234, Currency.unidadDeFomento());
      expect(money.getAmount()).toBe(100.1234);
      expect(money.getMinorUnits()).toBe(1001234);
    });

    it('должен корректно округлять CLF', () => {
      const money = Money.fromAmount(100.12345, Currency.unidadDeFomento());
      // Округляется до 4 знаков
      expect(money.getAmount()).toBeCloseTo(100.1235, 4);
    });
  });

  describe('Операции между разными валютами', () => {
    it('должен выбрасывать ошибку при сложении разных валют', () => {
      const usd = Money.fromAmount(100, Currency.dollar());
      const eur = Money.fromAmount(100, Currency.euro());
      expect(() => usd.add(eur)).toThrow('Операции возможны только с одинаковой валютой');
    });

    it('должен выполнять операции с одинаковой валютой', () => {
      const usd1 = Money.fromAmount(100, Currency.dollar());
      const usd2 = Money.fromAmount(50, Currency.dollar());
      const result = usd1.add(usd2);
      expect(result.getAmount()).toBe(150);
      expect(result.getCurrency().getCode()).toBe('USD');
    });
  });

  describe('Умножение и деление с разными валютами', () => {
    it('должен применять скидку к USD', () => {
      const usd = Money.fromAmount(1000, Currency.dollar());
      const discounted = usd.multiplyByPercent(90); // Скидка 10%
      expect(discounted.getAmount()).toBe(900);
      expect(discounted.getCurrency().getCode()).toBe('USD');
    });

    it('должен применять скидку к JPY', () => {
      const jpy = Money.fromAmount(1000, Currency.yen());
      const discounted = jpy.multiplyByPercent(90); // Скидка 10%
      expect(discounted.getAmount()).toBe(900); // Округляется до целого
      expect(discounted.getCurrency().getCode()).toBe('JPY');
    });

    it('должен делить BHD на части', () => {
      const bhd = Money.fromAmount(1000.123, Currency.dinar());
      const divided = bhd.divide(3);
      expect(divided.getAmount()).toBeCloseTo(333.374, 3);
    });
  });

  describe('Строковое представление', () => {
    it('должен корректно форматировать USD', () => {
      const money = Money.fromAmount(100.50, Currency.dollar());
      expect(money.toString()).toBe('100.50 USD');
    });

    it('должен корректно форматировать JPY без дробной части', () => {
      const money = Money.fromAmount(1000, Currency.yen());
      expect(money.toString()).toBe('1000 JPY');
    });

    it('должен корректно форматировать BHD с 3 знаками', () => {
      const money = Money.fromAmount(100.123, Currency.dinar());
      expect(money.toString()).toBe('100.123 BHD');
    });

    it('должен корректно форматировать CLF с 4 знаками', () => {
      const money = Money.fromAmount(100.1234, Currency.unidadDeFomento());
      expect(money.toString()).toBe('100.1234 CLF');
    });
  });

  describe('Обратная совместимость', () => {
    it('должен поддерживать fromRubles для RUB', () => {
      const money = Money.fromRubles(100.50);
      expect(money.getRubles()).toBe(100.50);
      expect(money.getAmount()).toBe(100.50);
    });

    it('должен поддерживать fromKopecks для RUB', () => {
      const money = Money.fromKopecks(10050);
      expect(money.getKopecks()).toBe(10050);
      expect(money.getMinorUnits()).toBe(10050);
    });
  });
});

