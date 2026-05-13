import { GoogleGenerativeAI } from "@google/generative-ai";

// We'll use the environment variable for the API key
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

interface SearchFilters {
  city?: string;
  minPrice?: number;
  maxPrice?: number;
  stars?: number;
  amenities?: string[];
  vibe?: string;
  search?: string;
  noMatchReason?: string;
}

export const geminiService = {
  /**
   * Translates a natural language query into structured hotel search filters.
   */
  async parseSearchQuery(query: string): Promise<SearchFilters> {
    try {
      const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
      
      const prompt = `
        Tu es un assistant expert en voyage pour la plateforme hôtelière du Bénin (HôteEase).
        Ta tâche est d'analyser la requête de l'utilisateur et d'en extraire des filtres de recherche structurés.
        
        REQUÊTE UTILISATEUR : "${query}"
        
        CONSIGNES DE SÉCURITÉ ET QUALITÉ :
        1. Si la requête est incohérente, demande des choses impossibles (ex: "un hôtel sur la lune", "un hôtel à Paris"), ou n'a aucun rapport avec l'hôtellerie au Bénin, remplis le champ "noMatchReason" avec une explication courte en français.
        2. Si la requête contient des mots clés qui ne rentrent pas dans city/price/stars/amenities, mets-les dans le champ "search".
        3. Ne devine pas les informations. Si l'utilisateur ne précise pas de ville, laisse "city" à null.
        
        RÉPONDS UNIQUEMENT AVEC UN OBJET JSON :
        {
          "city": string | null (Villes du Bénin uniquement: Cotonou, Ouidah, Bohicon, Parakou, Natitingou, etc.),
          "minPrice": number | null,
          "maxPrice": number | null,
          "stars": number | null (1 à 5),
          "amenities": string[] | null,
          "vibe": string | null,
          "search": string | null (termes de recherche généraux),
          "noMatchReason": string | null
        }
      `;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
         const filters = JSON.parse(jsonMatch[0]);
         
         // If gemini says it's a nonsense query, we should force a search that returns nothing
         if (filters.noMatchReason) {
           return { search: "non_existent_placeholder_to_force_empty_results_" + Date.now() };
         }
         
         return filters;
      }
      
      return {};
    } catch (error) {
      console.error("Gemini Search Error:", error);
      return {};
    }
  },

  /**
   * Generates a smart summary of reviews for an hotel.
   */
  async summarizeReviews(hotelName: string, reviews: any[]): Promise<string> {
    if (reviews.length === 0) return "Aucun avis pour le moment.";
    
    try {
      const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
      
      const reviewsData = reviews.map(r => `Note: ${r.rating}, Commentaire: ${r.commentaire}`).join('\n');
      
      const prompt = `
        Voici les avis des clients pour l'hôtel "${hotelName}" :
        ${reviewsData}
        
        Fais une synthèse courte (max 3 phrases) et percutante pour un futur client. 
        Mets en avant les points forts et un point faible si récurrent.
        Sois honnête et professionnel.
      `;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
       console.error("Gemini Summarize Error:", error);
       return "Synthèse indisponible pour le moment.";
    }
  }
};
