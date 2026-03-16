import React, { useState } from 'react';
import { View, TextInput, FlatList, Text, StyleSheet, TouchableOpacity } from 'react-native';
import api from '../services/api';

const SmartieChat = ({ summary }) => {
  const [messages, setMessages] = useState([{ role: 'bot', text: 'Hey! I am Smartie. Ask me anything about your notes!' }]);
  const [input, setInput] = useState('');

  const sendMessage = async () => {
    const userMsg = { role: 'user', text: input };
    setMessages([...messages, userMsg]);
    setInput('');

    try {
      const res = await api.post('/study/chat', { message: input, summary });
      setMessages(prev => [...prev, { role: 'bot', text: res.data.reply }]);
    } catch (e) {
      console.log("Chat error", e);
    }
  };

  return (
    <View style={styles.chatContainer}>
      <FlatList 
        data={messages}
        renderItem={({ item }) => (
          <View style={[styles.bubble, item.role === 'user' ? styles.user : styles.bot]}>
            <Text>{item.text}</Text>
          </View>
        )}
      />
      <View style={styles.inputArea}>
        <TextInput value={input} onChangeText={setInput} style={styles.input} placeholder="Ask Smartie..." />
        <TouchableOpacity onPress={sendMessage} style={styles.sendBtn}>
          <Text style={{color: '#fff'}}>Send</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};
// Add styles similar to previous examples...
export default SmartieChat;