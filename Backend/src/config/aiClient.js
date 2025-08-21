const OpenAI = require('openai');
const { ChatOpenAI } = require('@langchain/openai');
const { PromptTemplate } = require('@langchain/core/prompts');
const { StringOutputParser } = require('@langchain/core/output_parsers');

// OpenAI API Key - Use environment variable for hosted deployment
const openaiApiKey = process.env.OPENAI_API_KEY || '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';

if (!openaiApiKey) {
  console.warn('⚠️  Missing OpenAI API key - AI features will be disabled');
} else {
  console.log('✅ OpenAI API key configured successfully');
}

// Standard OpenAI client for direct API calls
const aiClient = openaiApiKey ? new OpenAI({ 
  apiKey: openaiApiKey 
}) : null;

// LangChain OpenAI client
const langChainClient = openaiApiKey ? new ChatOpenAI({
  openAIApiKey: openaiApiKey,
  modelName: 'gpt-4o-mini',
  temperature: 0.7,
}) : null;

// LangChain output parser
const outputParser = new StringOutputParser();

module.exports = {
  aiClient,
  langChainClient,
  PromptTemplate,
  outputParser
};

