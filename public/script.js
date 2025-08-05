class LLMChat {
    constructor() {
        this.conversationId = this.generateId();
        this.isLoading = false;
        this.initializeElements();
        this.bindEvents();
        this.updateSliderValues();
    }

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    initializeElements() {
        // UI Elements
        this.messageInput = document.getElementById('messageInput');
        this.sendBtn = document.getElementById('sendBtn');
        this.messages = document.getElementById('messages');
        this.status = document.getElementById('status');
        this.usageInfo = document.getElementById('usageInfo');
        this.clearBtn = document.getElementById('clearChat');

        // Controls
        this.systemPrompt = document.getElementById('systemPrompt');
        this.temperature = document.getElementById('temperature');
        this.maxTokens = document.getElementById('maxTokens');
        this.model = document.getElementById('model');

        // Value displays
        this.tempValue = document.getElementById('tempValue');
        this.tokensValue = document.getElementById('tokensValue');
    }

    bindEvents() {
        // Send message events
        this.sendBtn.addEventListener('click', () => this.sendMessage());
        this.messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });

        // Clear chat
        this.clearBtn.addEventListener('click', () => this.clearConversation());

        // Parameter updates
        this.temperature.addEventListener('input', () => {
            this.tempValue.textContent = this.temperature.value;
        });

        this.maxTokens.addEventListener('input', () => {
            this.tokensValue.textContent = this.maxTokens.value;
        });

        // Auto-resize input
        this.messageInput.addEventListener('input', () => {
            this.messageInput.style.height = 'auto';
            this.messageInput.style.height = this.messageInput.scrollHeight + 'px';
        });
    }

    updateSliderValues() {
        this.tempValue.textContent = this.temperature.value;
        this.tokensValue.textContent = this.maxTokens.value;
    }

    setStatus(message, type = 'success') {
        this.status.textContent = message;
        this.status.className = `status ${type}`;
    }

    addMessage(content, sender, isHTML = false) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}`;

        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';

        if (isHTML) {
            contentDiv.innerHTML = content;
        } else {
            contentDiv.textContent = content;
        }

        messageDiv.appendChild(contentDiv);
        this.messages.appendChild(messageDiv);

        // Scroll to bottom
        this.messages.scrollTop = this.messages.scrollHeight;

        return messageDiv;
    }

    showTypingIndicator() {
        const typingDiv = this.addMessage('AI is thinking<span class="loading-dots"></span>', 'assistant', true);
        typingDiv.id = 'typing-indicator';
        return typingDiv;
    }

    removeTypingIndicator() {
        const typingIndicator = document.getElementById('typing-indicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    async sendMessage() {
        const message = this.messageInput.value.trim();
        if (!message || this.isLoading) return;

        // Add user message to chat
        this.addMessage(message, 'user');
        this.messageInput.value = '';
        this.messageInput.style.height = 'auto';

        // Show loading state
        this.isLoading = true;
        this.sendBtn.disabled = true;
        this.setStatus('Sending message...', 'loading');
        const typingIndicator = this.showTypingIndicator();

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    message,
                    conversationId: this.conversationId,
                    systemPrompt: this.systemPrompt.value,
                    temperature: parseFloat(this.temperature.value),
                    maxTokens: parseInt(this.maxTokens.value),
                    model: this.model.value
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to send message');
            }

            // Remove typing indicator and add AI response
            this.removeTypingIndicator();
            this.addMessage(data.response, 'assistant');

            // Update usage info
            if (data.usage) {
                this.updateUsageInfo(data.usage, data.model);
            }

            this.setStatus('Ready to chat!');

        } catch (error) {
            console.error('Chat error:', error);
            this.removeTypingIndicator();
            this.addMessage(`Error: ${error.message}`, 'system', false);
            this.setStatus('Error occurred', 'error');
        } finally {
            this.isLoading = false;
            this.sendBtn.disabled = false;
            this.messageInput.focus();
        }
    }

    updateUsageInfo(usage, model) {
        const cost = this.estimateCost(usage, model);
        this.usageInfo.innerHTML = `
            <strong>Usage:</strong> 
            ${usage.input_tokens} input + ${usage.output_tokens} output = ${usage.input_tokens + usage.output_tokens} total tokens
            <strong>Model:</strong> ${model}
            <strong>Estimated cost:</strong> ~$${cost}
        `;
    }

    estimateCost(usage, model) {
        // Gemini cost estimates (as of 2025)
        const rates = {
            'gemini-1.5-pro': { input: 0.00125, output: 0.005 }, // per 1K tokens
            'gemini-1.5-flash': { input: 0.00003, output: 0.00012 },
            'gemini-pro': { input: 0.0005, output: 0.0015 }
        };

        const rate = rates[model] || rates['gemini-1.5-flash'];
        const inputCost = (usage.input_tokens / 1000) * rate.input;
        const outputCost = (usage.output_tokens / 1000) * rate.output;
        const totalCost = inputCost + outputCost;

        return totalCost.toFixed(5);
    }

    async clearConversation() {
        if (!confirm('Are you sure you want to clear the conversation?')) {
            return;
        }

        try {
            await fetch(`/api/conversation/${this.conversationId}`, {
                method: 'DELETE'
            });

            // Clear messages except the welcome message
            const systemMessage = this.messages.querySelector('.system-message');
            this.messages.innerHTML = '';
            if (systemMessage) {
                this.messages.appendChild(systemMessage);
            }

            // Generate new conversation ID
            this.conversationId = this.generateId();

            this.setStatus('Conversation cleared!');
            this.usageInfo.innerHTML = '';

        } catch (error) {
            console.error('Error clearing conversation:', error);
            this.setStatus('Error clearing conversation', 'error');
        }
    }
}

// Example prompts for learning
const EXAMPLE_PROMPTS = [
    "Explain what you do",
    "Write a short story about a robot",
    "Solve this math problem: 2x + 5 = 15",
    "What's the difference between AI and machine learning?",
    "Create a haiku about programming",
    "Explain recursion like I'm 5 years old",
    "What are the pros and cons of renewable energy?"
];

// Add example prompts to the interface
function addExamplePrompts() {
    const inputArea = document.querySelector('.input-area');
    const examplesDiv = document.createElement('div');
    examplesDiv.className = 'example-prompts';
    examplesDiv.innerHTML = `
        <div style="margin-bottom: 10px; font-size: 12px; color: #718096;">
            <strong>Try these examples:</strong>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 5px;">
            ${EXAMPLE_PROMPTS.map(prompt =>
        `<button class="example-btn" onclick="setPrompt('${prompt}')">${prompt}</button>`
    ).join('')}
        </div>
    `;

    inputArea.parentNode.insertBefore(examplesDiv, inputArea);
}

function setPrompt(prompt) {
    const messageInput = document.getElementById('messageInput');
    messageInput.value = prompt;
    messageInput.focus();
}

// Add example prompts styles
const style = document.createElement('style');
style.textContent = `
    .example-prompts {
        padding: 15px 20px;
        background: #f7fafc;
        border-top: 1px solid #e2e8f0;
    }
    
    .example-btn {
        padding: 5px 10px;
        background: #e2e8f0;
        border: none;
        border-radius: 15px;
        font-size: 11px;
        cursor: pointer;
        transition: background 0.2s;
    }
    
    .example-btn:hover {
        background: #cbd5e0;
    }
`;
document.head.appendChild(style);

// Initialize the chat when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new LLMChat();
    addExamplePrompts();
}); 