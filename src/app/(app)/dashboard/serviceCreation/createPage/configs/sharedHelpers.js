/**
 * Resolves discount type string from API numeric value.
 * @param {number} discountType - 1 = percentage, 0 = fixed
 * @returns {"percentage"|"fixed"}
 */
export const resolveDiscountTypeString = (discountType) =>
  Number(discountType) === 1 ? "percentage" : "fixed";

/**
 * Resolves commission type string from API numeric value.
 * @param {number} commissionType - 0 = percentage, 1 = fixed
 * @returns {"percentage"|"fixed"}
 */
export const resolveCommissionTypeString = (commissionType) =>
  commissionType === 0 ? "percentage" : "fixed";

/**
 * Calculates a percentage-based amount from rate and price.
 * @param {number} rate
 * @param {number} price
 * @returns {number}
 */
export const calcPercentageAmount = (rate, price) => (rate / 100) * price;