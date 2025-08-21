import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Modal,
  SafeAreaView,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import MindMapViewer from '../components/MindMapViewer';
import apiService from '../services/api';

export default function NoteDetailScreen({ route, navigation }) {
  const { noteId } = route.params;
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('mindmap');
  const [mindmapData, setMindmapData] = useState(null);
  const [mindmapLoading, setMindmapLoading] = useState(false);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [compareResults, setCompareResults] = useState([]);
  const [comparing, setComparing] = useState(false);
  const [showHighlightModal, setShowHighlightModal] = useState(false);
  const [highlightText, setHighlightText] = useState('');
  const [highlightNote, setHighlightNote] = useState('');

  useEffect(() => {
    loadNote();
  }, [noteId]);

  const loadNote = async () => {
    setLoading(true);
    try {
      const response = await apiService.getNoteById(noteId);
      setNote(response.data);
      console.log('📝 Note loaded:', response.data);
    } catch (error) {
      console.error('❌ Error loading note:', error);
      Alert.alert('Error', 'Failed to load note');
    } finally {
      setLoading(false);
    }
  };

  const loadMindmap = async () => {
    if (!note) return;
    
    setMindmapLoading(true);
    try {
      // First try to get existing mindmap
      const response = await apiService.getNoteById(noteId);
      if (response.data.mind_map) {
        setMindmapData(response.data.mind_map);
        console.log('🧠 Existing mindmap loaded');
        return;
      }

      // Generate new mindmap
      const mindmapResponse = await apiService.generateMindMapForNote(noteId);
      if (mindmapResponse.success || mindmapResponse.data) {
        setMindmapData(mindmapResponse.data || mindmapResponse);
        console.log('🧠 New mindmap generated');
      }
    } catch (error) {
      console.error('❌ Error loading mindmap:', error);
      Alert.alert('Error', 'Failed to load mindmap');
    } finally {
      setMindmapLoading(false);
    }
  };

  const openCompareModal = () => {
    setCompareResults([]);
    setShowCompareModal(true);
  };

  const compareWithExistingNotes = async () => {
    if (!note) return;
    
    setComparing(true);
    try {
      const response = await apiService.request('/notes/compare-with-existing', {
        method: 'POST',
        body: JSON.stringify({
          content: note.content,
          title: note.title,
          limit: 5
        })
      });
      
      setCompareResults(response || []);
    } catch (error) {
      console.error('Error comparing notes:', error);
      Alert.alert('Error', 'Failed to compare notes');
    } finally {
      setComparing(false);
    }
  };

  const closeCompareModal = () => {
    setShowCompareModal(false);
    setCompareResults([]);
  };

  const openHighlightModal = () => {
    setHighlightText('');
    setHighlightNote('');
    setShowHighlightModal(true);
  };

  const saveHighlight = async () => {
    if (!highlightText.trim()) {
      Alert.alert('Error', 'Please enter text to highlight');
      return;
    }

    try {
      await apiService.createHighlight({
        content: highlightText.trim(),
        note: highlightNote.trim(),
        source: 'manual',
      });
      
      setShowHighlightModal(false);
      setHighlightText('');
      setHighlightNote('');
      
      Alert.alert('Success', 'Highlight saved successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to save highlight');
      console.error('Error saving highlight:', error);
    }
  };

  const closeHighlightModal = () => {
    setShowHighlightModal(false);
    setHighlightText('');
    setHighlightNote('');
  };

  const renderMindmapTab = () => {
    return (
      <View style={styles.tabContent}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Mind Map</Text>
          <TouchableOpacity 
            style={styles.refreshButton}
            onPress={loadMindmap}
          >
            <Ionicons name="refresh" size={20} color={colors.primary} />
          </TouchableOpacity>
        </View>
        
        {mindmapLoading ? (
          <View style={styles.mindmapLoadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>Generating mindmap...</Text>
          </View>
        ) : mindmapData ? (
          <View style={styles.mindmapContainer}>
            <MindMapViewer data={mindmapData} />
          </View>
        ) : (
          <TouchableOpacity 
            style={styles.generateMindmapButton}
            onPress={loadMindmap}
          >
            <Ionicons name="brain-outline" size={24} color={colors.primary} />
            <Text style={styles.generateMindmapText}>Generate Mind Map</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const renderCompareTab = () => {
    return (
      <View style={styles.tabContent}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Compare with Other Notes</Text>
          <TouchableOpacity 
            style={styles.compareSectionButton}
            onPress={openCompareModal}
          >
            <Ionicons name="git-compare-outline" size={20} color={colors.primary} />
          </TouchableOpacity>
        </View>
        
        <TouchableOpacity 
          style={styles.compareButtonLarge}
          onPress={openCompareModal}
        >
          <Ionicons name="git-compare-outline" size={32} color={colors.primary} />
          <Text style={styles.compareButtonLargeText}>Compare This Note</Text>
          <Text style={styles.compareButtonSubtext}>Find similarities and differences</Text>
        </TouchableOpacity>

        {compareResults.length > 0 && (
          <View style={styles.compareResultsPreview}>
            <Text style={styles.compareResultsTitle}>Recent Comparisons:</Text>
            {compareResults.slice(0, 2).map((result, index) => (
              <View key={index} style={styles.compareResultPreview}>
                <Text style={styles.compareResultPreviewTitle}>{result.noteTitle}</Text>
                <Text style={styles.similarityScorePreview}>
                  {result.similarityScore}% Similar
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>
    );
  };

  const renderHighlightTab = () => {
    return (
      <View style={styles.tabContent}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Highlights</Text>
          <TouchableOpacity 
            style={styles.highlightSectionButton}
            onPress={openHighlightModal}
          >
            <Ionicons name="add-circle-outline" size={20} color={colors.primary} />
          </TouchableOpacity>
        </View>
        
        <TouchableOpacity 
          style={styles.highlightButtonLarge}
          onPress={openHighlightModal}
        >
          <Ionicons name="create-outline" size={32} color={colors.primary} />
          <Text style={styles.highlightButtonLargeText}>Create Highlight</Text>
          <Text style={styles.highlightButtonSubtext}>Add important text highlights</Text>
        </TouchableOpacity>

        <View style={styles.highlightInfo}>
          <Text style={styles.highlightInfoText}>
            Create highlights from important parts of this note for easy reference.
          </Text>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading note...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!note) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="document-text-outline" size={64} color={colors.textTertiary} />
          <Text style={styles.errorText}>Note not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Note Details</Text>
        <TouchableOpacity 
          style={styles.compareButton}
          onPress={openCompareModal}
        >
          <Ionicons name="git-compare-outline" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Note Content */}
        <View style={styles.noteSection}>
          <Text style={styles.noteTitle}>{note.title}</Text>
          <Text style={styles.noteDate}>
            {new Date(note.created_at).toLocaleDateString()}
          </Text>
          
          {note.summary && (
            <View style={styles.summaryContainer}>
              <Text style={styles.summaryTitle}>Summary</Text>
              <Text style={styles.summaryText}>{note.summary}</Text>
            </View>
          )}
          
          <View style={styles.contentContainer}>
            <Text style={styles.contentTitle}>Content</Text>
            <Text style={styles.contentText}>{note.content}</Text>
          </View>

          {note.tags && note.tags.length > 0 && (
            <View style={styles.tagsContainer}>
              <Text style={styles.tagsTitle}>Tags</Text>
              <View style={styles.tagsList}>
                {note.tags.map((tag, index) => (
                  <View key={index} style={styles.tag}>
                    <Text style={styles.tagText}>{tag}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>

        {/* Tabs */}
        <View style={styles.tabsContainer}>
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'mindmap' && styles.activeTab]}
            onPress={() => setActiveTab('mindmap')}
          >
            <Ionicons 
              name="brain-outline" 
              size={20} 
              color={activeTab === 'mindmap' ? colors.primary : colors.textSecondary} 
            />
            <Text style={[styles.tabText, activeTab === 'mindmap' && styles.activeTabText]}>
              Mind Map
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'compare' && styles.activeTab]}
            onPress={() => setActiveTab('compare')}
          >
            <Ionicons 
              name="git-compare-outline" 
              size={20} 
              color={activeTab === 'compare' ? colors.primary : colors.textSecondary} 
            />
            <Text style={[styles.tabText, activeTab === 'compare' && styles.activeTabText]}>
              Compare
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.tab, activeTab === 'highlights' && styles.activeTab]}
            onPress={() => setActiveTab('highlights')}
          >
            <Ionicons 
              name="create-outline" 
              size={20} 
              color={activeTab === 'highlights' ? colors.primary : colors.textSecondary} 
            />
            <Text style={[styles.tabText, activeTab === 'highlights' && styles.activeTabText]}>
              Highlights
            </Text>
          </TouchableOpacity>
        </View>

        {/* Tab Content */}
        <View style={styles.tabContentContainer}>
          {activeTab === 'mindmap' && renderMindmapTab()}
          {activeTab === 'compare' && renderCompareTab()}
          {activeTab === 'highlights' && renderHighlightTab()}
        </View>
      </ScrollView>

      {/* Compare Modal */}
      <Modal
        visible={showCompareModal}
        animationType="slide"
        transparent={true}
        onRequestClose={closeCompareModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Compare Notes</Text>
              <TouchableOpacity onPress={closeCompareModal}>
                <Ionicons name="close" size={24} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            {note && (
              <View style={styles.selectedNoteInfo}>
                <Text style={styles.selectedNoteTitle}>Comparing: {note.title}</Text>
                <Text style={styles.selectedNoteContent}>
                  {note.content.substring(0, 100)}...
                </Text>
              </View>
            )}

            {compareResults.length === 0 && !comparing && (
              <TouchableOpacity 
                style={styles.compareActionButton}
                onPress={compareWithExistingNotes}
              >
                <Text style={styles.compareActionButtonText}>Compare with Other Notes</Text>
              </TouchableOpacity>
            )}

            {comparing && (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={styles.loadingText}>Comparing notes...</Text>
              </View>
            )}

            {compareResults.length > 0 && (
              <ScrollView style={styles.compareResultsContainer}>
                <Text style={styles.compareResultsTitle}>Comparison Results:</Text>
                {compareResults.map((result, index) => (
                  <View key={index} style={styles.compareResultCard}>
                    <View style={styles.compareResultHeader}>
                      <Text style={styles.compareResultTitle}>{result.noteTitle}</Text>
                      <Text style={styles.similarityScore}>
                        {result.similarityScore}% Similar
                      </Text>
                    </View>
                    
                    {result.similarities && result.similarities.length > 0 && (
                      <View style={styles.similaritiesContainer}>
                        <Text style={styles.similaritiesTitle}>Similarities:</Text>
                        {result.similarities.map((similarity, idx) => (
                          <Text key={idx} style={styles.similarityText}>• {similarity}</Text>
                        ))}
                      </View>
                    )}
                    
                    {result.differences && result.differences.length > 0 && (
                      <View style={styles.differencesContainer}>
                        <Text style={styles.differencesTitle}>Differences:</Text>
                        {result.differences.map((difference, idx) => (
                          <Text key={idx} style={styles.differenceText}>• {difference}</Text>
                        ))}
                      </View>
                    )}
                  </View>
                ))}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* Highlight Modal */}
      <Modal
        visible={showHighlightModal}
        animationType="slide"
        transparent={true}
        onRequestClose={closeHighlightModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create Highlight</Text>
              <TouchableOpacity onPress={closeHighlightModal}>
                <Ionicons name="close" size={24} color={colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <View style={styles.textInputContainer}>
              <Text style={styles.inputLabel}>Highlight Text</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Enter text to highlight..."
                value={highlightText}
                onChangeText={setHighlightText}
                multiline
                numberOfLines={4}
              />
            </View>

            <View style={styles.noteContainer}>
              <Text style={styles.inputLabel}>Note (Optional)</Text>
              <TextInput
                style={styles.noteInput}
                placeholder="Add a note about this highlight..."
                value={highlightNote}
                onChangeText={setHighlightNote}
                multiline
                numberOfLines={3}
              />
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={closeHighlightModal}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.saveButton, !highlightText.trim() && styles.saveButtonDisabled]}
                onPress={saveHighlight}
                disabled={!highlightText.trim()}
              >
                <Ionicons name="checkmark" size={20} color="#fff" />
                <Text style={styles.saveButtonText}>Save Highlight</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 8,
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.textPrimary,
    flex: 1,
    textAlign: 'center',
  },
  compareButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  noteSection: {
    backgroundColor: colors.card,
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  noteTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 5,
  },
  noteDate: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 10,
  },
  summaryContainer: {
    backgroundColor: colors.card,
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 5,
  },
  summaryText: {
    fontSize: 16,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  contentContainer: {
    backgroundColor: colors.card,
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  contentTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 5,
  },
  contentText: {
    fontSize: 16,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  tagsContainer: {
    backgroundColor: colors.card,
    borderRadius: 8,
    padding: 10,
    marginTop: 10,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  tagsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 5,
  },
  tagsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    backgroundColor: colors.primaryLight,
    borderRadius: 15,
    paddingVertical: 5,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tagText: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: 'bold',
  },
  mindmapSection: {
    backgroundColor: colors.card,
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  refreshButton: {
    padding: 8,
  },
  mindmapLoadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
  },
  mindmapContainer: {
    height: 300, // Adjust height as needed
    marginTop: 10,
  },
  generateMindmapButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
    borderRadius: 10,
    paddingVertical: 15,
    marginTop: 10,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  generateMindmapText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  compareSection: {
    backgroundColor: colors.card,
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  compareSectionButton: {
    padding: 8,
  },
  compareButtonLarge: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
    borderRadius: 10,
    paddingVertical: 20,
    marginTop: 10,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  compareButtonLargeText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary,
    marginTop: 10,
  },
  compareButtonSubtext: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 5,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
  },
  loadingText: {
    marginTop: 10,
    color: colors.textSecondary,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: colors.textTertiary,
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: colors.card,
    borderRadius: 15,
    padding: 20,
    width: '90%',
    maxWidth: 400,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  selectedNoteInfo: {
    backgroundColor: colors.card,
    borderRadius: 8,
    padding: 10,
    marginBottom: 15,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  selectedNoteTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 5,
  },
  selectedNoteContent: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  compareActionButton: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 10,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  compareActionButtonText: {
    color: colors.background,
    fontSize: 16,
    fontWeight: 'bold',
  },
  compareResultsContainer: {
    marginTop: 10,
  },
  compareResultsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 10,
  },
  compareResultCard: {
    backgroundColor: colors.card,
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  compareResultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  compareResultTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  similarityScore: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: 'bold',
  },
  similaritiesContainer: {
    marginTop: 5,
    marginBottom: 5,
  },
  similaritiesTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 5,
  },
  similarityText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  differencesContainer: {
    marginTop: 5,
    marginBottom: 5,
  },
  differencesTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: 5,
  },
  differenceText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  tabsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: colors.card,
    borderRadius: 10,
    paddingVertical: 8,
    marginBottom: 15,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
  },
  activeTab: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
    borderWidth: 1,
  },
  tabText: {
    marginLeft: 8,
    fontSize: 16,
    fontWeight: 'bold',
  },
  activeTabText: {
    color: colors.primary,
  },
  tabContentContainer: {
    backgroundColor: colors.card,
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  compareResultsPreview: {
    marginTop: 10,
  },
  compareResultPreview: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  compareResultPreviewTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.textPrimary,
  },
  similarityScorePreview: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: 'bold',
  },
  tabContent: {
    flex: 1,
  },
  highlightSectionButton: {
    padding: 8,
  },
  highlightButtonLarge: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryLight,
    borderRadius: 10,
    paddingVertical: 20,
    marginTop: 10,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  highlightButtonLargeText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary,
    marginTop: 10,
  },
  highlightButtonSubtext: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 5,
  },
  highlightInfo: {
    backgroundColor: colors.primaryLight,
    borderRadius: 8,
    padding: 12,
    marginTop: 15,
  },
  highlightInfoText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  textInputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#e1e5e9',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    minHeight: 100,
    textAlignVertical: 'top',
    backgroundColor: '#f8f9fa',
    color: '#333',
  },
  noteContainer: {
    marginBottom: 20,
  },
  noteInput: {
    borderWidth: 1,
    borderColor: '#e1e5e9',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    minHeight: 80,
    textAlignVertical: 'top',
    backgroundColor: '#f8f9fa',
    color: '#333',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  cancelButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e1e5e9',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
  },
  saveButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  saveButtonDisabled: {
    backgroundColor: '#ccc',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
