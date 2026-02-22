
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResponse } from "../types";

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  async searchAndAnalyze(query: string): Promise<AnalysisResponse> {
    const prompt = `
      Perform a deep search analysis for the query: "${query}".
      
      Tasks:
      1. Use the Google Search tool to find relevant web results.
      2. For each major website found, calculate or estimate the following metrics:
         - Relevance Score (0 to 1 based on query alignment).
         - Precision at its rank (simulated).
         - Recall estimate (simulated).
         - A simplified TF-IDF proxy: Extract 3 key terms and give them relative weight scores (0 to 1).
         - Domain Age: Estimate years (integer).
         - Authoritativeness: A score from 0 to 1 based on domain reputation.
      
      Return the response ONLY as a JSON object with this exact structure:
      {
        "summary": "overview string",
        "results": [
          {
            "title": "string",
            "url": "string",
            "snippet": "string",
            "metrics": {
              "relevanceScore": number,
              "precision": number,
              "recall": number,
              "tfidf": [{"term": "string", "score": number}],
              "domainAgeYears": number,
              "authoritativeness": number
            }
          }
        ]
      }
    `;

    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
          // Note: While Search Grounding documentation warns about response text format, 
          // Gemini 3 models are capable of adhering to JSON schema when tools are used 
          // if provided with a strict responseSchema.
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              results: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    url: { type: Type.STRING },
                    snippet: { type: Type.STRING },
                    metrics: {
                      type: Type.OBJECT,
                      properties: {
                        relevanceScore: { type: Type.NUMBER },
                        precision: { type: Type.NUMBER },
                        recall: { type: Type.NUMBER },
                        tfidf: {
                          type: Type.ARRAY,
                          items: {
                            type: Type.OBJECT,
                            properties: {
                              term: { type: Type.STRING },
                              score: { type: Type.NUMBER }
                            }
                          }
                        },
                        domainAgeYears: { type: Type.INTEGER },
                        authoritativeness: { type: Type.NUMBER }
                      },
                      required: ["relevanceScore", "precision", "recall", "tfidf", "domainAgeYears", "authoritativeness"]
                    }
                  },
                  required: ["title", "url", "snippet", "metrics"]
                }
              }
            },
            required: ["summary", "results"]
          }
        }
      });

      const text = response.text;
      if (!text) {
        throw new Error("Empty response from AI");
      }
      
      return JSON.parse(text);
    } catch (error) {
      console.error("Gemini Search Error:", error);
      throw error;
    }
  }
}
