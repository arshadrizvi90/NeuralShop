
import { Product, SearchIntent } from '../types';
import { MOCK_DATABASE } from '../constants';

// The Engine now respects the Neural Network's prediction
export const retrieveCandidates = (intent: SearchIntent, neuralCategoryHint?: string): Product[] => {
  let candidates = MOCK_DATABASE;

  // 1. Primary Filter: Neural Network Prediction
  if (neuralCategoryHint) {
      candidates = candidates.filter(p => p.category === neuralCategoryHint);
  } 
  // Fallback: If intent has a strong category override (from LLM) that disagrees with NN?
  // We prioritize the neural hint as requested by the user flow ("Use NN to fetch data")
  else if (intent.category && intent.category !== 'conversation') {
       candidates = candidates.filter(p => p.category.toLowerCase().includes(intent.category.toLowerCase()));
  }

  // 2. Secondary Filter: Price (Heuristic)
  if (intent.maxPrice) {
      candidates = candidates.filter(p => p.price <= (intent.maxPrice || 1000000));
  }

  // If we filtered too much, return everything to let the LLM Ranker sort it out
  if (candidates.length === 0) return MOCK_DATABASE;

  return candidates;
};
