/**
 * Newell AI Integration
 * Provides AI-powered insights for financial data
 */

import { Transaction } from '@/types/transaction';

const NEWELL_API_URL = process.env.EXPO_PUBLIC_NEWELL_API_URL || 'https://newell.staging.fastshot.ai';
const PROJECT_ID = process.env.EXPO_PUBLIC_PROJECT_ID || '9200b6ee-7f20-454e-820f-4a58b1d4b064';

export interface NewellTextRequest {
  project_id: string;
  prompt: string;
  model?: string;
  max_tokens?: number;
  temperature?: number;
  inject_branding?: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

/**
 * Generate text using Newell AI
 */
export async function generateText(prompt: string): Promise<string> {
  try {
    const response = await fetch(`${NEWELL_API_URL}/v1/generate/text`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        project_id: PROJECT_ID,
        prompt: prompt,
        max_tokens: 500,
        temperature: 0.7,
      } as NewellTextRequest),
    });

    if (!response.ok) {
      if (response.status === 403) {
        throw new Error('Project validation failed. Please check your project ID.');
      }
      throw new Error(`API error: ${response.status}`);
    }

    return await response.text();
  } catch (error) {
    console.error('Error generating text:', error);
    throw error;
  }
}

/**
 * Format transactions into context for AI
 */
export function formatTransactionsForAI(transactions: Transaction[]): string {
  if (transactions.length === 0) {
    return 'No transactions available.';
  }

  const formatted = transactions.map((t) => {
    const date = new Date(t.date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    const type = t.type === 'income' ? 'Income' : 'Expense';
    const note = t.note ? ` (${t.note})` : '';
    return `- ${date}: ${type} - $${t.amount.toFixed(2)} in ${t.category}${note}`;
  }).join('\n');

  return `Transaction History (${transactions.length} transactions):\n${formatted}`;
}

/**
 * Generate proactive financial summary
 */
export async function generateProactiveSummary(transactions: Transaction[]): Promise<string> {
  const context = formatTransactionsForAI(transactions);

  const prompt = `You are Finviz AI, a personal finance assistant. Analyze the following transaction data and provide a brief, helpful summary (2-3 sentences) highlighting:
1. Key spending patterns or trends
2. Any notable changes or observations
3. A simple actionable insight

${context}

Provide a friendly, conversational summary that helps the user understand their financial situation better. Keep it concise and positive.`;

  return await generateText(prompt);
}

/**
 * Answer user question about their finances
 */
export async function askFinvizAI(
  question: string,
  transactions: Transaction[],
  chatHistory?: ChatMessage[]
): Promise<string> {
  const context = formatTransactionsForAI(transactions);

  // Build conversation context
  let conversationContext = '';
  if (chatHistory && chatHistory.length > 0) {
    const recentHistory = chatHistory.slice(-6); // Last 3 exchanges
    conversationContext = '\n\nPrevious conversation:\n' + recentHistory
      .map((msg) => `${msg.role === 'user' ? 'User' : 'Finviz AI'}: ${msg.content}`)
      .join('\n');
  }

  const prompt = `You are Finviz AI, a helpful and friendly personal finance assistant. Answer the user's question about their financial transactions.

${context}${conversationContext}

User's question: ${question}

Provide a clear, concise, and helpful answer. Use specific numbers from the data when relevant. Keep your response friendly and conversational.`;

  return await generateText(prompt);
}

/**
 * Test Newell AI connection
 */
export async function testNewellConnection(): Promise<boolean> {
  try {
    const response = await generateText('Hello! This is a test.');
    return response.length > 0;
  } catch (error) {
    console.error('Newell connection test failed:', error);
    return false;
  }
}
