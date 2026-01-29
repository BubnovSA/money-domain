import { Rounding, RoundingStrategy as RSV } from '../math';

/**
 * @deprecated Use RoundingStrategy from 'domain/math' instead
 */
export const RoundingStrategy = RSV;
export type RoundingStrategy = RSV;

/**
 * @deprecated Use Rounding from 'domain/math' instead
 */
export class RoundingService {
  static roundDecimal(value: number | string, strategy: RSV) {
    return Rounding.round(new (require('../math').BigNumber)(value), 0, strategy);
  }

  static round(value: number, strategy: RSV) {
    const result = Rounding.round(new (require('../math').BigNumber)(value), 0, strategy).toNumber();
    return Object.is(result, -0) ? 0 : result;
  }
}
