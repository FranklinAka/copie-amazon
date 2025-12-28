import {formatCurrency} from '../../scripts/utils/money.js';

describe('test suite: formatCurrency', () => {
  it('formats whole values in FCFA', () => {
    expect(formatCurrency(2095)).toEqual('2095 FCFA');
  });

  it('works with 0', () => {
    expect(formatCurrency(0)).toEqual('0 FCFA');
  });

  it('rounds up at .5', () => {
    expect(formatCurrency(2000.5)).toEqual('2001 FCFA');
  });

  // 16a: rounding down
  it('rounds down at .4', () => {
    expect(formatCurrency(2000.4)).toEqual('2000 FCFA');
  });

  // 16b: negative numbers
  it('handles negative numbers', () => {
    expect(formatCurrency(-2000.4)).toEqual('-2000 FCFA');
  });
});
