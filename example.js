#!/usr/bin/env node

/**
 * Example usage of the comparison utilities
 */

import { readFileSync } from 'fs';
import { compareFormats, compareFormatsMultiModel } from './utils/index.js';

// Load test data
const testData = JSON.parse(
  readFileSync('./data/01-uniform-tabular.json', 'utf-8')
);

// Example query
const query = "List all products with price above $50 and stock below 100";

// Example 1: Compare JSON vs TOON for a single model
async function example1() {
  console.log('=== Example 1: Single Model Comparison ===\n');
  
  const result = await compareFormats({
    query,
    data: testData,
    model: 'gpt-4o'
  });
  
  console.log('Model:', result.model);
  console.log('Query:', result.query);
  console.log('\nJSON Metrics:');
  console.log(`  Input Tokens: ${result.json.inputTokens}`);
  console.log(`  Output Tokens: ${result.json.outputTokens}`);
  console.log(`  Total Tokens: ${result.json.totalTokens}`);
  console.log(`  Cost: $${result.json.cost.toFixed(6)}`);
  console.log(`  Data Size: ${result.json.dataSize} bytes`);
  
  console.log('\nTOON Metrics:');
  console.log(`  Input Tokens: ${result.toon.inputTokens}`);
  console.log(`  Output Tokens: ${result.toon.outputTokens}`);
  console.log(`  Total Tokens: ${result.toon.totalTokens}`);
  console.log(`  Cost: $${result.toon.cost.toFixed(6)}`);
  console.log(`  Data Size: ${result.toon.dataSize} bytes`);
  
  console.log('\nSavings:');
  console.log(`  Token Reduction: ${result.summary.tokenReduction}`);
  console.log(`  Cost Reduction: ${result.summary.costReduction}`);
  console.log(`  Size Reduction: ${result.summary.sizeReduction}`);
  
  console.log('\n---\n');
}

// Example 2: Compare across multiple models
async function example2() {
  console.log('=== Example 2: Multi-Model Comparison ===\n');
  
  const result = await compareFormatsMultiModel({
    query,
    data: testData,
    models: ['gpt-4o', 'gemini-1.5-pro']
  });
  
  console.log('Query:', result.query);
  console.log('\nResults by Model:\n');
  
  result.models.forEach(r => {
    if (r.error) {
      console.log(`${r.model}: Error - ${r.error}`);
      return;
    }
    
    console.log(`${r.model}:`);
    console.log(`  Token Savings: ${r.savings.tokens.total} (${r.savings.tokens.percent.total.toFixed(2)}%)`);
    console.log(`  Cost Savings: $${r.savings.cost.value.toFixed(6)} (${r.savings.cost.percent.toFixed(2)}%)`);
    console.log('');
  });
  
  console.log('\n---\n');
}

// Example 3: With custom system prompt
async function example3() {
  console.log('=== Example 3: Custom System Prompt ===\n');
  
  const customPrompt = `You are an expert data analyst specializing in product inventory analysis.
You excel at identifying patterns, calculating metrics, and providing actionable insights.
Always format your responses clearly and include specific numbers when available.`;
  
  const result = await compareFormats({
    query: "What's the average price of products in the Electronics category?",
    data: testData,
    systemPrompt: customPrompt,
    model: 'gpt-4o'
  });
  
  console.log('Custom System Prompt Example');
  console.log('Token Savings:', result.summary.tokenReduction);
  console.log('Cost Savings:', result.summary.costReduction);
  console.log('\n---\n');
}

// Example 4: With TOON options (tab delimiter)
async function example4() {
  console.log('=== Example 4: TOON with Tab Delimiter ===\n');
  
  const result = await compareFormats({
    query,
    data: testData,
    model: 'gpt-4o',
    toonOptions: { delimiter: '\t' }
  });
  
  console.log('TOON with Tab Delimiter');
  console.log('Token Savings:', result.summary.tokenReduction);
  console.log('Cost Savings:', result.summary.costReduction);
  console.log('\n---\n');
}

// Run examples
async function main() {
  try {
    await example1();
    await example2();
    await example3();
    await example4();
  } catch (error) {
    console.error('Error running examples:', error);
    process.exit(1);
  }
}

// Run if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export { example1, example2, example3, example4 };

