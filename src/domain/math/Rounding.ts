import { BigNumber } from './BigNumber';

/**
 * Rounding strategies for math operations
 */
export enum RoundingStrategy {
    /** Round away from zero (Commercial rounding) */
    HALF_UP = 'HALF_UP',
    /** Round towards zero */
    HALF_DOWN = 'HALF_DOWN',
    /** Round to nearest even number (Banker's rounding) */
    BANKERS = 'BANKERS',
    /** Always round up */
    CEIL = 'CEIL',
    /** Always round down */
    FLOOR = 'FLOOR'
}

/**
 * Service for handling rounding operations consistently
 */
export class Rounding {
    /**
     * Convert domain RoundingStrategy to BigNumber(Decimal.js) rounding mode
     */
    static getRoundingMode(strategy: RoundingStrategy): number {
        switch (strategy) {
            case RoundingStrategy.HALF_UP:
                return BigNumber.ROUND_HALF_UP;
            case RoundingStrategy.HALF_DOWN:
                return BigNumber.ROUND_HALF_DOWN;
            case RoundingStrategy.BANKERS:
                return BigNumber.ROUND_HALF_EVEN;
            case RoundingStrategy.CEIL:
                return BigNumber.ROUND_CEIL;
            case RoundingStrategy.FLOOR:
                return BigNumber.ROUND_FLOOR;
            default:
                return BigNumber.ROUND_HALF_UP;
        }
    }

    /**
     * Round a BigNumber to a specific number of decimal places
     */
    static round(
        value: BigNumber,
        decimalPlaces: number = 0,
        strategy: RoundingStrategy = RoundingStrategy.HALF_UP
    ): BigNumber {
        const mode = this.getRoundingMode(strategy);
        return new BigNumber(value.toDecimalPlaces(decimalPlaces, mode));
    }
}
