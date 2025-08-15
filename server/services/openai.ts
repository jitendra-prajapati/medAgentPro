import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY_ENV_VAR || ""
});

export interface SOAPNote {
  subjective: string;
  objective: string;
  assessment: string;
  plan: string;
}

export async function generateSOAPNote(transcript: string, patientHistory?: string): Promise<SOAPNote> {
  try {
    const prompt = `You are an expert medical AI assistant. Generate a SOAP note from the following consultation transcript. 

${patientHistory ? `Patient History: ${patientHistory}` : ''}

Consultation Transcript:
${transcript}

Please provide a structured SOAP note in JSON format with the following fields:
- subjective: Patient's reported symptoms and concerns
- objective: Observable clinical findings and examination results
- assessment: Clinical diagnosis and evaluation
- plan: Treatment plan and follow-up recommendations

Ensure the response is professional, accurate, and follows medical documentation standards.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a medical documentation expert. Generate structured SOAP notes from consultation transcripts. Respond only with valid JSON.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      subjective: result.subjective || "",
      objective: result.objective || "",
      assessment: result.assessment || "",
      plan: result.plan || "",
    };
  } catch (error) {
    console.error("Error generating SOAP note:", error);
    throw new Error("Failed to generate SOAP note: " + (error as Error).message);
  }
}

export async function provideClinicalAssistance(query: string, context?: string): Promise<string> {
  try {
    const prompt = `You are an AI medical assistant providing evidence-based clinical support to healthcare professionals. 

${context ? `Clinical Context: ${context}` : ''}

Healthcare Professional Query: ${query}

Please provide a helpful, accurate response based on current medical knowledge and best practices. Include relevant clinical guidelines, differential diagnoses, or treatment recommendations as appropriate.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a clinical decision support AI providing evidence-based medical assistance to healthcare professionals. Always emphasize the importance of clinical judgment and direct patient evaluation.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    return response.choices[0].message.content || "I apologize, but I couldn't generate a response to your query.";
  } catch (error) {
    console.error("Error providing clinical assistance:", error);
    throw new Error("Failed to provide clinical assistance: " + (error as Error).message);
  }
}

export async function generatePrescriptionSuggestions(symptoms: string, patientAge: number, allergies?: string): Promise<string[]> {
  try {
    const prompt = `As a clinical AI assistant, suggest appropriate medications for the following case:

Symptoms: ${symptoms}
Patient Age: ${patientAge}
${allergies ? `Known Allergies: ${allergies}` : 'No known allergies'}

Provide a list of potential medication suggestions with dosages. Consider contraindications and drug interactions. Format as a JSON array of strings.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a pharmaceutical AI assistant. Provide medication suggestions while emphasizing the need for proper medical evaluation. Respond with JSON array of medication suggestions.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || '{"suggestions": []}');
    return result.suggestions || [];
  } catch (error) {
    console.error("Error generating prescription suggestions:", error);
    throw new Error("Failed to generate prescription suggestions: " + (error as Error).message);
  }
}
