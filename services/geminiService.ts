import { GoogleGenAI, Type, Schema } from "@google/genai";
import { SearchIntent, Product, ScoredProduct } from '../types';

// IMPORTANT: In a real app, this should be an env variable. 
// For this environment, we assume process.env.API_KEY is available.
const createAI = () => {
    // Only attempt to create if API key exists to avoid crash on load
    if (process.env.API_KEY) {
        return new GoogleGenAI({ apiKey: process.env.API_KEY });
    }
    return null;
};

// Defined schema for strict JSON output from Gemini
const intentSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    category: { type: Type.STRING, description: "The broad product category (e.g., electronics, footwear, home, gaming)." },
    maxPrice: { type: Type.NUMBER, description: "Maximum budget extracted from query. Null if not specified." },
    minPrice: { type: Type.NUMBER, description: "Minimum budget extracted from query. Null if not specified." },
    features: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "Key features, attributes, or use cases (e.g., 'wireless', 'running', 'gaming', 'red', 'macbook', 'apple')." 
    },
    intentSummary: { type: Type.STRING, description: "A very brief 5-word summary of what the user wants." },
    sortBy: { 
      type: Type.STRING, 
      enum: ['relevance', 'price_low', 'price_high', 'rating'],
      description: "Sorting preference based on user language (e.g. 'cheap' -> price_low, 'best' -> rating)."
    }
  },
  required: ["category", "features", "intentSummary", "sortBy"]
};

// Schema for Ranking Response
const rankingSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    recommendations: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          neuralScore: { type: Type.NUMBER, description: "0-100 score based on semantic fit. Be strict. If it doesn't match the core intent (e.g. asking for Mac and getting a Dell), give 0." },
          matchReasons: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Short reasons why this fits the user request." }
        },
        required: ["id", "neuralScore", "matchReasons"]
      }
    }
  }
};

export const extractUserIntent = async (userQuery: string): Promise<SearchIntent | null> => {
  const ai = createAI();
  if (!ai) {
      console.error("API Key missing");
      return null;
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `You are an expert e-commerce intent analyzer. 
      Analyze this user query: "${userQuery}".
      Extract the structured search parameters.
      If the user asks for specific brands like "MacBook", "iPhone", or "Samsung", add them to 'features'.
      If the user is just saying hello or asking a non-shopping question, set category to "conversation".`,
      config: {
        responseMimeType: "application/json",
        responseSchema: intentSchema,
        temperature: 0.1 
      }
    });

    const text = response.text;
    if (!text) return null;
    
    return JSON.parse(text) as SearchIntent;
  } catch (error) {
    console.error("Gemini Intent Error:", error);
    return null;
  }
};

// Step 4: AI Neural Ranking
// This uses the LLM to semantically rank products, replacing hardcoded scoring math.
export const rankProductsWithAI = async (query: string, candidates: Product[]): Promise<ScoredProduct[]> => {
    const ai = createAI();
    if (!ai || candidates.length === 0) return [];

    // Minimize payload to save tokens/latency but keep essential data for reasoning
    const candidateContext = candidates.map(p => ({
        id: p.id,
        name: p.name,
        desc: p.description,
        price: p.price,
        tags: p.tags,
        brand: p.brand
    }));

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `
            Task: You are a Neural Ranking Engine for an e-commerce store. 
            User Query: "${query}"
            
            Candidates: 
            ${JSON.stringify(candidateContext)}
            
            Instructions:
            1. Analyze the user's explicit and implicit needs.
               - If user asks for "Gaming Laptop", prioritize dedicated GPUs (RTX, GTX) and high refresh rates.
               - If user asks for "MacBook", ONLY score Apple laptops highly. Give 0 to Windows laptops.
               - If user asks for "iPhone", ONLY score iPhones highly.
            2. Select the top 5 absolute best matches.
            3. Assign a 'neuralScore' (0-100). 
               - 90-100: Perfect match.
               - 70-89: Good match but maybe missing one minor feature.
               - < 50: Poor match.
            4. Provide 2-3 short, specific 'matchReasons' based on the product description provided.
            5. Return clean JSON.
            `,
            config: {
                responseMimeType: "application/json",
                responseSchema: rankingSchema
            }
        });

        const data = JSON.parse(response.text || "{ recommendations: [] }");
        const rankedItems = data.recommendations || [];

        // Merge back with full product data
        const finalResults: ScoredProduct[] = rankedItems.map((r: any) => {
            const original = candidates.find(c => c.id === r.id);
            if (!original) return null;
            return {
                ...original,
                neuralScore: r.neuralScore / 100, // Normalize to 0-1 for UI
                matchReasons: r.matchReasons
            };
        }).filter((p: any) => p !== null && p.neuralScore > 0.4); // Filter out bad matches

        return finalResults.sort((a, b) => b.neuralScore - a.neuralScore);

    } catch (e) {
        console.error("Ranking Error", e);
        // Fallback if AI fails
        return candidates.slice(0, 5).map(c => ({
            ...c,
            neuralScore: 0.5,
            matchReasons: ["Fallback Result - AI Busy"]
        }));
    }
}

export const generateConversationalResponse = async (query: string, intent: SearchIntent, topProductNames: string[]): Promise<string> => {
    const ai = createAI();
    if (!ai) return "Here are the best matches I found for you.";

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `User Query: "${query}"
            Extracted Intent: ${JSON.stringify(intent)}
            Found Products: ${topProductNames.join(', ')}
            
            Write a helpful, short (max 2 sentences) response. 
            Example: "I found top-rated gaming laptops with RTX graphics for you."
            Example: "Here are the MacBook models currently available in our catalog."
            `,
        });
        return response.text || "Here are your recommendations.";
    } catch (e) {
        return "I found these products that match your criteria.";
    }
}
