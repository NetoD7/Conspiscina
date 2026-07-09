/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Formats a numeric value into the Angolan Kwanza (AOA) currency format.
 */
export function formatCurrency(value: number): string {
  try {
    return value.toLocaleString('pt-AO', { style: 'currency', currency: 'AOA' });
  } catch (e) {
    return value.toLocaleString('pt-PT', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' AOA';
  }
}
