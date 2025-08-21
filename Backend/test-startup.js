require('dotenv').config();

console.log('🔍 Testing backend startup...');

// Test 1: Environment variables
console.log('\n📋 Environment variables:');
console.log('- NODE_ENV:', process.env.NODE_ENV || 'development');
console.log('- PORT:', process.env.PORT || '3000');
console.log('- OPENAI_API_KEY:', process.env.OPENAI_API_KEY ? '✅ Set' : '❌ Not set');
console.log('- SUPABASE_URL:', process.env.SUPABASE_URL ? '✅ Set' : '❌ Not set');
console.log('- SUPABASE_ANON_KEY:', process.env.SUPABASE_ANON_KEY ? '✅ Set' : '❌ Not set');
console.log('- USE_LANGCHAIN:', process.env.USE_LANGCHAIN || 'false');

// Test 2: Dependencies
console.log('\n📦 Testing dependencies...');
try {
  const express = require('express');
  console.log('✅ Express loaded');
} catch (error) {
  console.log('❌ Express error:', error.message);
}

try {
  const cors = require('cors');
  console.log('✅ CORS loaded');
} catch (error) {
  console.log('❌ CORS error:', error.message);
}

try {
  const { aiClient, langChainClient } = require('./src/config/aiClient');
  console.log('✅ AI Client loaded');
  console.log('- aiClient:', aiClient ? '✅ Initialized' : '❌ Not initialized');
  console.log('- langChainClient:', langChainClient ? '✅ Initialized' : '❌ Not initialized');
} catch (error) {
  console.log('❌ AI Client error:', error.message);
}

try {
  const supabase = require('./src/config/supabase');
  console.log('✅ Supabase loaded');
} catch (error) {
  console.log('❌ Supabase error:', error.message);
}

// Test 3: Routes
console.log('\n🛣️ Testing routes...');
try {
  const notesRoutes = require('./src/routes/notes');
  console.log('✅ Notes routes loaded');
} catch (error) {
  console.log('❌ Notes routes error:', error.message);
}

try {
  const highlightsRoutes = require('./src/routes/highlights');
  console.log('✅ Highlights routes loaded');
} catch (error) {
  console.log('❌ Highlights routes error:', error.message);
}

// Test 4: Services
console.log('\n🔧 Testing services...');
try {
  const aiService = require('./src/services/aiService');
  console.log('✅ AI Service loaded');
} catch (error) {
  console.log('❌ AI Service error:', error.message);
}

try {
  const notesModel = require('./src/models/notesModel');
  console.log('✅ Notes Model loaded');
} catch (error) {
  console.log('❌ Notes Model error:', error.message);
}

console.log('\n🏁 Backend startup test completed!');

