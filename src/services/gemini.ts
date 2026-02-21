import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function generateWorkoutPlan(userGoals: string, fitnessLevel: string) {
  const prompt = `
    Kullanıcı hedefleri: ${userGoals}
    Fitness seviyesi: ${fitnessLevel}
    
    Lütfen bu kullanıcı için 3 günlük bir antrenman planı oluştur. 
    Her gün için 3 egzersiz öner. 
    Yanıtı JSON formatında ver.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          days: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                day: { type: Type.STRING },
                exercises: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      reps: { type: Type.STRING },
                      description: { type: Type.STRING }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  });

  return JSON.parse(response.text || "{}");
}

export async function chatWithCoach(message: string, history: { role: 'user' | 'model', parts: { text: string }[] }[], workoutPlan?: any) {
  const chatWithHistory = ai.chats.create({
    model: "gemini-3-flash-preview",
    history: history,
    config: {
      systemInstruction: `Sen ıdmancım.az platformunun profesyonel fitness koçusun. 
      Kullanıcının mevcut antrenman planı: ${JSON.stringify(workoutPlan || "Henüz plan oluşturulmadı")}.
      Kullanıcının sorularını motive edici, disiplinli ve doğa odaklı bir dille yanıtla. 
      Yanıtların kısa, öz ve uygulanabilir olsun.`,
    },
  });

  const response = await chatWithHistory.sendMessage({ message });
  return response.text;
}
