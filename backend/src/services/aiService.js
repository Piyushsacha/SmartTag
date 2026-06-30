import { getModel } from '../config/gemini.js';
import { AppError } from '../utils/helpers.js';

const safeGenerate = async (prompt) => {
  if (!process.env.GEMINI_API_KEY) {
    throw new AppError('AI service not configured', 503);
  }

  try {
    const model = getModel();
    const result = await model.generateContent(prompt);
    return result.response.text().trim();
  } catch (error) {
    console.error('Gemini API Error:', error.message);
    throw new AppError('AI service temporarily unavailable', 503);
  }
};

export const generateMessageSuggestions = async (category, context = '') => {
  const prompt = `You are a helpful assistant for SmartTag, a vehicle communication platform.
Generate 3 polite, concise anonymous messages (max 150 chars each) for category: "${category}".
${context ? `Context: ${context}` : ''}
Return ONLY a JSON array of 3 strings, no markdown.`;

  const response = await safeGenerate(prompt);
  try {
    const cleaned = response.replace(/```json\n?|\n?```/g, '').trim();
    return JSON.parse(cleaned);
  } catch {
    return response.split('\n').filter((l) => l.trim()).slice(0, 3);
  }
};

export const rewriteMessagePolitely = async (message) => {
  const prompt = `Rewrite this message to be polite and respectful while keeping the same meaning.
Original: "${message}"
Return ONLY the rewritten message, no quotes or explanation.`;
  return safeGenerate(prompt);
};

export const translateMessage = async (message, targetLanguage) => {
  const prompt = `Translate the following message to ${targetLanguage}. Return ONLY the translation.
Message: "${message}"`;
  return safeGenerate(prompt);
};

export const detectSpam = async (message) => {
  const prompt = `Analyze if this message is spam, promotional, or abusive. Reply with ONLY "true" or "false".
Message: "${message}"`;
  const result = await safeGenerate(prompt);
  return result.toLowerCase().includes('true');
};

export const detectEmergency = async (message, category) => {
  if (category === 'Emergency' || category === 'Accident') return true;

  const prompt = `Is this vehicle-related message an emergency requiring immediate attention?
Reply ONLY "true" or "false".
Category: ${category}
Message: "${message}"`;
  const result = await safeGenerate(prompt);
  return result.toLowerCase().includes('true');
};

export const summarizeMessage = async (message) => {
  const prompt = `Summarize this vehicle communication message in one sentence (max 100 chars):
"${message}"`;
  return safeGenerate(prompt);
};

export const generateReplySuggestions = async (originalMessage, category) => {
  const prompt = `As a vehicle owner receiving an anonymous message, generate 3 polite reply suggestions.
Category: ${category}
Original message: "${originalMessage}"
Return ONLY a JSON array of 3 strings, max 150 chars each.`;

  const response = await safeGenerate(prompt);
  try {
    const cleaned = response.replace(/```json\n?|\n?```/g, '').trim();
    return JSON.parse(cleaned);
  } catch {
    return response.split('\n').filter((l) => l.trim()).slice(0, 3);
  }
};

export const analyzeSentiment = async (message) => {
  const prompt = `Analyze sentiment of this message. Reply with ONLY one word: positive, neutral, negative, or rude.
Message: "${message}"`;
  const result = await safeGenerate(prompt);
  const sentiment = result.toLowerCase().trim();
  if (['positive', 'neutral', 'negative', 'rude'].includes(sentiment)) return sentiment;
  return 'neutral';
};
