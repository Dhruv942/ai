require('dotenv').config();

console.log('🔍 Testing environment variables...');

console.log('📋 Environment variables:');
console.log('- OPENAI_API_KEY:', process.env.OPENAI_API_KEY ? '✅ Set' : '❌ Not set');
console.log('- SUPABASE_URL:', process.env.SUPABASE_URL ? '✅ Set' : '❌ Not set');
console.log('- SUPABASE_ANON_KEY:', process.env.SUPABASE_ANON_KEY ? '✅ Set' : '❌ Not set');
console.log('- PORT:', process.env.PORT || '3000 (default)');
console.log('- USE_LANGCHAIN:', process.env.USE_LANGCHAIN || 'false (default)');

// Test AI client configuration
console.log('\n🤖 Testing AI client configuration...');
try {
  const { aiClient, langChainClient } = require('./src/config/aiClient');
  console.log('- aiClient:', aiClient ? '✅ Initialized' : '❌ Not initialized');
  console.log('- langChainClient:', langChainClient ? '✅ Initialized' : '❌ Not initialized');
} catch (error) {
  console.log('❌ Error loading AI client:', error.message);
}

// Test Supabase configuration
console.log('\n🗄️ Testing Supabase configuration...');
try {
  const supabase = require('./src/config/supabase');
  console.log('- Supabase client:', supabase ? '✅ Initialized' : '❌ Not initialized');
} catch (error) {
  console.log('❌ Error loading Supabase client:', error.message);
}

console.log('\n🏁 Environment test completed!');
