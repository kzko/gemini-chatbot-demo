# 🤖 LLM Chat Bot 

## 🚀 Quick Start

### Prerequisites

- Node.js (version 14 or higher)
- An OpenAI API key ([get one here](https://platform.openai.com/api-keys))

### Installation

1. **Clone or download this project**

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up your API key**
   ```bash
   # Copy the example environment file
   cp .env.example .env
   
   # Edit .env and add your OpenAI API key
   # OPENAI_API_KEY=your_actual_api_key_here
   ```

4. **Start the server**
   ```bash
   npm start
   ```

5. **Open your browser**
   Visit `http://localhost:3000` to start learning!

## 🎛️ Interactive Controls

### System Prompts
Experiment with different AI personalities:
- **General Assistant**: Helpful and balanced responses
- **Creative Writer**: Focused on storytelling and creativity
- **Patient Teacher**: Educational explanations with examples
- **Programming Expert**: Code-focused responses
- **Philosopher**: Deep, thoughtful discussions

### Temperature (0.0 - 1.0)
- **Low (0.1-0.3)**: Consistent, focused, predictable responses
- **Medium (0.4-0.7)**: Balanced creativity and coherence
- **High (0.8-1.0)**: Creative, varied, sometimes unpredictable

### Max Tokens (50-500)
Controls response length. Remember: ~4 characters = 1 token

### Model Selection
- **GPT-3.5 Turbo**: Faster, cheaper, good for most tasks
- **GPT-4**: More capable, slower, more expensive

## 🧪 Suggested Experiments

### 1. Temperature Testing
Ask "Write a short story about a robot" with different temperatures:
- Try 0.1, 0.5, and 0.9
- Notice how creativity and unpredictability change

### 2. System Prompt Comparison
Ask "Explain what artificial intelligence is" with different system prompts:
- Compare teacher vs. philosopher vs. assistant responses

### 3. Token Limits
Set max tokens to 50, then 200:
- See how response length affects completeness

### 4. Model Comparison
Ask the same complex question with both GPT-3.5 and GPT-4:
- Notice differences in depth and capability

## 💡 Learning Tips

1. **Start Simple**: Begin with basic questions to understand the interface
2. **Change One Thing**: Modify one parameter at a time to see its effect
3. **Compare Responses**: Ask the same question with different settings
4. **Observe Costs**: Watch the token usage to understand pricing
5. **Experiment**: Try edge cases (very high/low temperatures, short/long responses)

## 🔍 Understanding the Code

### Backend (`server.js`)
- **Express.js**: Web server framework
- **OpenAI API**: Integration with GPT models
- **Conversation Memory**: Stores chat history in memory
- **Parameter Control**: Accepts and validates user settings

### Frontend (`public/`)
- **Vanilla JavaScript**: No complex frameworks to learn
- **Real-time Updates**: Live parameter adjustment
- **Responsive Design**: Works on desktop and mobile
- **Cost Estimation**: Shows approximate API costs

## 📚 Next Steps

Once you're comfortable with this project, consider:

1. **Add New Features**:
   - Different AI models (Claude, Llama, etc.)
   - Conversation export/import
   - Custom system prompts
   - Response comparison view

2. **Learn Advanced Concepts**:
   - Fine-tuning models
   - Embeddings and semantic search
   - Function calling
   - Retrieval-Augmented Generation (RAG)

3. **Build Related Projects**:
   - Document summarizer
   - Code explanation tool
   - Creative writing assistant
   - Q&A system with your own data

## 🔧 Development

### Run in Development Mode
```bash
npm run dev
```

Uses `nodemon` for auto-restart on file changes.

### Project Structure
```
llm-learning-chat/
├── server.js              # Main server file
├── package.json           # Dependencies and scripts
├── .env.example           # Environment variables template
├── README.md             # This file
└── public/               # Frontend files
    ├── index.html        # Main page
    ├── styles.css        # Styling
    └── script.js         # Client-side JavaScript
```

## ⚠️ Important Notes

- **API Costs**: Each message costs money. GPT-4 is more expensive than GPT-3.5
- **Rate Limits**: OpenAI has usage limits per minute/hour
- **API Key Security**: Never commit your `.env` file to version control
- **Memory**: Conversation history is stored in memory and will reset when server restarts

## 🤝 Contributing

This is a learning project! Feel free to:
- Add new features
- Improve the UI
- Add educational content
- Fix bugs
- Share your experiments

## 📄 License

MIT License - feel free to use this for learning and education!

---

**Happy Learning! 🚀**

Start by asking the AI to explain what it does, then experiment with different settings to see how the responses change! 