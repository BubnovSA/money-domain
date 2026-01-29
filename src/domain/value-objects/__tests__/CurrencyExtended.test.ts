import { Currency } from '../Currency';

describe('Currency - Расширенная поддержка валют', () => {
  describe('Поддержка новых валют', () => {
    it('должен создавать валюту USD', () => {
      const currency = Currency.dollar();
      expect(currency.getCode()).toBe('USD');
      expect(currency.getMinorUnits()).toBe(2);
      expect(currency.getMultiplier()).toBe(100);
    });

    it('должен создавать валюту EUR', () => {
      const currency = Currency.euro();
      expect(currency.getCode()).toBe('EUR');
      expect(currency.getMinorUnits()).toBe(2);
      expect(currency.getMultiplier()).toBe(100);
    });

    it('должен создавать валюту THB', () => {
      const currency = Currency.baht();
      expect(currency.getCode()).toBe('THB');
      expect(currency.getMinorUnits()).toBe(2);
      expect(currency.getMultiplier()).toBe(100);
    });
  });

  describe('Валюты без дробной части (0 разрядных единиц)', () => {
    it('должен создавать валюту JPY без дробной части', () => {
      const currency = Currency.yen();
      expect(currency.getCode()).toBe('JPY');
      expect(currency.getMinorUnits()).toBe(0);
      expect(currency.getMultiplier()).toBe(1);
    });
  });

  describe('Валюты с 3 разрядными единицами', () => {
    it('должен создавать валюту BHD с 3 знаками', () => {
      const currency = Currency.dinar();
      expect(currency.getCode()).toBe('BHD');
      expect(currency.getMinorUnits()).toBe(3);
      expect(currency.getMultiplier()).toBe(1000);
    });
  });

  describe('Валюты с 4 разрядными единицами', () => {
    it('должен создавать валюту CLF с 4 знаками', () => {
      const currency = Currency.unidadDeFomento();
      expect(currency.getCode()).toBe('CLF');
      expect(currency.getMinorUnits()).toBe(4);
      expect(currency.getMultiplier()).toBe(10000);
    });
  });

  describe('Создание валют по коду', () => {
    it('должен создавать валюты через Currency.of()', () => {
      expect(Currency.of('USD').getCode()).toBe('USD');
      expect(Currency.of('EUR').getCode()).toBe('EUR');
      expect(Currency.of('THB').getCode()).toBe('THB');
      expect(Currency.of('JPY').getCode()).toBe('JPY');
      expect(Currency.of('BHD').getCode()).toBe('BHD');
      expect(Currency.of('CLF').getCode()).toBe('CLF');
    });

    it('должен нормализовать код валюты в верхний регистр', () => {
      expect(Currency.of('usd').getCode()).toBe('USD');
      expect(Currency.of('eur').getCode()).toBe('EUR');
      expect(Currency.of('jpy').getCode()).toBe('JPY');
    });

    it('должен выбрасывать ошибку для неподдерживаемых валют', () => {
      expect(() => Currency.of('GBP')).toThrow('Неподдерживаемая валюта');
      expect(() => Currency.of('CNY')).toThrow('Неподдерживаемая валюта');
    });
  });

  describe('Множители валют', () => {
    it('должен корректно вычислять множители для разных валют', () => {
      expect(Currency.ruble().getMultiplier()).toBe(100); // 2 знака
      expect(Currency.dollar().getMultiplier()).toBe(100); // 2 знака
      expect(Currency.yen().getMultiplier()).toBe(1); // 0 знаков
      expect(Currency.dinar().getMultiplier()).toBe(1000); // 3 знака
      expect(Currency.unidadDeFomento().getMultiplier()).toBe(10000); // 4 знака
    });
  });
});

