const API_BASE_URL = 'https://notes-zxep.onrender.com/api';

async function testCompareFunctionality() {
  console.log('🔍 Testing compare functionality...');
  console.log('🌐 API URL:', API_BASE_URL);

  try {
    // Test 1: Get notes first
    console.log('\n📡 Test 1: Get notes...');
    const notesResponse = await fetch(`${API_BASE_URL}/notes`);
    console.log('✅ Get notes status:', notesResponse.status);
    
    if (!notesResponse.ok) {
      console.log('❌ Get notes failed');
      return;
    }
    
    const notesData = await notesResponse.json();
    const notes = notesData.data || [];
    console.log('✅ Notes count:', notes.length);
    
    if (notes.length < 2) {
      console.log('❌ Need at least 2 notes to test comparison');
      return;
    }

    // Test 2: Compare first note with existing notes
    console.log('\n📡 Test 2: Compare note with existing notes...');
    const firstNote = notes[0];
    console.log('📝 Comparing note:', firstNote.title);
    
    const compareResponse = await fetch(`${API_BASE_URL}/notes/compare-with-existing`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        content: firstNote.content,
        title: firstNote.title,
        limit: 3
      })
    });
    
    console.log('✅ Compare status:', compareResponse.status);
    
    if (compareResponse.ok) {
      const compareData = await compareResponse.json();
      console.log('✅ Compare results count:', compareData.length);
      
      if (compareData.length > 0) {
        console.log('📊 First comparison result:');
        console.log('- Note title:', compareData[0].noteTitle);
        console.log('- Similarity score:', compareData[0].similarityScore + '%');
        console.log('- Similarities count:', compareData[0].similarities?.length || 0);
        console.log('- Differences count:', compareData[0].differences?.length || 0);
      }
    } else {
      console.log('❌ Compare failed');
      const errorText = await compareResponse.text();
      console.log('❌ Error response:', errorText);
    }

  } catch (error) {
    console.log('❌ Test error:', error.message);
  }

  console.log('\n🏁 Compare functionality test completed!');
}

// Run the test
testCompareFunctionality();

