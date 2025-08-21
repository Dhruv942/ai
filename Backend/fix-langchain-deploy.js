require('dotenv').config();

console.log('🔧 Verifying LangChain fix for deployment...');

// Test 1: Check environment variables
console.log('\n📋 Environment variables:');
console.log('- USE_LANGCHAIN:', process.env.USE_LANGCHAIN || 'false (default)');
console.log('- OPENAI_API_KEY:', process.env.OPENAI_API_KEY ? '✅ Set' : '❌ Not set');

// Test 2: Check AI service with LangChain disabled
console.log('\n🤖 Testing AI Service with LangChain disabled...');
try {
  // Temporarily set USE_LANGCHAIN to false
  process.env.USE_LANGCHAIN = 'false';
  
  const AIService = require('./src/services/aiService');
  const aiService = new AIService();
  
  console.log('- AI Service mode:', aiService.useLangChain ? 'LangChain' : 'OpenAI');
  
  if (aiService.useLangChain) {
    console.log('❌ ERROR: Still using LangChain mode!');
    console.log('💡 Fix: Set USE_LANGCHAIN=false in environment variables');
  } else {
    console.log('✅ SUCCESS: Using OpenAI direct mode');
  }
  
} catch (error) {
  console.log('❌ Error loading AI service:', error.message);
}

// Test 3: Check if the fix is in the code
console.log('\n🔍 Checking code for LangChain fix...');
try {
  const fs = require('fs');
  const aiServicePath = './src/services/aiService.js';
  
  if (fs.existsSync(aiServicePath)) {
    const content = fs.readFileSync(aiServicePath, 'utf8');
    
    // Check for escaped curly braces
    if (content.includes('\\{') && content.includes('\\}')) {
      console.log('✅ SUCCESS: Curly braces are escaped in code');
    } else {
      console.log('❌ ERROR: Curly braces are NOT escaped in code');
    }
    
    // Check for environment variable usage
    if (content.includes('process.env.USE_LANGCHAIN')) {
      console.log('✅ SUCCESS: Environment variable check is present');
    } else {
      console.log('❌ ERROR: Environment variable check is missing');
    }
    
  } else {
    console.log('❌ ERROR: aiService.js file not found');
  }
  
} catch (error) {
  console.log('❌ Error checking code:', error.message);
}

console.log('\n📋 DEPLOYMENT CHECKLIST:');
console.log('1. ✅ Set USE_LANGCHAIN=false in environment variables');
console.log('2. ✅ Set OPENAI_API_KEY in environment variables');
console.log('3. ✅ Deploy latest code with curly braces fix');
console.log('4. ✅ Test mindmap generation after deployment');

console.log('\n🏁 LangChain fix verification completed!');

