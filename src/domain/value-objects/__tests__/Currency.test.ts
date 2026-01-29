import { Currency } from '../Currency';

describe('Currency', () => {
  describe('Создание валюты', () => {
    it('должен создавать валюту RUB', () => {
      const currency = Currency.ruble();
      expect(currency.getCode()).toBe('RUB');
      expect(currency.isRuble()).toBe(true);
    });

    it('должен создавать валюту по коду', () => {
      const currency = Currency.of('RUB');
      expect(currency.getCode()).toBe('RUB');
    });

    it('должен нормализовать код валюты в верхний регистр', () => {
      const currency = Currency.of('rub');
      expect(currency.getCode()).toBe('RUB');
    });

    it('должен выбрасывать ошибку при пустом коде', () => {
      expect(() => Currency.of('')).toThrow('Код валюты не может быть пустым');
      expect(() => Currency.of('   ')).toThrow('Код валюты не может быть пустым');
    });

    it('должен выбрасывать ошибку при неподдерживаемой валюте', () => {
      expect(() => Currency.of('GBP')).toThrow('Неподдерживаемая валюта');
      expect(() => Currency.of('CNY')).toThrow('Неподдерживаемая валюта');
    });
  });

  describe('Сравнение валют', () => {
    it('должен корректно сравнивать одинаковые валюты', () => {
      const currency1 = Currency.ruble();
      const currency2 = Currency.ruble();
      expect(currency1.equals(currency2)).toBe(true);
    });

    it('должен корректно сравнивать разные валюты', () => {
      const currency1 = Currency.ruble();
      const currency2 = Currency.of('RUB');
      expect(currency1.equals(currency2)).toBe(true);
    });
  });

  describe('Строковое представление', () => {
    it('должен возвращать код валюты', () => {
      const currency = Currency.ruble();
      expect(currency.toString()).toBe('RUB');
    });
  });
});

