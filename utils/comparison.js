import { encode as encodeToon } from '@toon-format/toon';
import { countTokens } from './tokenCounter.js';
import { calculateCost, calculateSavings } from './pricing.js';

/**
 * Default system prompt for TOON/JSON comparison
 */
export const DEFAULT_SYSTEM_PROMPT = `You are a helpful assistant that analyzes data in different formats and answer the user's query.
You can work with both JSON and TOON (Token-Oriented Object Notation) formats.
TOON is a compact, human-readable format similar to CSV but with explicit structure.
When analyzing data, be precise and provide accurate information.`;

/**
 * Calculate metrics for JSON format
 * @param {string} query - User query
 * @param {object} data - Data object to encode
 * @param {string} systemPrompt - System prompt
 * @param {string} model - Model identifier
 * @param {string} apiKey - API key for Gemini (optional)
 * @returns {Promise<object>} Metrics object
 */
async function calculateJSONMetrics(query, data, systemPrompt, model, apiKey) {
  const jsonString = JSON.stringify(data, null, 2);
  const fullPrompt = `${systemPrompt}\n\nUser Query: ${query}\n\nData (JSON format):\n\`\`\`json\n${jsonString}\n\`\`\``;
  
  const inputTokens = await countTokens(fullPrompt, model, apiKey);
  
  // Estimate output tokens (typically 20-50% of input for analysis queries)
  // This is a rough estimate - in real usage, you'd get this from the API response
  const estimatedOutputTokens = Math.ceil(inputTokens * 0.3);
  
  const cost = calculateCost(inputTokens, estimatedOutputTokens, model);
  
  return {
    format: 'JSON',
    inputTokens,
    outputTokens: estimatedOutputTokens,
    totalTokens: inputTokens + estimatedOutputTokens,
    cost,
    dataSize: jsonString.length,
    encodedData: jsonString
  };
}

/**
 * Calculate metrics for TOON format
 * @param {string} query - User query
 * @param {object} data - Data object to encode
 * @param {string} systemPrompt - System prompt
 * @param {string} model - Model identifier
 * @param {string} apiKey - API key for Gemini (optional)
 * @param {object} toonOptions - TOON encoding options
 * @returns {Promise<object>} Metrics object
 */
async function calculateTOONMetrics(query, data, systemPrompt, model, apiKey, toonOptions = {}) {
  const toonString = encodeToon(data, toonOptions);
  const fullPrompt = `${systemPrompt}\n\nUser Query: ${query}\n\nData (TOON format):\n\`\`\`toon\n${toonString}\n\`\`\``;
  
  const inputTokens = await countTokens(fullPrompt, model, apiKey);
  
  // Estimate output tokens (typically 20-50% of input for analysis queries)
  const estimatedOutputTokens = Math.ceil(inputTokens * 0.3);
  
  const cost = calculateCost(inputTokens, estimatedOutputTokens, model);
  
  return {
    format: 'TOON',
    inputTokens,
    outputTokens: estimatedOutputTokens,
    totalTokens: inputTokens + estimatedOutputTokens,
    cost,
    dataSize: toonString.length,
    encodedData: toonString
  };
}

/**
 * Compare JSON and TOON formats for a given query and data
 * @param {object} options - Configuration options
 * @param {string} options.query - User query/prompt
 * @param {object} options.data - Data object to encode and compare
 * @param {string} [options.systemPrompt] - System prompt (uses default if not provided)
 * @param {string} [options.model='gpt-4o'] - Model identifier
 * @param {string} [options.apiKey] - API key for Gemini (optional, for accurate token counting)
 * @param {object} [options.toonOptions] - TOON encoding options
 * @returns {Promise<object>} Comparison results
 */
export async function compareFormats({
  query,
  data,
  systemPrompt = DEFAULT_SYSTEM_PROMPT,
  model = 'gpt-4o',
  apiKey = null,
  toonOptions = {}
}) {
  if (!query || !data) {
    throw new Error('Query and data are required');
  }
  
  // Calculate metrics for both formats
  const [jsonMetrics, toonMetrics] = await Promise.all([
    calculateJSONMetrics(query, data, systemPrompt, model, apiKey),
    calculateTOONMetrics(query, data, systemPrompt, model, apiKey, toonOptions)
  ]);
  
  // Calculate savings
  const savings = calculateSavings(jsonMetrics.cost, toonMetrics.cost);
  
  // Calculate token savings
  const tokenSavings = {
    input: jsonMetrics.inputTokens - toonMetrics.inputTokens,
    output: jsonMetrics.outputTokens - toonMetrics.outputTokens,
    total: jsonMetrics.totalTokens - toonMetrics.totalTokens
  };
  
  const tokenSavingsPercent = {
    input: jsonMetrics.inputTokens > 0 
      ? (tokenSavings.input / jsonMetrics.inputTokens) * 100 
      : 0,
    output: jsonMetrics.outputTokens > 0 
      ? (tokenSavings.output / jsonMetrics.outputTokens) * 100 
      : 0,
    total: jsonMetrics.totalTokens > 0 
      ? (tokenSavings.total / jsonMetrics.totalTokens) * 100 
      : 0
  };
  
  return {
    model,
    query,
    json: jsonMetrics,
    toon: toonMetrics,
    savings: {
      cost: savings,
      tokens: {
        ...tokenSavings,
        percent: tokenSavingsPercent
      }
    },
    summary: {
      tokenReduction: `${tokenSavings.total} tokens (${tokenSavingsPercent.total.toFixed(2)}%)`,
      costReduction: `$${savings.value.toFixed(6)} (${savings.percent.toFixed(2)}%)`,
      sizeReduction: `${((jsonMetrics.dataSize - toonMetrics.dataSize) / jsonMetrics.dataSize * 100).toFixed(2)}%`
    }
  };
}

/**
 * Compare formats for multiple models
 * @param {object} options - Configuration options
 * @param {string} options.query - User query/prompt
 * @param {object} options.data - Data object to encode and compare
 * @param {string[]} [options.models=['gpt-4o', 'gemini-1.5-pro']] - Array of model identifiers
 * @param {string} [options.systemPrompt] - System prompt
 * @param {string} [options.apiKey] - API key for Gemini
 * @param {object} [options.toonOptions] - TOON encoding options
 * @returns {Promise<object>} Comparison results for all models
 */
export async function compareFormatsMultiModel({
  query,
  data,
  models = ['gpt-4o', 'gemini-1.5-pro'],
  systemPrompt = DEFAULT_SYSTEM_PROMPT,
  apiKey = null,
  toonOptions = {}
}) {
  const results = await Promise.all(
    models.map(model => 
      compareFormats({ query, data, systemPrompt, model, apiKey, toonOptions })
        .then(result => ({ model, ...result }))
        .catch(error => ({ model, error: error.message }))
    )
  );
  
  return {
    query,
    models: results,
    summary: results.map(r => ({
      model: r.model,
      tokenSavings: r.savings?.tokens?.total || 0,
      costSavings: r.savings?.cost?.value || 0,
      costSavingsPercent: r.savings?.cost?.percent || 0
    }))
  };
}

