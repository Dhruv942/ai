import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import VisNetwork from 'react-native-vis-network';
import { colors } from '../theme/colors';
import { useMindMap } from '../hooks/useMindMap';

const { width, height } = Dimensions.get('window');

export default function MindMapViewer({ noteId, onClose }) {
  const { 
    data: mindMapData, 
    isLoading: loading, 
    error, 
    refetch: refetchMindMap 
  } = useMindMap(noteId, true);

  const [visData, setVisData] = useState({ nodes: [], edges: [] });
  const [networkReady, setNetworkReady] = useState(false);
  const visNetworkRef = useRef(null);

  // Convert mindmap data to vis-network format
  const convertToVisData = (data) => {
    if (!data) return { nodes: [], edges: [] };

    const nodes = [];
    const edges = [];
    
    const processNode = (node, parentId = null, level = 0) => {
      const nodeId = nodes.length;
      
      // Handle different node types
      let nodeLabel = 'Unknown';
      if (typeof node === 'string') {
        nodeLabel = node;
      } else if (node.name) {
        nodeLabel = node.name;
      } else if (node.topic) {
        nodeLabel = node.topic;
      } else if (node.label) {
        nodeLabel = node.label;
      }
      
             nodes.push({
         id: nodeId,
         label: nodeLabel,
         level: level,
         font: { 
           size: level === 0 ? 18 : 14, 
           color: level === 0 ? '#ffffff' : '#333333',
           face: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif'
         },
         color: level === 0 ? '#4CAF50' : '#ffffff',
         borderColor: '#4CAF50',
         borderWidth: level === 0 ? 3 : 2,
         shape: 'box',
         size: level === 0 ? 35 : 25,
         margin: 8,
       });
      
      if (parentId !== null) {
        edges.push({
          from: parentId,
          to: nodeId,
          color: { color: '#4CAF50', width: 2 },
          smooth: { type: 'curvedCW', roundness: 0.2 },
        });
      }
      
      // Process children
      if (node.children && node.children.length > 0) {
        node.children.forEach(child => {
          processNode(child, nodeId, level + 1);
        });
      }
      
      // Process subtopics
      if (node.subtopics && node.subtopics.length > 0) {
        node.subtopics.forEach(subtopic => {
          processNode(subtopic, nodeId, level + 1);
        });
      }
      
      return nodeId;
    };
    
    // Handle the backend data structure: { topic, subtopics }
    if (data.topic && data.subtopics) {
      // Create root node from topic
      const rootNode = { name: data.topic, subtopics: data.subtopics };
      processNode(rootNode);
    } else {
      // Handle legacy structure or direct node
      processNode(data);
    }
    
    return { nodes, edges };
  };

  // Update vis data when mindmap data changes
  useEffect(() => {
    if (mindMapData) {
      const newVisData = convertToVisData(mindMapData);
      setVisData(newVisData);
    }
  }, [mindMapData]);

  // Add event listeners when network is ready
  useEffect(() => {
    if (!networkReady || !visNetworkRef.current) {
      return;
    }

    const subscription = visNetworkRef.current.addEventListener(
      'click',
      (event) => console.log('🧠 Node clicked:', event)
    );

    return () => subscription.remove();
  }, [networkReady]);

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Generating mind map...</Text>
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>Error Loading Mind Map</Text>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={refetchMindMap}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (!mindMapData) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>No Mind Map Data</Text>
          <Text style={styles.emptyText}>Generate a mind map to visualize your note content.</Text>
        </View>
      </View>
    );
  }

  // Debug: Log the vis data
  console.log('🧠 VisNetwork data:', visData);
  console.log('🧠 Nodes count:', visData.nodes?.length || 0);
  console.log('🧠 Edges count:', visData.edges?.length || 0);

  return (
    <View style={styles.container}>
      {/* Debug info */}
      <View style={styles.debugContainer}>
        <Text style={styles.debugText}>🧠 MindMap Data:</Text>
        <Text style={styles.debugText}>Topic: {mindMapData?.topic || 'No topic'}</Text>
        <Text style={styles.debugText}>Subtopics: {mindMapData?.subtopics?.length || 0}</Text>
        <Text style={styles.debugText}>Vis Nodes: {visData.nodes?.length || 0}</Text>
        <Text style={styles.debugText}>Vis Edges: {visData.edges?.length || 0}</Text>
      </View>

      {/* Test with simple data first */}
      <VisNetwork
        data={{
          nodes: [
            { id: 1, label: 'Test Node 1' },
            { id: 2, label: 'Test Node 2' },
            { id: 3, label: 'Test Node 3' }
          ],
          edges: [
            { from: 1, to: 2 },
            { from: 1, to: 3 }
          ]
        }}
        onLoad={() => setNetworkReady(true)}
        ref={visNetworkRef}
                options={{
          nodes: {
            shape: 'box',
            size: 30,
            font: {
              size: 16,
              color: '#333333'
            },
            color: {
              background: '#ffffff',
              border: '#4CAF50'
            },
            borderWidth: 2
          },
          edges: {
            color: '#4CAF50',
            width: 2
          },
          physics: {
            enabled: false
          },
          layout: {
            hierarchical: {
              direction: 'UD',
              levelSeparation: 100,
              nodeSpacing: 150
            }
          }
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    fontSize: 16,
    color: colors.textSecondary,
    marginTop: 16,
    textAlign: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  errorText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryButtonText: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  debugContainer: {
    backgroundColor: '#f0f0f0',
    padding: 10,
    margin: 10,
    borderRadius: 5,
  },
  debugText: {
    fontSize: 12,
    color: '#333',
    marginBottom: 2,
  },
});
