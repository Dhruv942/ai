require('dotenv').config();

console.log('🔍 Testing LangChain fix...');

// Test environment variables
console.log('📋 Environment variables:');
console.log('- USE_LANGCHAIN:', process.env.USE_LANGCHAIN || 'false (default)');
console.log('- OPENAI_API_KEY:', process.env.OPENAI_API_KEY ? '✅ Set' : '❌ Not set');

// Test AI service
console.log('\n🤖 Testing AI Service...');
try {
  const AIService = require('./src/services/aiService');
  const aiService = new AIService();
  
  console.log('- AI Service mode:', aiService.useLangChain ? 'LangChain' : 'OpenAI');
  
  // Test mindmap generation with simple content
  console.log('\n🧠 Testing mindmap generation...');
  const testContent = 'Artificial Intelligence is a branch of computer science that focuses on creating intelligent machines. Machine Learning is a subset of AI that enables computers to learn without being explicitly programmed. Deep Learning is a subset of machine learning that uses neural networks with multiple layers.';
  
  const mindMap = await aiService.generateMindMap(testContent);
  console.log('✅ Mindmap generated successfully!');
  console.log('📊 Mindmap topic:', mindMap.topic);
  console.log('📊 Subtopic count:', mindMap.subtopics?.length || 0);
  
} catch (error) {
  console.log('❌ Error:', error.message);
  console.log('❌ Stack:', error.stack);
}

console.log('\n🏁 LangChain fix test completed!');

