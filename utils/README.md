# TOON Comparison Utilities

This folder contains utilities for comparing JSON and TOON formats across different LLM models.

## Files

- **pricing.js** - Model pricing information and cost calculation functions
- **tokenCounter.js** - Token counting functions for OpenAI and Gemini models
- **comparison.js** - Main comparison functions for JSON vs TOON
- **index.js** - Main exports

## Usage

### Basic Comparison

```javascript
import { compareFormats } from './utils/index.js';
import { readFileSync } from 'fs';

const data = JSON.parse(readFileSync('./data/01-uniform-tabular.json', 'utf-8'));

const result = await compareFormats({
  query: "List all products with price above $50",
  data: data,
  model: 'gpt-4o'
});

console.log('Token Savings:', result.summary.tokenReduction);
console.log('Cost Savings:', result.summary.costReduction);
```

### Multi-Model Comparison

```javascript
import { compareFormatsMultiModel } from './utils/index.js';

const result = await compareFormatsMultiModel({
  query: "Analyze the product data",
  data: data,
  models: ['gpt-4o', 'gemini-1.5-pro']
});
```

### Custom System Prompt

```javascript
const result = await compareFormats({
  query: "Your query here",
  data: data,
  systemPrompt: "You are an expert data analyst...",
  model: 'gpt-4o'
});
```

### With TOON Options

```javascript
const result = await compareFormats({
  query: "Your query here",
  data: data,
  model: 'gpt-4o',
  toonOptions: {
    delimiter: '\t',  // Use tab delimiter
    keyFolding: 'safe' // Enable key folding
  }
});
```

## Supported Models

- **OpenAI**: `gpt-4o` (default)
- **Google**: `gemini-1.5-pro`, `gemini-2.0-flash-exp`

## API Reference

### `compareFormats(options)`

Main function to compare JSON and TOON formats.

**Parameters:**
- `query` (string, required) - User query/prompt
- `data` (object, required) - Data object to encode
- `systemPrompt` (string, optional) - System prompt (uses default if not provided)
- `model` (string, optional) - Model identifier (default: 'gpt-4o')
- `apiKey` (string, optional) - API key for Gemini (for accurate token counting)
- `toonOptions` (object, optional) - TOON encoding options

**Returns:**
- Object with JSON and TOON metrics, savings, and summary

### `compareFormatsMultiModel(options)`

Compare formats across multiple models.

**Parameters:**
- Same as `compareFormats`, plus:
- `models` (string[], optional) - Array of model identifiers

**Returns:**
- Object with results for all models

## Pricing

Current pricing (as of 2025):

- **GPT-4o**: $2.50/1M input, $10.00/1M output
- **Gemini 1.5 Pro**: $1.25/1M input, $5.00/1M output
- **Gemini 2.0 Flash**: $0.075/1M input, $0.30/1M output

## Token Counting

- **OpenAI**: Uses `gpt-tokenizer` package (accurate)
- **Gemini**: Uses estimation (3.5 chars per token) unless API key is provided for accurate counting

## Notes

- Output token counts are estimated (30% of input tokens) unless you provide actual API responses
- For production use, replace estimated output tokens with actual values from API responses
- Gemini token counting is more accurate when API key is provided

