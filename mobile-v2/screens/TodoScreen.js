import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet } from 'react-native';
import api from '../services/api';
import { CheckCircle, Trash2, Plus } from 'lucide-react-native';
const TodoScreen = () => {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('Medium');

  const fetchTasks = async () => {
    const res = await api.get('/study/tasks'); // You'll need to add this route
    setTasks(res.data);
  };

  const handleAddTask = async () => {
    if (!title) return;
    await api.post('/study/tasks', { title, priority, date: new Date().toLocaleDateString() });
    setTitle('');
    fetchTasks();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Master List</Text>
      <View style={styles.inputRow}>
        <TextInput 
          style={styles.input} 
          placeholder="New Task..." 
          placeholderTextColor="#666"
          value={title}
          onChangeText={setTitle}
        />
        <TouchableOpacity style={styles.addBtn} onPress={handleAddTask}>
          <Plus color="#000" size={24} />
        </TouchableOpacity>
      </View>
      
      {/* Priority Selector */}
      <View style={styles.priorityRow}>
        {['Low', 'Medium', 'High'].map(p => (
          <TouchableOpacity 
            key={p} 
            style={[styles.pTag, priority === p && styles.pActive]} 
            onPress={() => setPriority(p)}
          >
            <Text style={{color: priority === p ? '#000' : '#fff'}}>{p}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList 
        data={tasks}
        renderItem={({ item }) => (
          <View style={styles.taskItem}>
             <Text style={[styles.taskText, item.completed && styles.done]}>{item.title}</Text>
             <View style={[styles.priorityDot, {backgroundColor: item.priority === 'High' ? '#ff4d4d' : '#00f2ff'}]} />
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a0a', padding: 20 },
  header: { color: '#00f2ff', fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  inputRow: { flexDirection: 'row', marginBottom: 15 },
  input: { flex: 1, backgroundColor: '#111', color: '#fff', padding: 15, borderRadius: 10, marginRight: 10 },
  addBtn: { backgroundColor: '#00f2ff', padding: 15, borderRadius: 10 },
  priorityRow: { flexDirection: 'row', marginBottom: 20 },
  pTag: { padding: 8, borderRadius: 20, borderWidth: 1, borderColor: '#333', marginRight: 10 },
  pActive: { backgroundColor: '#00f2ff', borderColor: '#00f2ff' },
  taskItem: { backgroundColor: '#151515', padding: 15, borderRadius: 10, marginBottom: 10, flexDirection: 'row', justifyContent: 'space-between' },
  taskText: { color: '#fff' },
  done: { textDecorationLine: 'line-through', color: '#555' },
  priorityDot: { width: 10, height: 10, borderRadius: 5 }
});

export default TodoScreen;