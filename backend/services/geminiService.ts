import { GoogleGenerativeAI } from "@google/generative-ai";

// We'll use the environment variable for the API key
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

interface SearchFilters {
  city?: string;
  minPrice?: number;
  maxPrice?: number;
  stars?: number;
  roomType?: string;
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
        Tu es un assistant expert en voyage pour HôteEase, la plateforme hôtelière leader au Bénin.
        Ta mission est de convertir la requête naturelle d'un utilisateur en filtres structurés pour notre base de données.
        
        REQUÊTE UTILISATEUR : "${query}"
        
        CONSIGNES DE FILTRAGE STRICTES :
        1. VILLE (city) : Identifie la ville au Bénin (ex: Cotonou, Ouidah, Grand-Popo, Natitingou, Parakou, Bohicon, Porto-Novo, Abomey). Si aucune ville n'est mentionnée, mets null. Ne devine JAMAIS une ville.
        2. BUDGET (minPrice/maxPrice) : Identifie les limites de prix mentionnées en Francs CFA (XOF). Si l'utilisateur dit "pas cher", maxPrice = 25000. Si "luxe", minPrice = 75000.
        3. ÉTOILES (stars) : De 1 à 5. "Luxe" implique souvent 4 ou 5 étoiles.
        4. TYPES DE CHAMBRE (roomType) : Peut être "Standard", "Double", "Suite Junior", "Suite Royale", "Hôtel Case (Bénin)".
        5. ÉQUIPEMENTS (amenities) : Liste de mots clés (ex: Piscine, WiFi, Climatisation, Parking, Restaurant, Plage, Spa).
        6. AMBIANCE (vibe) : Type de séjour (ex: Romantique, Familial, Affaires, Calme, Bord de mer).
        7. RECHERCHE LIBRE (search) : Tout mot-clé important non classé ailleurs.
        
        SÉCURITÉ :
        - Si la requête est hors-sujet (pas d'hôtel, pas au Bénin, ou absurde), remplis uniquement "noMatchReason" avec une explication amicale.
        
        FORMAT DE RÉPONSE (JSON UNIQUEMENT) :
        {
          "city": string | null,
          "minPrice": number | null,
          "maxPrice": number | null,
          "stars": number | null,
          "roomType": string | null,
          "amenities": string[] | null,
          "vibe": string | null,
          "search": string | null,
          "noMatchReason": string | null
        }
      `;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
         const filters = JSON.parse(jsonMatch[0]);
         
         if (filters.noMatchReason) {
           return { search: "non_existent_placeholder_" + Date.now() };
         }

         // Combine amenities and vibe into search string for better backend matching if not already there
         let enhancedSearch = filters.search || "";
         if (filters.amenities?.length) {
           enhancedSearch += " " + filters.amenities.join(" ");
         }
         if (filters.vibe) {
           enhancedSearch += " " + filters.vibe;
         }
         
         // If roomType is found but backend Search might not look for it specifically in the description,
         // we can also add it to search string if we want to be safe, but we have a roomType filter on backend
         
         filters.search = enhancedSearch.trim() || null;
         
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

export async function generateSmartResponse(
  guestMessage: string,
  hotelContext: string,
  managerInstructions: string
): Promise<string> {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    const prompt = `
      Tu es un assistant de conciergerie pour HôteEase.
      Tu dois répondre au message d'un client en te basant sur le contexte de l'hôtel et les instructions du gestionnaire.

      CONTEXTE HÔTEL : ${hotelContext}
      INSTRUCTIONS DU GÉRANT : ${managerInstructions}
      MESSAGE CLIENT : ${guestMessage}

      Réponds de manière polie, concise et professionnelle en français.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Gemini Smart Response Error:", error);
    return "Désolé, je ne peux pas générer de réponse pour le moment.";
  }
}
