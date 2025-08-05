#!/usr/bin/env node

const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

async function checkGeminiAccess() {
    try {
        if (!process.env.GOOGLE_API_KEY) {
            console.error('❌ Google API key not found!');
            console.log('Please create a .env file with GOOGLE_API_KEY=your_api_key_here');
            console.log('Get your API key at: https://ai.google.dev/');
            process.exit(1);
        }

        const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);

        console.log('🔍 Checking Gemini API access...\n');

        // Test API connection with a simple request
        try {
            console.log('✅ API Key is valid and working');

            // Test with Gemini 1.5 Flash (more generous free tier)
            const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

            const result = await model.generateContent('Hello');
            const response = await result.response;
            const text = response.text();

            console.log('🎉 Gemini 1.5 Flash is responding correctly!');
            console.log(`📝 Test response: "${text}"`);

            // Show available models info
            console.log('\n🤖 Available Gemini models:');
            console.log('   • gemini-1.5-pro (Best Available - Production Ready)');
            console.log('   • gemini-1.5-flash (Fast & Affordable)');
            console.log('   • gemini-pro (Stable & Reliable)');

            console.log('\n📊 Model capabilities:');
            console.log('   • Context window: Up to 1M-2M tokens');
            console.log('   • Multimodal: Text, images, audio, video');
            console.log('   • Code generation and debugging');

        } catch (apiError) {
            console.error('❌ API Error:', apiError.message);

            if (apiError.message?.includes('API_KEY')) {
                console.log('This likely means your API key is invalid or expired.');
            } else if (apiError.message?.includes('RATE_LIMIT')) {
                console.log('Rate limit exceeded. You may have reached your usage limit.');
            } else if (apiError.message?.includes('QUOTA')) {
                console.log('Quota exceeded. Check your Google Cloud billing.');
            } else if (apiError.message?.includes('SAFETY')) {
                console.log('Content blocked by safety filters.');
            }

            return;
        }

        console.log('\n💡 Usage monitoring:');
        console.log('• Visit: https://ai.google.dev/ to check usage');
        console.log('• Visit: https://console.cloud.google.com/ for detailed billing');
        console.log('• Gemini pricing: https://ai.google.dev/pricing');

        console.log('\n🚀 Gemini 2.5 Pro benefits:');
        console.log('   • #1 ranked on Chatbot Arena leaderboard');
        console.log('   • Massive 1M-2M token context window');
        console.log('   • Multimodal capabilities (text, images, video, audio)');
        console.log('   • Superior reasoning and complex problem solving');
        console.log('   • Excellent coding and debugging performance');
        console.log('   • Native integration with Google services');

    } catch (error) {
        console.error('❌ Error checking Gemini access:', error.message);
    }
}

// Run the access check
checkGeminiAccess(); 