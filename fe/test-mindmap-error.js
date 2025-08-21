const API_BASE_URL = 'https://notes-zxep.onrender.com/api';

async function testMindmapError() {
  console.log('🔍 Testing mindmap error...');
  console.log('🌐 API URL:', API_BASE_URL);

  const noteId = '2cbccb2f-8a89-40b5-b812-1334586150c9';

  try {
    // Test 1: Get the note first
    console.log('\n📡 Test 1: Get note...');
    const noteResponse = await fetch(`${API_BASE_URL}/notes/${noteId}`);
    console.log('✅ Get note status:', noteResponse.status);
    
    if (noteResponse.ok) {
      const noteData = await noteResponse.json();
      console.log('✅ Note title:', noteData.data?.title);
      console.log('✅ Note content length:', noteData.data?.content?.length || 0);
      console.log('✅ Note content preview:', noteData.data?.content?.substring(0, 100) + '...');
    } else {
      console.log('❌ Get note failed');
      const errorText = await noteResponse.text();
      console.log('❌ Error response:', errorText.substring(0, 200));
    }

  } catch (error) {
    console.log('❌ Get note error:', error.message);
  }

  try {
    // Test 2: Generate mindmap
    console.log('\n📡 Test 2: Generate mindmap...');
    const mindmapResponse = await fetch(`${API_BASE_URL}/notes/${noteId}/mindmap`);
    console.log('✅ Mindmap status:', mindmapResponse.status);
    console.log('✅ Mindmap ok:', mindmapResponse.ok);
    
    if (mindmapResponse.ok) {
      const mindmapData = await mindmapResponse.json();
      console.log('✅ Mindmap generated successfully!');
      console.log('✅ Topic:', mindmapData.data?.topic);
      console.log('✅ Subtopics count:', mindmapData.data?.subtopics?.length || 0);
    } else {
      console.log('❌ Mindmap generation failed');
      const errorText = await mindmapResponse.text();
      console.log('❌ Error response:', errorText);
    }

  } catch (error) {
    console.log('❌ Mindmap error:', error.message);
  }

  console.log('\n🏁 Mindmap error test completed!');
}

// Run the test
testMindmapError();

