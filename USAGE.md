# Usage Guide

## Quick Start

### Command Line Usage

```bash
# Basic comparison with default model (GPT-4o)
node index.js --file data/01-uniform-tabular.json --query "List all products"

# Compare with Gemini
node index.js --file data/01-uniform-tabular.json --query "List all products" --model gemini-1.5-pro

# Compare across multiple models
node index.js --file data/01-uniform-tabular.json --query "Analyze the data" --models gpt-4o,gemini-1.5-pro

# With custom system prompt
node index.js --file data/01-uniform-tabular.json --query "Your query" --system "You are an expert analyst"

# With tab delimiter for TOON
node index.js --file data/01-uniform-tabular.json --query "Your query" --delimiter tab
```

### Programmatic Usage

```javascript
import { compareFormats } from './utils/index.js';
import { readFileSync } from 'fs';

// Load your data
const data = JSON.parse(readFileSync('./data/01-uniform-tabular.json', 'utf-8'));

// Compare formats
const result = await compareFormats({
  query: "List all products with price above $50",
  data: data,
  model: 'gpt-4o'
});

// Access results
console.log('Token Savings:', result.summary.tokenReduction);
console.log('Cost Savings:', result.summary.costReduction);
console.log('JSON Cost:', result.json.cost);
console.log('TOON Cost:', result.toon.cost);
```

## Function Reference

### `compareFormats(options)`

Main function to compare JSON and TOON formats for a single model.

**Parameters:**
- `query` (string, required) - User query/prompt
- `data` (object, required) - Data object to encode and compare
- `systemPrompt` (string, optional) - Custom system prompt
- `model` (string, optional) - Model identifier (default: 'gpt-4o')
- `apiKey` (string, optional) - Gemini API key for accurate token counting
- `toonOptions` (object, optional) - TOON encoding options

**Returns:**
```javascript
{
  model: 'gpt-4o',
  query: 'Your query',
  json: {
    format: 'JSON',
    inputTokens: 150,
    outputTokens: 45,
    totalTokens: 195,
    cost: 0.000375,
    dataSize: 1024,
    encodedData: '...'
  },
  toon: {
    format: 'TOON',
    inputTokens: 120,
    outputTokens: 36,
    totalTokens: 156,
    cost: 0.000300,
    dataSize: 768,
    encodedData: '...'
  },
  savings: {
    cost: {
      value: 0.000075,
      percent: 20.0
    },
    tokens: {
      input: 30,
      output: 9,
      total: 39,
      percent: {
        input: 20.0,
        output: 20.0,
        total: 20.0
      }
    }
  },
  summary: {
    tokenReduction: '39 tokens (20.00%)',
    costReduction: '$0.000075 (20.00%)',
    sizeReduction: '25.00%'
  }
}
```

### `compareFormatsMultiModel(options)`

Compare formats across multiple models simultaneously.

**Parameters:**
- Same as `compareFormats`, plus:
- `models` (string[]) - Array of model identifiers

**Returns:**
- Object with results for each model

## Supported Models

- `gpt-4o` - OpenAI GPT-4o (default)
- `gemini-1.5-pro` - Google Gemini 1.5 Pro
- `gemini-2.0-flash-exp` - Google Gemini 2.0 Flash Experimental

## Pricing

Current pricing (per 1M tokens):

| Model | Input | Output |
|-------|-------|--------|
| GPT-4o | $2.50 | $10.00 |
| Gemini 1.5 Pro | $1.25 | $5.00 |
| Gemini 2.0 Flash | $0.075 | $0.30 |

## Notes

- Output token counts are estimated (30% of input) unless you provide actual API responses
- For production, replace estimated output tokens with actual values from API responses
- Gemini token counting uses estimation unless API key is provided
- All costs are calculated in USD

