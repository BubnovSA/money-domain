import { RoundingStrategy, RoundingService } from '../RoundingStrategy';

describe('RoundingService', () => {
  describe('HALF_UP стратегия', () => {
    it('должен округлять 0.5 вверх', () => {
      expect(RoundingService.round(0.5, RoundingStrategy.HALF_UP)).toBe(1);
      expect(RoundingService.round(1.5, RoundingStrategy.HALF_UP)).toBe(2);
      expect(RoundingService.round(-0.5, RoundingStrategy.HALF_UP)).toBe(-1);
    });

    it('должен округлять 0.4 вниз', () => {
      expect(RoundingService.round(0.4, RoundingStrategy.HALF_UP)).toBe(0);
      expect(RoundingService.round(1.4, RoundingStrategy.HALF_UP)).toBe(1);
    });

    it('должен округлять 0.6 вверх', () => {
      expect(RoundingService.round(0.6, RoundingStrategy.HALF_UP)).toBe(1);
      expect(RoundingService.round(1.6, RoundingStrategy.HALF_UP)).toBe(2);
    });
  });

  describe('HALF_DOWN стратегия', () => {
    it('должен округлять 0.5 вниз для положительных чисел', () => {
      expect(RoundingService.round(0.5, RoundingStrategy.HALF_DOWN)).toBe(0);
      expect(RoundingService.round(1.5, RoundingStrategy.HALF_DOWN)).toBe(1);
    });

    it('должен округлять 0.6 вверх', () => {
      expect(RoundingService.round(0.6, RoundingStrategy.HALF_DOWN)).toBe(1);
    });

    it('должен округлять -0.5 вверх для отрицательных чисел', () => {
      expect(RoundingService.round(-0.5, RoundingStrategy.HALF_DOWN)).toBe(0);
      expect(RoundingService.round(-1.5, RoundingStrategy.HALF_DOWN)).toBe(-1);
    });
  });

  describe('BANKERS стратегия', () => {
    it('должен округлять 0.5 к ближайшему чётному', () => {
      expect(RoundingService.round(0.5, RoundingStrategy.BANKERS)).toBe(0); // к 0
      expect(RoundingService.round(1.5, RoundingStrategy.BANKERS)).toBe(2); // к 2
      expect(RoundingService.round(2.5, RoundingStrategy.BANKERS)).toBe(2); // к 2
      expect(RoundingService.round(3.5, RoundingStrategy.BANKERS)).toBe(4); // к 4
    });

    it('должен корректно округлять обычные значения', () => {
      expect(RoundingService.round(0.4, RoundingStrategy.BANKERS)).toBe(0);
      expect(RoundingService.round(0.6, RoundingStrategy.BANKERS)).toBe(1);
    });
  });

  describe('CEIL стратегия', () => {
    it('должен всегда округлять вверх', () => {
      expect(RoundingService.round(0.1, RoundingStrategy.CEIL)).toBe(1);
      expect(RoundingService.round(0.9, RoundingStrategy.CEIL)).toBe(1);
      expect(RoundingService.round(1.0, RoundingStrategy.CEIL)).toBe(1);
      expect(RoundingService.round(-0.1, RoundingStrategy.CEIL)).toBe(0);
      expect(RoundingService.round(-1.1, RoundingStrategy.CEIL)).toBe(-1);
    });
  });

  describe('FLOOR стратегия', () => {
    it('должен всегда округлять вниз', () => {
      expect(RoundingService.round(0.1, RoundingStrategy.FLOOR)).toBe(0);
      expect(RoundingService.round(0.9, RoundingStrategy.FLOOR)).toBe(0);
      expect(RoundingService.round(1.0, RoundingStrategy.FLOOR)).toBe(1);
      expect(RoundingService.round(-0.1, RoundingStrategy.FLOOR)).toBe(-1);
      expect(RoundingService.round(-1.1, RoundingStrategy.FLOOR)).toBe(-2);
    });
  });
});

