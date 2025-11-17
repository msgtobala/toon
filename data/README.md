# Test Data for TOON Format Experimentation

This folder contains comprehensive test datasets to experiment with the TOON format across different scenarios.

## Dataset Overview

### Uniform Tabular Data (TOON's Sweet Spot)

- **01-uniform-tabular.json** - Perfect uniform arrays of objects (products)
- **06-real-world-hikes.json** - Real-world example from TOON README
- **08-ecommerce-products.json** - E-commerce style uniform data with many fields

### Non-Uniform & Mixed Structures

- **02-non-uniform-mixed.json** - Mixed arrays with different structures per item
- **05-semi-uniform.json** - Partially uniform arrays (40-60% tabular eligibility)
- **07-complex-mixed.json** - Complex structures mixing all types

### Deeply Nested Structures

- **03-deeply-nested.json** - Deeply nested structure (JSON might be more efficient)
- **09-user-profiles.json** - User profiles with nested location objects
- **10-configuration.json** - Configuration-style deeply nested structure

### Primitive & Simple Arrays

- **04-primitive-arrays.json** - Simple primitive arrays (strings, numbers, booleans)
- **11-array-of-arrays.json** - Nested array structures

### Edge Cases

- **12-edge-cases.json** - Empty objects, null values, special strings, edge cases

## Usage

Each JSON file can be:

1. Encoded to TOON format using `encode()` from `@toon-format/toon`
2. Sent to LLMs to test token efficiency
3. Decoded back to JSON using `decode()` to verify lossless conversion

## Testing Scenarios

### Token Efficiency Testing

- Compare token counts: JSON vs TOON for each dataset
- Measure token savings percentage
- Test with different delimiters (comma, tab, pipe)

### LLM Comprehension Testing

- Send TOON-encoded data to LLMs
- Ask LLMs to extract specific information
- Compare accuracy between JSON and TOON formats

### Structure Validation

- Test uniform arrays (should use tabular format)
- Test non-uniform arrays (should use list format)
- Test nested structures (should use indentation)

## Expected Results

- **Uniform tabular data** (01, 06, 08): Should show 30-60% token savings
- **Non-uniform data** (02, 05): May show less savings or JSON might be better
- **Deeply nested** (03, 10): JSON-compact might be more efficient
- **Primitive arrays** (04, 11): Should show good token savings

