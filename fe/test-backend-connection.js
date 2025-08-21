const API_BASE_URL = 'https://notes-zxep.onrender.com/api';

async function testBackendConnection() {
  console.log('🔍 Testing backend connection...');
  console.log('🌐 API URL:', API_BASE_URL);

  try {
    // Test 1: Basic health check
    console.log('\n📡 Test 1: Health check...');
    const healthResponse = await fetch(`${API_BASE_URL}/health`);
    console.log('✅ Health check status:', healthResponse.status);
    
    if (healthResponse.ok) {
      const healthData = await healthResponse.json();
      console.log('✅ Health check response:', healthData);
    } else {
      console.log('❌ Health check failed');
    }

  } catch (error) {
    console.log('❌ Health check error:', error.message);
  }

  try {
    // Test 2: Get notes
    console.log('\n📡 Test 2: Get notes...');
    const notesResponse = await fetch(`${API_BASE_URL}/notes`);
    console.log('✅ Get notes status:', notesResponse.status);
    
    if (notesResponse.ok) {
      const notesData = await notesResponse.json();
      console.log('✅ Notes count:', notesData.data?.length || 0);
    } else {
      console.log('❌ Get notes failed');
    }

  } catch (error) {
    console.log('❌ Get notes error:', error.message);
  }

  try {
    // Test 3: Test with specific note ID
    console.log('\n📡 Test 3: Get specific note...');
    const noteId = '2cbccb2f-8a89-40b5-b812-1334586150c9';
    const noteResponse = await fetch(`${API_BASE_URL}/notes/${noteId}`);
    console.log('✅ Get note status:', noteResponse.status);
    
    if (noteResponse.ok) {
      const noteData = await noteResponse.json();
      console.log('✅ Note title:', noteData.data?.title);
      console.log('✅ Note content length:', noteData.data?.content?.length || 0);
    } else {
      console.log('❌ Get note failed');
    }

  } catch (error) {
    console.log('❌ Get note error:', error.message);
  }

  console.log('\n🏁 Backend connection test completed!');
}

// Run the test
testBackendConnection();
