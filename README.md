# Money Domain

A production-grade, strictly typed TypeScript library for monetary calculations and currency handling, implementing Domain-Driven Design (DDD) principles.

## Overview

- **Arbitrary Precision**: Uses `decimal.js` wrapped in `BigNumber` to prevent IEEE 754 floating-point errors.
- **Immutability**: All domain objects (`Money`, `Currency`) are immutable value objects.
- **Type Safety**: Strictly typed to prevent currency mismatch errors at runtime.
- **Configurability**: Centralized math capability in `src/domain/math`.

## Architecture

The project follows a clean architecture structure:

```
src/
├── domain/
│   ├── math/           # Core mathematical engine (Single Source of Truth)
│   │   ├── BigNumber.ts    # Decimal wrapper
│   │   └── Rounding.ts     # Rounding implementations
│   │
│   └── value-objects/  # Domain Entities
│       ├── Money.ts        # Monetary value object
│       ├── Currency.ts     # Currency value object (ISO 4217)
│       └── CurrencyInfo.ts # Currency registry
```

## API Reference

### Money

The `Money` class is the primary entry point.

#### instantiation

```typescript
// From human-readable decimal (e.g., user input)
const price = Money.fromAmount(10.50, Currency.ruble());

// From integer minor units (e.g., database value)
// 1050 minor units = 10.50 RUB
const dbValue = Money.fromMinorUnits(1050, Currency.ruble());
```

#### Arithmetic

Operations return new `Money` instances.

```typescript
const a = Money.fromAmount(100, Currency.usd());
const b = Money.fromAmount(50, Currency.usd());

const sum = a.add(b);                  // 150.00 USD
const diff = a.subtract(b);            // 50.00 USD
const product = a.multiply(2);         // 200.00 USD
const division = a.divide(2);          // 50.00 USD
const percent = a.percentage(10);      // 10.00 USD
const allocation = a.divideEqually(3); // Splits into equal parts
```

**Note:** `add` and `subtract` throw an error if currencies differ.

### Math Domain

The `domain/math` module exposes the underlying arbitrary-precision primitives for use cases requiring raw calculation.

```typescript
import { BigNumber, Rounding, RoundingStrategy } from './domain/math';

const val = new BigNumber('123.456');
const rounded = Rounding.round(val, 2, RoundingStrategy.HALF_UP);
```

## Data Persistence

Persist monetary values as **Integer Minor Units** and **Currency Code**.

| Field | Type | Example |
|-------|------|---------|
| amount | Integer | `1050` (10.50) |
| currency | String(3) | `RUB` |
