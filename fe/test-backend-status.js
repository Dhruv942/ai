const API_BASE_URL = 'https://notes-zxep.onrender.com/api';

async function testBackendStatus() {
  console.log('🔍 Testing backend server status...');
  console.log('🌐 API URL:', API_BASE_URL);

  try {
    // Test 1: Basic health check
    console.log('\n📡 Test 1: Health check...');
    const healthResponse = await fetch(`${API_BASE_URL}/health`);
    console.log('✅ Health check status:', healthResponse.status);
    console.log('✅ Health check ok:', healthResponse.ok);
    
    if (healthResponse.ok) {
      const healthData = await healthResponse.json();
      console.log('✅ Health check response:', healthData);
    } else {
      console.log('❌ Health check failed');
      const errorText = await healthResponse.text();
      console.log('❌ Error response:', errorText.substring(0, 200));
    }

  } catch (error) {
    console.log('❌ Health check error:', error.message);
  }

  try {
    // Test 2: Get notes (should return 200 or 500)
    console.log('\n📡 Test 2: Get notes...');
    const notesResponse = await fetch(`${API_BASE_URL}/notes`);
    console.log('✅ Get notes status:', notesResponse.status);
    console.log('✅ Get notes ok:', notesResponse.ok);
    
    if (notesResponse.ok) {
      const notesData = await notesResponse.json();
      console.log('✅ Notes count:', notesData.data?.length || 0);
    } else {
      console.log('❌ Get notes failed');
      const errorText = await notesResponse.text();
      console.log('❌ Error response:', errorText.substring(0, 200));
    }

  } catch (error) {
    console.log('❌ Get notes error:', error.message);
  }

  console.log('\n🏁 Backend status test completed!');
}

// Run the test
testBackendStatus();

