import { GoogleGenAI } from '@google/genai';
import { Project } from '../models/Project';
import { Blog } from '../models/Blog';
import { Settings } from '../models/Settings';
import { getCache, setCache } from '../utils/redis';

const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({ apiKey });
} else {
  console.warn(
    'WARNING: GEMINI_API_KEY is not defined. AI integrations will run in simulation/mock mode.'
  );
}

const CHAT_MODEL = 'gemini-1.5-flash';
const CONTEXT_CACHE_KEY = 'ai:chat:context';

export interface IMessageAnalysis {
  sentiment: string;
  summary: string;
}

export const analyzeIncomingMessage = async (
  name: string,
  email: string,
  subject: string,
  messageText: string
): Promise<IMessageAnalysis> => {
  if (!ai) {
    // Return mock data if Gemini API key is missing
    return {
      sentiment: 'Inquiry',
      summary: `Message from ${name} regarding "${subject}": ${messageText.slice(0, 50)}...`,
    };
  }

  try {
    const prompt = `
      You are an automated lead capture and analysis engine for developer Abdul Rehman Qureshi's portfolio website.
      Analyze the following contact message submitted by a visitor.
      
      Sender Name: ${name}
      Sender Email: ${email}
      Message Subject: ${subject}
      Message Content: "${messageText}"
      
      Determine:
      1. The "sentiment" class of the message. Choose EXACTLY one from these values: "Job Offer", "Collaboration Proposal", "General Inquiry", "Spam", "Urgent Lead".
      2. A concise "summary" (maximum 15 words) that summarizes what the sender wants.
      
      Return ONLY a valid JSON object matching this schema. Do NOT wrap it in markdown code fences or add additional words:
      {
        "sentiment": "string",
        "summary": "string"
      }
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-1.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const text = response.text || '';
    const cleanText = text.trim();
    const result = JSON.parse(cleanText);

    return {
      sentiment: result.sentiment || 'General Inquiry',
      summary: result.summary || 'Inquiry regarding ' + subject,
    };
  } catch (error: any) {
    console.error('Error analyzing message with Gemini API:', error.message);
    // Graceful fallback to prevent server crashes
    return {
      sentiment: 'General Inquiry',
      summary: `Inquiry: "${subject}" from ${name}.`,
    };
  }
};

export interface ChatTurn {
  role: 'user' | 'ai';
  text: string;
}

/**
 * Build a compact knowledge base from the developer's live CMS data
 * (settings bio, projects, published blogs). Cached in Redis for 1 hour so
 * the chatbot doesn't hit MongoDB on every message — this is the "retrieval"
 * step of a lightweight, context-stuffing RAG approach.
 */
const buildPortfolioContext = async (): Promise<string> => {
  const cached = await getCache(CONTEXT_CACHE_KEY);
  if (cached && typeof cached === 'string') return cached;

  const [settings, projects, blogs] = await Promise.all([
    Settings.findOne().lean(),
    Project.find().select('title description techStack liveUrl githubUrl').sort({ orderIndex: 1 }).limit(20).lean(),
    Blog.find({ status: 'published' }).select('title summary tags').sort({ publishedAt: -1 }).limit(20).lean(),
  ]);

  const lines: string[] = [];

  if (settings) {
    lines.push(`ABOUT: ${settings.aboutSection?.bio || ''}`);
    lines.push(`ROLE: ${settings.heroSection?.subtitle || ''}`);
    lines.push(`SKILLS SUMMARY: ${settings.aboutSection?.skillsSummary || ''}`);
    if (settings.contactInfo?.email) lines.push(`CONTACT EMAIL: ${settings.contactInfo.email}`);
  }

  if (projects.length) {
    lines.push('\nPROJECTS:');
    projects.forEach((p: any) => {
      lines.push(`- ${p.title} [${(p.techStack || []).join(', ')}]: ${p.description}`);
    });
  }

  if (blogs.length) {
    lines.push('\nBLOG ARTICLES:');
    blogs.forEach((b: any) => {
      lines.push(`- ${b.title}: ${b.summary}`);
    });
  }

  const context = lines.join('\n');
  await setCache(CONTEXT_CACHE_KEY, context, 3600);
  return context;
};

const SYSTEM_PERSONA = `You are the AI Ambassador for Abdul Rehman Qureshi, an expert Full Stack AI Engineer.
Use ONLY the provided context to answer questions about his career, projects, skills, and articles.
Be professional, clear, and slightly humorous. Keep answers concise (2-4 sentences unless asked for detail).
If asked about salary or rates, politely recommend scheduling a call instead of quoting a number.
If the visitor seems interested in hiring or collaborating, encourage them to leave their contact details via the contact form.
If the answer isn't in the context, say you don't have that detail and suggest reaching out directly.`;

/**
 * Generate a chatbot reply grounded in the portfolio context.
 */
export const generateChatResponse = async (message: string, history: ChatTurn[] = []): Promise<string> => {
  if (!ai) {
    return "I'm currently running in offline demo mode (no AI key configured), but Abdul builds full-stack AI products with the MERN stack, Next.js, and the Gemini API. Use the contact form to reach him directly!";
  }

  try {
    const context = await buildPortfolioContext();

    // Map prior turns into Gemini's content format (last 8 turns to bound tokens).
    const recent = history.slice(-8);
    const contents = [
      ...recent.map((turn) => ({
        role: turn.role === 'ai' ? 'model' : 'user',
        parts: [{ text: turn.text }],
      })),
      { role: 'user', parts: [{ text: message }] },
    ];

    const response = await ai.models.generateContent({
      model: CHAT_MODEL,
      contents,
      config: {
        systemInstruction: `${SYSTEM_PERSONA}\n\n--- CONTEXT ---\n${context}`,
        temperature: 0.6,
        maxOutputTokens: 500,
      },
    });

    return (
      response.text?.trim() ||
      "I couldn't generate a response just now. Please try rephrasing, or reach out via the contact form."
    );
  } catch (error: any) {
    console.error('Error generating chat response with Gemini API:', error.message);
    return 'My AI service is briefly unavailable. Please try again in a moment, or use the contact form to reach Abdul directly.';
  }
};
