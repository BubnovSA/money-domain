import Decimal from 'decimal.js';

// Configure Decimal.js global settings if needed here
// For example:
// Decimal.set({ precision: 20, rounding: Decimal.ROUND_HALF_UP });

export type BigNumberValue = number | string | BigNumber;

/**
 * Wrapper for decimal.js to provide a single source of truth for math operations.
 * This ensures consistent precision, rounding, and configuration across the application.
 */
export class BigNumber extends Decimal {
  constructor(value: BigNumberValue) {
    if (value instanceof BigNumber) {
      super(value);
    } else {
      super(value);
    }
  }

  /**
   * Safe creation method that handles various input types
   */
  static from(value: BigNumberValue): BigNumber {
    return new BigNumber(value);
  }

  /**
   * Helper to checking if a value is valid for BigNumber creation
   */
  static isValid(value: unknown): boolean {
    try {
      if (value === null || value === undefined) return false;
      const bn = new BigNumber(value as BigNumberValue);
      return !bn.isNaN();
    } catch {
      return false;
    }
  }
}
