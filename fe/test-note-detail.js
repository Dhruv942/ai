const API_BASE_URL = 'https://notes-zxep.onrender.com/api';

async function testNoteDetail() {
  console.log('🔍 Testing Note Detail functionality...');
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
    
    if (notes.length === 0) {
      console.log('❌ No notes available for testing');
      return;
    }

    // Test 2: Get specific note detail
    console.log('\n📡 Test 2: Get note detail...');
    const firstNote = notes[0];
    console.log('📝 Testing note:', firstNote.title);
    
    const noteDetailResponse = await fetch(`${API_BASE_URL}/notes/${firstNote.id}`);
    console.log('✅ Note detail status:', noteDetailResponse.status);
    
    if (noteDetailResponse.ok) {
      const noteDetail = await noteDetailResponse.json();
      console.log('✅ Note detail loaded successfully');
      console.log('- Title:', noteDetail.data.title);
      console.log('- Content length:', noteDetail.data.content.length);
      console.log('- Has summary:', !!noteDetail.data.summary);
      console.log('- Has mind_map:', !!noteDetail.data.mind_map);
      console.log('- Has tags:', noteDetail.data.tags?.length || 0);
    } else {
      console.log('❌ Note detail failed');
      const errorText = await noteDetailResponse.text();
      console.log('❌ Error response:', errorText);
    }

    // Test 3: Generate mindmap for note
    console.log('\n📡 Test 3: Generate mindmap...');
    const mindmapResponse = await fetch(`${API_BASE_URL}/notes/${firstNote.id}/mindmap`, {
      method: 'POST'
    });
    console.log('✅ Mindmap generation status:', mindmapResponse.status);
    
    if (mindmapResponse.ok) {
      const mindmapData = await mindmapResponse.json();
      console.log('✅ Mindmap generated successfully');
      console.log('- Has topic:', !!mindmapData.data.topic);
      console.log('- Subtopics count:', mindmapData.data.subtopics?.length || 0);
    } else {
      console.log('❌ Mindmap generation failed');
      const errorText = await mindmapResponse.text();
      console.log('❌ Error response:', errorText);
    }

  } catch (error) {
    console.log('❌ Test error:', error.message);
  }

  console.log('\n🏁 Note Detail test completed!');
}

// Run the test
testNoteDetail();
