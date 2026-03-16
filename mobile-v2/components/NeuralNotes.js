import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { Brain } from 'lucide-react-native';
import api from '../services/api';

const NeuralNotes = ({ result, setResult, loading, setLoading, setActiveTitle }) => {

  const pickAndUpload = async () => {
    try {
      const doc = await DocumentPicker.getDocumentAsync({ type: 'application/pdf' });
      if (doc.canceled) return;

      setLoading(true);
      const file = doc.assets[0];
      const data = new FormData();
      data.append('pdf', {
        uri: file.uri,
        name: file.name,
        type: 'application/pdf',
      });

      const response = await api.post('/study/upload', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setResult(response.data.analysis);
      setActiveTitle(response.data.fileName);
    } catch (err) {
      Alert.alert("Upload Failed", "Smartie couldn't process the PDF.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      {!result ? (
        <TouchableOpacity style={styles.uploadHero} onPress={pickAndUpload} disabled={loading}>
          {loading ? (
            <ActivityIndicator size="large" color="#00f2ff" />
          ) : (
            <>
              <Brain color="#00f2ff" size={60} />
              <Text style={styles.uploadTitle}>Ready for a Brain Dump?</Text>
              <Text style={styles.uploadSub}>Tap to select your PDF</Text>
            </>
          )}
        </TouchableOpacity>
      ) : (
        <View style={styles.resultView}>
          <Text style={styles.accentText}>📚 The Breakdown</Text>
          <View style={styles.glassPanel}>
            {result.split('|||')[0].split('\n').map((line, i) => (
              <Text key={i} style={styles.summaryText}>{line}</Text>
            ))}
          </View>
          <TouchableOpacity style={styles.btnSecondary} onPress={() => setResult('')}>
            <Text style={styles.btnSecText}>New Session</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  uploadHero: { 
    height: 300, borderStyle: 'dashed', borderWidth: 2, borderColor: '#00f2ff', 
    borderRadius: 20, justifyContent: 'center', alignItems: 'center', marginTop: 40 
  },
  uploadTitle: { color: '#fff', fontSize: 20, marginTop: 15, fontWeight: 'bold' },
  uploadSub: { color: '#555', marginTop: 5 },
  resultView: { marginBottom: 50 },
  accentText: { color: '#00f2ff', fontSize: 22, fontWeight: 'bold', marginBottom: 15 },
  glassPanel: { backgroundColor: '#151515', padding: 20, borderRadius: 15 },
  summaryText: { color: '#ccc', lineHeight: 24, fontSize: 16, marginBottom: 8 },
  btnSecondary: { backgroundColor: '#333', padding: 15, borderRadius: 12, marginTop: 20, alignItems: 'center' },
  btnSecText: { color: '#fff', fontWeight: 'bold' }
});

export default NeuralNotes;