import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Server-side Gemini client helper
function getGeminiAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is not set in backend server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Health Check API
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString(), serverType: 'Express Node Backend' });
});

// JSON File-based Data Store for Questions
const DATA_FILE_PATH = path.join(process.cwd(), 'server', 'data', 'questions.json');

function loadQuestionsData(): any[] {
  try {
    if (fs.existsSync(DATA_FILE_PATH)) {
      const fileContent = fs.readFileSync(DATA_FILE_PATH, 'utf-8');
      return JSON.parse(fileContent);
    }
  } catch (err) {
    console.error('Failed to read questions.json:', err);
  }
  return [];
}

function saveQuestionsData(data: any[]): boolean {
  try {
    const dir = path.dirname(DATA_FILE_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE_PATH, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (err) {
    console.error('Failed to save questions.json:', err);
    return false;
  }
}

// 1. GET /api/questions - Fetch & Filter Questions
app.get('/api/questions', (req, res) => {
  try {
    let questions = loadQuestionsData();
    const { search, category, sortBy, bookmarked } = req.query;

    // Filter by Category
    if (category && typeof category === 'string' && category !== 'All') {
      questions = questions.filter((q) => q.category === category);
    }

    // Filter by Search
    if (search && typeof search === 'string' && search.trim().length > 0) {
      const query = search.toLowerCase().trim();
      questions = questions.filter(
        (q) =>
          q.title.toLowerCase().includes(query) ||
          q.content.toLowerCase().includes(query) ||
          (q.tags && q.tags.some((t: string) => t.toLowerCase().includes(query))) ||
          q.author.toLowerCase().includes(query) ||
          (q.codeSnippet && q.codeSnippet.toLowerCase().includes(query))
      );
    }

    // Filter by Bookmarked
    if (bookmarked === 'true') {
      questions = questions.filter((q) => q.isBookmarked);
    }

    // Sort
    if (sortBy === 'voted') {
      questions.sort((a, b) => b.votes - a.votes);
    } else if (sortBy === 'unanswered') {
      questions = questions.filter((q) => q.answerCount === 0);
    } else if (sortBy === 'solved') {
      questions = questions.filter((q) => q.isSolved);
    } else {
      // Default: newest
      questions.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    res.json({ success: true, count: questions.length, data: questions });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 2. GET /api/questions/:id - Get Single Question & Increment View Count
app.get('/api/questions/:id', (req, res) => {
  try {
    const questions = loadQuestionsData();
    const qIndex = questions.findIndex((q) => q.id === req.params.id);

    if (qIndex === -1) {
      res.status(404).json({ success: false, error: 'Question not found' });
      return;
    }

    // Increment view count
    questions[qIndex].views = (questions[qIndex].views || 0) + 1;
    saveQuestionsData(questions);

    res.json({ success: true, data: questions[qIndex] });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 3. POST /api/questions - Create New Question
app.post('/api/questions', (req, res) => {
  try {
    const { title, content, category, codeSnippet, language, tags, author, authorRole } = req.body;

    if (!title || !content) {
      res.status(400).json({ success: false, error: 'Title and content are required.' });
      return;
    }

    const questions = loadQuestionsData();
    const newQuestion = {
      id: `q-${Date.now()}`,
      title,
      content,
      category: category || 'General',
      codeSnippet: codeSnippet || '',
      language: language || 'typescript',
      tags: Array.isArray(tags) ? tags : [],
      author: author || 'AnonymousDev',
      authorAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop&crop=faces',
      authorRole: authorRole || 'Software Engineer',
      createdAt: new Date().toISOString(),
      votes: 0,
      views: 1,
      answerCount: 0,
      isSolved: false,
      isBookmarked: false,
      answers: [],
    };

    questions.unshift(newQuestion);
    saveQuestionsData(questions);

    res.status(201).json({ success: true, message: 'Question created successfully', data: newQuestion });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 4. POST /api/questions/:id/vote - Upvote / Downvote Question
app.post('/api/questions/:id/vote', (req, res) => {
  try {
    const { direction } = req.body; // 'up' | 'down'
    const questions = loadQuestionsData();
    const qIndex = questions.findIndex((q) => q.id === req.params.id);

    if (qIndex === -1) {
      res.status(404).json({ success: false, error: 'Question not found' });
      return;
    }

    const q = questions[qIndex];
    let voteDiff = 0;
    let newVote: 'up' | 'down' | undefined = direction;

    if (q.userVote === direction) {
      newVote = undefined;
      voteDiff = direction === 'up' ? -1 : 1;
    } else if (q.userVote) {
      voteDiff = direction === 'up' ? 2 : -2;
    } else {
      voteDiff = direction === 'up' ? 1 : -1;
    }

    q.votes = (q.votes || 0) + voteDiff;
    q.userVote = newVote;

    saveQuestionsData(questions);
    res.json({ success: true, votes: q.votes, userVote: q.userVote, question: q });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 5. POST /api/questions/:id/bookmark - Toggle Bookmark
app.post('/api/questions/:id/bookmark', (req, res) => {
  try {
    const questions = loadQuestionsData();
    const qIndex = questions.findIndex((q) => q.id === req.params.id);

    if (qIndex === -1) {
      res.status(404).json({ success: false, error: 'Question not found' });
      return;
    }

    questions[qIndex].isBookmarked = !questions[qIndex].isBookmarked;
    saveQuestionsData(questions);

    res.json({ success: true, isBookmarked: questions[qIndex].isBookmarked });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 6. POST /api/questions/:id/answers - Submit New Answer
app.post('/api/questions/:id/answers', (req, res) => {
  try {
    const { content, codeSnippet, language, author, authorBadge, isAI } = req.body;
    if (!content) {
      res.status(400).json({ success: false, error: 'Answer content is required.' });
      return;
    }

    const questions = loadQuestionsData();
    const qIndex = questions.findIndex((q) => q.id === req.params.id);

    if (qIndex === -1) {
      res.status(404).json({ success: false, error: 'Question not found' });
      return;
    }

    const q = questions[qIndex];
    const newAnswer = {
      id: `a-${q.id}-${Date.now()}`,
      questionId: q.id,
      author: author || (isAI ? 'Gemini AI Assistant' : 'DeveloperUser'),
      authorAvatar: isAI
        ? undefined
        : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces',
      authorBadge: authorBadge || (isAI ? 'AI Dev Mentor' : 'Community Member'),
      isAI: !!isAI,
      content,
      codeSnippet: codeSnippet || '',
      language: language || 'typescript',
      createdAt: new Date().toISOString(),
      votes: 0,
      isAccepted: false,
    };

    if (!q.answers) q.answers = [];
    q.answers.push(newAnswer);
    q.answerCount = q.answers.length;

    saveQuestionsData(questions);
    res.status(201).json({ success: true, answer: newAnswer, question: q });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 7. POST /api/questions/:id/answers/:answerId/vote - Vote on Answer
app.post('/api/questions/:id/answers/:answerId/vote', (req, res) => {
  try {
    const { direction } = req.body;
    const questions = loadQuestionsData();
    const q = questions.find((q) => q.id === req.params.id);

    if (!q) {
      res.status(404).json({ success: false, error: 'Question not found' });
      return;
    }

    const ans = q.answers?.find((a: any) => a.id === req.params.answerId);
    if (!ans) {
      res.status(404).json({ success: false, error: 'Answer not found' });
      return;
    }

    let voteDiff = 0;
    let newVote: 'up' | 'down' | undefined = direction;

    if (ans.userVote === direction) {
      newVote = undefined;
      voteDiff = direction === 'up' ? -1 : 1;
    } else if (ans.userVote) {
      voteDiff = direction === 'up' ? 2 : -2;
    } else {
      voteDiff = direction === 'up' ? 1 : -1;
    }

    ans.votes = (ans.votes || 0) + voteDiff;
    ans.userVote = newVote;

    saveQuestionsData(questions);
    res.json({ success: true, votes: ans.votes, userVote: ans.userVote, question: q });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// 8. POST /api/questions/:id/answers/:answerId/accept - Accept Answer
app.post('/api/questions/:id/answers/:answerId/accept', (req, res) => {
  try {
    const questions = loadQuestionsData();
    const q = questions.find((q) => q.id === req.params.id);

    if (!q) {
      res.status(404).json({ success: false, error: 'Question not found' });
      return;
    }

    q.answers.forEach((ans: any) => {
      ans.isAccepted = ans.id === req.params.answerId ? !ans.isAccepted : false;
    });

    q.isSolved = q.answers.some((ans: any) => ans.isAccepted);
    saveQuestionsData(questions);

    res.json({ success: true, isSolved: q.isSolved, question: q });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Multi-turn Programmer Chat API
app.post('/api/chat', async (req, res) => {
  try {
    const { model = 'gemini-3.5-flash', systemInstruction, history = [], message } = req.body;

    if (!message || typeof message !== 'string') {
      res.status(400).json({ error: 'Valid message string is required.' });
      return;
    }

    const ai = getGeminiAI();

    // Map conversation history into Gemini contents format
    const contents: any[] = [];

    if (Array.isArray(history)) {
      for (const h of history) {
        if (h.role && h.content) {
          contents.push({
            role: h.role === 'user' ? 'user' : 'model',
            parts: [{ text: h.content }],
          });
        }
      }
    }

    // Append latest message
    contents.push({
      role: 'user',
      parts: [{ text: message }],
    });

    // Valid model check and fallback
    const validModel = model || 'gemini-3.5-flash';

    const response = await ai.models.generateContent({
      model: validModel,
      contents,
      config: {
        systemInstruction: systemInstruction || 'You are an expert software developer and technical mentor helping programmers with high-quality, practical code, explanations, and architecture advice.',
        temperature: 0.7,
      },
    });

    const replyText = response.text || 'No response text received.';
    res.json({ reply: replyText, modelUsed: validModel });
  } catch (error: any) {
    console.error('Error in /api/chat:', error);
    res.status(500).json({
      error: error.message || 'An error occurred while communicating with Gemini AI.',
    });
  }
});

// Draft Answer Generator for Programmer Questions
app.post('/api/ai/draft-answer', async (req, res) => {
  try {
    const { title, category, questionContent, codeSnippet } = req.body;

    const ai = getGeminiAI();

    const prompt = `You are a Senior Principal Engineer reviewing a community question.
Question Title: ${title}
Category: ${category}
Question Description: ${questionContent}
${codeSnippet ? `Code Snippet:\n\`\`\`\n${codeSnippet}\n\`\`\`` : ''}

Provide a comprehensive, highly clear, and practical answer. Include code examples with best practices, root cause analysis if applicable, and performance or edge case tips. Keep explanations friendly and developer-focused.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        systemInstruction: 'You are a Senior Developer answering questions on DevAsk community forum.',
      },
    });

    res.json({ draft: response.text });
  } catch (error: any) {
    console.error('Error in /api/ai/draft-answer:', error);
    res.status(500).json({ error: error.message || 'Failed to generate AI answer draft.' });
  }
});

// Question Refiner and Tag Recommender
app.post('/api/ai/enhance-question', async (req, res) => {
  try {
    const { title, content, codeSnippet } = req.body;
    const ai = getGeminiAI();

    const prompt = `Analyze this programmer question:
Title: ${title}
Content: ${content}
${codeSnippet ? `Code:\n${codeSnippet}` : ''}

Suggest:
1. An improved, concise title
2. Recommended tags (3 to 5 tags, e.g. ["react", "typescript", "async"])
3. Category (one of: "Frontend", "Backend", "Database", "DevOps & Cloud", "System Design", "Algorithms & CS", "Security", "General")
4. Formatting advice or key missing details`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-flash-lite',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            improvedTitle: { type: Type.STRING },
            tags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            category: { type: Type.STRING },
            formattingTips: { type: Type.STRING },
          },
          required: ['improvedTitle', 'tags', 'category', 'formattingTips'],
        },
      },
    });

    let jsonResult;
    try {
      jsonResult = JSON.parse(response.text || '{}');
    } catch {
      jsonResult = {
        improvedTitle: title,
        tags: ['programming'],
        category: 'General',
        formattingTips: 'Ensure code formatting is clean.',
      };
    }

    res.json(jsonResult);
  } catch (error: any) {
    console.error('Error in /api/ai/enhance-question:', error);
    res.status(500).json({ error: error.message || 'Failed to enhance question.' });
  }
});

// Code Explanation & Refactoring Tool
app.post('/api/ai/explain-code', async (req, res) => {
  try {
    const { code, language = 'typescript' } = req.body;
    const ai = getGeminiAI();

    const prompt = `Analyze and explain this ${language} code:
\`\`\`${language}
${code}
\`\`\`

Provide:
1. High-level summary
2. Line-by-line explanation
3. Potential bugs or edge cases
4. Optimized/refactored version with modern idioms`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
    });

    res.json({ explanation: response.text });
  } catch (error: any) {
    console.error('Error in /api/ai/explain-code:', error);
    res.status(500).json({ error: error.message || 'Failed to explain code.' });
  }
});

// Vite Middleware for Dev and Static Serving for Production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DevAsk server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
