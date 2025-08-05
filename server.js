const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize Google Generative AI
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);

// Middleware
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", "'unsafe-inline'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            imgSrc: ["'self'", "data:", "https:"],
        },
    },
}));
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Store conversations in memory (in production, use a database)
const conversations = new Map();

// Retry logic for Gemini API calls
async function callGeminiWithRetry(apiCall, maxRetries = 3, baseDelay = 1000) {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            return await apiCall();
        } catch (error) {
            // Check if it's a rate limit error or server error
            if ((error.status === 429 || error.status >= 500 || error.message?.includes('RATE_LIMIT')) && attempt < maxRetries) {
                const delay = baseDelay * Math.pow(2, attempt - 1); // Exponential backoff
                console.log(`⏱️  Rate limit hit, retrying in ${delay}ms (attempt ${attempt}/${maxRetries})`);
                await new Promise(resolve => setTimeout(resolve, delay));
                continue;
            }
            throw error; // Re-throw if not retryable or max retries reached
        }
    }
}

// Predefined system prompts for learning different aspects
const SYSTEM_PROMPTS = {
    assistant: "You are Gemini, Google's helpful AI assistant. Be concise and friendly.",
    creative: "You are Gemini, a creative writing assistant. Help users with storytelling, poetry, and creative projects. Be imaginative and inspiring.",
    teacher: "You are Gemini, a patient teacher who explains concepts clearly with examples. Break down complex topics step-by-step.",
    coder: "You are Gemini, a programming expert who provides clean, well-commented code solutions. Focus on best practices and maintainable code.",
    philosopher: "You are Gemini, a thoughtful philosopher who explores deep questions and ideas. Encourage critical thinking and multiple perspectives."
};

// Chat endpoint
app.post('/api/chat', async (req, res) => {
    try {
        const {
            message,
            conversationId,
            systemPrompt = 'assistant',
            temperature = 0.7,
            maxTokens = 100,
            model = 'gemini-1.5-flash'
        } = req.body;

        if (!message) {
            return res.status(400).json({ error: 'Message is required' });
        }

        if (!process.env.GOOGLE_API_KEY) {
            return res.status(500).json({
                error: 'Google API key not configured. Please add GOOGLE_API_KEY to your .env file'
            });
        }

        // Get or create conversation
        let conversation = conversations.get(conversationId) || [];

        // Add user message to conversation
        conversation.push({ role: 'user', parts: [{ text: message }] });

        // Get the model
        const geminiModel = genAI.getGenerativeModel({
            model: model,
            systemInstruction: SYSTEM_PROMPTS[systemPrompt] || SYSTEM_PROMPTS.assistant,
            generationConfig: {
                temperature: parseFloat(temperature),
                maxOutputTokens: parseInt(maxTokens),
            }
        });

        // Prepare chat history for Gemini (convert to Gemini format)
        const history = conversation.slice(-10).map(msg => ({
            role: msg.role === 'assistant' ? 'model' : 'user',
            parts: msg.parts
        }));

        // Call Gemini API with retry logic
        const completion = await callGeminiWithRetry(async () => {
            const chat = geminiModel.startChat({ history: history.slice(0, -1) }); // Exclude current message
            const result = await chat.sendMessage(message);
            return result;
        });

        const aiResponse = completion.response.text();

        // Add AI response to conversation
        conversation.push({ role: 'model', parts: [{ text: aiResponse }] });
        conversations.set(conversationId, conversation);

        // Calculate usage (Gemini doesn't provide detailed token counts in free tier)
        const estimatedInputTokens = Math.ceil(message.length / 4);
        const estimatedOutputTokens = Math.ceil(aiResponse.length / 4);

        res.json({
            response: aiResponse,
            conversationId,
            usage: {
                input_tokens: estimatedInputTokens,
                output_tokens: estimatedOutputTokens,
                total_tokens: estimatedInputTokens + estimatedOutputTokens
            },
            model: model
        });

    } catch (error) {
        console.error('Chat error:', error);

        let userFriendlyMessage = error.message || 'An error occurred while processing your request';
        let statusCode = 500;

        if (error.status === 429 || error.message?.includes('RATE_LIMIT')) {
            userFriendlyMessage = '⏳ Rate limit exceeded. Please wait a moment and try again. The server will automatically retry.';
            statusCode = 429;
        } else if (error.status === 401 || error.message?.includes('API_KEY')) {
            userFriendlyMessage = '🔑 Invalid API key. Please check your Google API key configuration.';
            statusCode = 401;
        } else if (error.message?.includes('quota') || error.message?.includes('QUOTA')) {
            userFriendlyMessage = '💳 Quota exceeded. Please check your Google Cloud billing at https://console.cloud.google.com/';
            statusCode = 429;
        } else if (error.message?.includes('SAFETY')) {
            userFriendlyMessage = '🛡️ Content blocked by safety filters. Please rephrase your message.';
            statusCode = 400;
        }

        res.status(statusCode).json({
            error: userFriendlyMessage,
            technical_error: error.message,
            help_url: error.status === 429 ? 'https://console.cloud.google.com/' : null
        });
    }
});

// Get conversation history
app.get('/api/conversation/:id', (req, res) => {
    const conversation = conversations.get(req.params.id) || [];
    res.json({ messages: conversation });
});

// Clear conversation
app.delete('/api/conversation/:id', (req, res) => {
    conversations.delete(req.params.id);
    res.json({ message: 'Conversation cleared' });
});

// Get available system prompts
app.get('/api/system-prompts', (req, res) => {
    res.json(SYSTEM_PROMPTS);
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Serve the main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`🚀 LLM Learning Chat server running on http://localhost:${PORT}`);
    console.log('🌟 Now powered by Gemini 1.5 Flash - Fast AI with generous free tier!');
    console.log('📚 This project teaches LLM basics including:');
    console.log('   • Prompt engineering');
    console.log('   • Parameter tuning (temperature, max tokens)');
    console.log('   • Conversation management');
    console.log('   • System prompts and their effects');
    if (!process.env.GOOGLE_API_KEY) {
        console.log('⚠️  Warning: GOOGLE_API_KEY not found in environment variables');
        console.log('   Create a .env file with your Google API key to enable chat functionality');
        console.log('   Get your API key at: https://ai.google.dev/');
    }
}); 