import { encode } from 'gpt-tokenizer';
import { GoogleGenerativeAI } from '@google/generative-ai';

/**
 * Count tokens for OpenAI models using gpt-tokenizer
 * @param {string} text - Text to count tokens for
 * @param {string} model - Model identifier (default: 'gpt-4')
 * @returns {number} Number of tokens
 */
export function countOpenAITokens(text, model = 'gpt-4') {
  try {
    // gpt-tokenizer uses cl100k_base encoding (same as GPT-4)
    const tokens = encode(text);
    return tokens.length;
  } catch (error) {
    console.error('Error counting OpenAI tokens:', error);
    // Fallback: rough estimation (1 token ≈ 4 characters)
    return Math.ceil(text.length / 4);
  }
}

/**
 * Count tokens for Gemini models
 * Note: This uses an estimation. For accurate counts, use Gemini API's countTokens method
 * @param {string} text - Text to count tokens for
 * @param {string} apiKey - Google API key (optional, for accurate counting)
 * @returns {Promise<number>} Number of tokens
 */
export async function countGeminiTokens(text, apiKey = null) {
  // If API key is provided, use Gemini API for accurate token counting
  if (apiKey) {
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-pro' });
      const result = await model.countTokens(text);
      return result.totalTokens;
    } catch (error) {
      console.warn('Error using Gemini API for token counting, falling back to estimation:', error.message);
    }
  }
  
  // Fallback: Estimation based on Gemini's tokenization
  // Gemini uses SentencePiece tokenization, roughly 1 token ≈ 3-4 characters
  // This is an approximation
  return Math.ceil(text.length / 3.5);
}

/**
 * Count tokens for any model
 * @param {string} text - Text to count tokens for
 * @param {string} model - Model identifier
 * @param {string} apiKey - API key for Gemini (optional)
 * @returns {Promise<number>} Number of tokens
 */
export async function countTokens(text, model, apiKey = null) {
  if (model.startsWith('gpt-') || model.startsWith('o1-')) {
    return countOpenAITokens(text, model);
  } else if (model.startsWith('gemini-')) {
    return await countGeminiTokens(text, apiKey);
  } else {
    throw new Error(`Unknown model type: ${model}`);
  }
}

