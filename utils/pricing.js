/**
 * Model pricing information (per 1M tokens)
 * Prices are in USD and based on current pricing as of 2025
 */

export const MODEL_PRICING = {
  // OpenAI GPT-4o (latest model)
  'gpt-4o': {
    input: 2.50,   // $2.50 per 1M input tokens
    output: 10.00  // $10.00 per 1M output tokens
  },
  
  // Google Gemini 2.0 Flash (latest model)
  'gemini-2.0-flash-exp': {
    input: 0.075,  // $0.075 per 1M input tokens
    output: 0.30   // $0.30 per 1M output tokens
  },
  
  // Google Gemini 1.5 Pro (stable model)
  'gemini-1.5-pro': {
    input: 1.25,   // $1.25 per 1M input tokens
    output: 5.00   // $5.00 per 1M output tokens
  }
};

/**
 * Calculate cost for a given number of tokens
 * @param {number} inputTokens - Number of input tokens
 * @param {number} outputTokens - Number of output tokens
 * @param {string} model - Model identifier
 * @returns {number} Total cost in USD
 */
export function calculateCost(inputTokens, outputTokens, model) {
  const pricing = MODEL_PRICING[model];
  if (!pricing) {
    throw new Error(`Pricing not found for model: ${model}`);
  }
  
  const inputCost = (inputTokens / 1_000_000) * pricing.input;
  const outputCost = (outputTokens / 1_000_000) * pricing.output;
  
  return inputCost + outputCost;
}

/**
 * Calculate savings between two costs
 * @param {number} jsonCost - Cost using JSON format
 * @param {number} toonCost - Cost using TOON format
 * @returns {{value: number, percent: number}} Savings value and percentage
 */
export function calculateSavings(jsonCost, toonCost) {
  const value = jsonCost - toonCost;
  const percent = jsonCost > 0 ? (value / jsonCost) * 100 : 0;
  
  return {
    value: Math.max(0, value), // Ensure non-negative
    percent: Math.max(0, percent) // Ensure non-negative
  };
}

