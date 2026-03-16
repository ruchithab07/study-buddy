import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';

const QuizComponent = ({ quizString, onRegenerate = () => {} }) => {
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);

  // Helper to parse the Gemini string into an array
  const parseQuiz = (str) => {
    const parts = str.split('|||')[1] || str;
    const questionBlocks = parts.split(/Q:/g).filter(q => q.trim());
    
    return questionBlocks.map(block => {
      const lines = block.split('\n').map(l => l.trim()).filter(l => l);
      return {
        question: lines[0],
        options: lines.slice(1, 5), // A, B, C, D
        answer: lines.find(l => l.startsWith('ANSWER:'))?.replace('ANSWER:', '').trim()
      };
    });
  };

  const questions = parseQuiz(quizString);

  const handleSelect = (qIdx, optionLetter) => {
    if (showResults) return;
    setSelectedAnswers({ ...selectedAnswers, [qIdx]: optionLetter });
  };

  return (
    <ScrollView style={styles.container}>
      {questions.map((q, qIdx) => (
        <View key={qIdx} style={styles.card}>
          <Text style={styles.questionText}>{qIdx + 1}. {q.question}</Text>
          {q.options.map((opt, oIdx) => {
            const letter = opt.substring(0, 1);
            const isSelected = selectedAnswers[qIdx] === letter;
            const isCorrect = q.answer === letter;
            
            let btnStyle = styles.optionBtn;
            if (showResults) {
              if (isCorrect) btnStyle = [styles.optionBtn, styles.correct];
              else if (isSelected) btnStyle = [styles.optionBtn, styles.wrong];
            } else if (isSelected) {
              btnStyle = [styles.optionBtn, styles.selected];
            }

            return (
              <TouchableOpacity 
                key={oIdx} 
                onPress={() => handleSelect(qIdx, letter)}
                style={btnStyle}
              >
                <Text>{opt}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      ))}

      {!showResults ? (
        <TouchableOpacity style={styles.submitBtn} onPress={() => setShowResults(true)}>
          <Text style={styles.btnText}>Submit Quiz</Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.row}>
          <TouchableOpacity style={styles.retryBtn} onPress={() => {setShowResults(false); setSelectedAnswers({});}}>
            <Text style={styles.btnText}>Try Again</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.nextBtn} onPress={onRegenerate}>
            <Text style={styles.btnText}>New Questions</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 15 },
  card: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 15, elevation: 3 },
  questionText: { fontSize: 16, fontWeight: 'bold', marginBottom: 10 },
  optionBtn: { padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#ddd', marginBottom: 8 },
  selected: { backgroundColor: '#d1e7ff', borderColor: '#007bff' },
  correct: { backgroundColor: '#d4edda', borderColor: '#28a745' },
  wrong: { backgroundColor: '#f8d7da', borderColor: '#dc3545' },
  submitBtn: { backgroundColor: '#007bff', padding: 15, borderRadius: 10, alignItems: 'center' },
  retryBtn: { backgroundColor: '#6c757d', padding: 15, borderRadius: 10, flex: 1, marginRight: 5, alignItems: 'center' },
  nextBtn: { backgroundColor: '#28a745', padding: 15, borderRadius: 10, flex: 1, marginLeft: 5, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: 'bold' },
  row: { flexDirection: 'row', marginBottom: 30 }
});

export default QuizComponent;