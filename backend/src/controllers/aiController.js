import {
  generateMessageSuggestions,
  rewriteMessagePolitely,
  translateMessage,
  generateReplySuggestions,
  detectSpam,
  detectEmergency,
  summarizeMessage,
} from '../services/aiService.js';
import { asyncHandler } from '../utils/helpers.js';

export const getSuggestions = asyncHandler(async (req, res) => {
  const { category, context } = req.body;
  const suggestions = await generateMessageSuggestions(category, context);
  res.status(200).json({ success: true, suggestions });
});

export const rewriteMessage = asyncHandler(async (req, res) => {
  const { message } = req.body;
  const rewritten = await rewriteMessagePolitely(message);
  res.status(200).json({ success: true, rewritten });
});

export const translate = asyncHandler(async (req, res) => {
  const { message, language } = req.body;
  const translated = await translateMessage(message, language);
  res.status(200).json({ success: true, translated });
});

export const getReplySuggestions = asyncHandler(async (req, res) => {
  const { message, category } = req.body;
  const suggestions = await generateReplySuggestions(message, category);
  res.status(200).json({ success: true, suggestions });
});

export const checkSpam = asyncHandler(async (req, res) => {
  const { message } = req.body;
  const isSpam = await detectSpam(message);
  res.status(200).json({ success: true, isSpam });
});

export const checkEmergency = asyncHandler(async (req, res) => {
  const { message, category } = req.body;
  const isEmergency = await detectEmergency(message, category);
  res.status(200).json({ success: true, isEmergency });
});

export const getSummary = asyncHandler(async (req, res) => {
  const { message } = req.body;
  const summary = await summarizeMessage(message);
  res.status(200).json({ success: true, summary });
});
