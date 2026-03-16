import { useState, useEffect } from 'react';
import axios from 'axios';
import Auth from './components/Auth';
import NeuralNotes from './components/NeuralNotes';
import './App.css';

function App() {
  const [activeMenu, setActiveMenu] = useState('brainDump');
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const [activeTitle, setActiveTitle] = useState('New Session');
  const [history, setHistory] = useState([]);
  const [userAnswers, setUserAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState([]);

  const fetchHistory = async () => {
    if (!token) return;
    try {
      const res = await axios.get('http://localhost:5000/api/study/history', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setHistory(res.data);
    } catch (err) { if (err.response?.status === 401) handleLogout(); }
  };

  useEffect(() => { if (token) fetchHistory(); }, [token]);
  useEffect(() => { setUserAnswers({}); setShowResults(false); setChatHistory([]); }, [result]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setResult('');
  };

  const deleteHistory = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm("Delete this session forever?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/study/history/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const deletedItem = history.find(h => h._id === id);
      if (deletedItem && activeTitle === deletedItem.fileName) {
          setResult('');
          setActiveTitle('New Session');
      }
      fetchHistory();
    } catch (err) { console.error("Delete failed"); }
  };

  const downloadSummary = (text, title, e) => {
    e.stopPropagation();
    const cleanText = text.split('|||')[0];
    const element = document.createElement("a");
    const fileBlob = new Blob([cleanText], {type: 'text/plain'});
    element.href = URL.createObjectURL(fileBlob);
    element.download = `${title}_Summary.txt`;
    document.body.appendChild(element);
    element.click();
  };

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    const formData = new FormData();
    formData.append('pdf', file);
    try {
      const response = await axios.post('http://localhost:5000/api/study/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data', 'Authorization': `Bearer ${token}` },
      });
      setResult(response.data.analysis);
      setActiveTitle(response.data.fileName);
      fetchHistory();
    } catch (err) { console.error("Upload failed"); }
    finally { setLoading(false); }
  };

  const handleTryAgain = () => {
    setUserAnswers({});
    setShowResults(false);
  };

 const handleGenerateNewQuestions = async () => {
  setLoading(true);
  setShowResults(false);
  setUserAnswers({});
  
  try {
    // 1. Grab just the summary text (before the ||| separator)
    const currentSummary = result.split('|||')[0];

    // 2. Call the new regenerate endpoint (no file needed!)
    const response = await axios.post('http://localhost:5000/api/study/regenerate', 
      { summary: currentSummary },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    
    // 3. Update the state with the OLD summary + the NEW quiz
    setResult(`${currentSummary}|||${response.data.newQuiz}`);
    
    // 4. Refresh history so the new quiz is saved to the DB session
    fetchHistory();
  } catch (err) {
    console.error("Regeneration failed", err);
    alert("Smartie is tired! Try clicking generate again.");
  } finally {
    setLoading(false);
  }
};

  const handleChat = async (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const userMsg = { role: 'user', text: chatInput };
    setChatHistory(prev => [...prev, userMsg]);
    const currentInput = chatInput;
    setChatInput('');

    try {
      const response = await axios.post('http://localhost:5000/api/study/chat', 
        { message: currentInput, summary: result.split('|||')[0], history: chatHistory },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setChatHistory(prev => [...prev, { role: 'ai', text: response.data.reply }]);
    } catch (err) {
      setChatHistory(prev => [...prev, { role: 'ai', text: "Connection lost." }]);
    }
  };

  const renderQuiz = () => {
  // If there's no result or no separator, don't show anything
  if (!result || !result.includes('|||')) return null;

  // 1. Get the Quiz part and clean it up
  const quizData = result.split('|||')[1]
    .replace(/### QUIZ SECTION/gi, '')
    .trim();

  // 2. Split into individual questions
  const questions = quizData.split('Q:').filter(q => q.trim().length > 10).slice(0, 3);

  // If no questions were parsed, don't render the box
  if (questions.length === 0) return null;

  return (
    <div className="quiz-container">
      <h3 className="accent-text">🧠 Knowledge Check</h3>
      {questions.map((qBlock, idx) => {
        const lines = qBlock.trim().split('\n');
        const questionText = lines[0];
        
        // Find the correct answer letter (e.g., "ANSWER: B")
        const answerMatch = qBlock.match(/ANSWER:\s*([A-D])/i);
        const correctAnswer = answerMatch ? answerMatch[1].toUpperCase() : "";

        // Helper to find option text even if Gemini puts them on one line
        const getOption = (letter) => {
          const reg = new RegExp(`${letter}\\)(.*?)(?=[A-D]\\)|ANSWER:|$)`, 's');
          const match = qBlock.match(reg);
          return match ? match[1].trim() : "Option " + letter;
        };

        return (
          <div key={idx} className="quiz-card">
            <p><strong>{questionText}</strong></p>
            <div className="options-grid">
              {['A', 'B', 'C', 'D'].map(l => {
                const isCorrect = l === correctAnswer;
                const isSelected = userAnswers[idx] === l;
                
                let btnClass = "option-btn";
                if (showResults && isCorrect) btnClass += " correct";
                if (showResults && isSelected && !isCorrect) btnClass += " wrong";
                if (!showResults && isSelected) btnClass += " selected";

                return (
                  <button 
                    key={l} 
                    className={btnClass} 
                    onClick={() => !showResults && setUserAnswers({...userAnswers, [idx]: l})}
                  >
                    <strong>{l})</strong> {getOption(l)}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
      
      <div className="quiz-controls">
        {/* The Submit button logic - always shows if results aren't out yet */}
        {!showResults ? (
          <button 
            className="btn-neon" 
            onClick={() => setShowResults(true)}
            style={{ marginTop: '20px', width: '100%' }}
          >
            Submit Quiz
          </button>
        ) : (
          <div className="quiz-actions-row" style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
            <button className="btn-secondary" onClick={handleTryAgain}>Try Again</button>
            <button className="btn-neon" onClick={handleGenerateNewQuestions}>
              {loading ? "Thinking..." : "Generate New Questions"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
  if (!token) return <Auth setToken={(t) => { localStorage.setItem('token', t); setToken(t); }} />;

  return (
    <div className="app-container">
      <nav className="sidebar">
        <div className="brand">STUDY BUDDY</div>
        <div className="nav-group">
          <div className={`nav-item ${activeMenu === 'brainDump' ? 'active' : ''}`} onClick={() => setActiveMenu('brainDump')}>
            <span>🧠</span> Brain Dump
          </div>
          <div className={`nav-item ${activeMenu === 'shortcut' ? 'active' : ''}`} onClick={() => setActiveMenu('shortcut')}>
            <span>⚡</span> The Shortcut
          </div>
          <div className={`nav-item ${activeMenu === 'cheatcode' ? 'active' : ''}`} onClick={() => setActiveMenu('cheatcode')}>
            <span>🔮</span> Cheat Code
          </div>
        </div>
        
        <div className="history-pane">
            <p className="label">PAST SESSIONS</p>
            <div className="history-list">
              {history.map(h => (
                <div key={h._id} className="history-item" onClick={() => {setResult(h.summary); setActiveTitle(h.fileName); setActiveMenu('brainDump')}}>
                  <div className="history-content">
                    <span className="file-name">{h.fileName}</span>
                  </div>
                  <div className="history-controls">
                    <button className="icon-btn" title="Download" onClick={(e) => downloadSummary(h.summary, h.fileName, e)}>⬇</button>
                    <button className="icon-btn del" title="Delete" onClick={(e) => deleteHistory(h._id, e)}>✖</button>
                  </div>
                </div>
              ))}
            </div>
        </div>
        <div className="nav-item logout" onClick={handleLogout}>🚪 Logout</div>
      </nav>

      <main className="workspace">
        <header className="workspace-header">
            <div className="status-dot"></div>
            <h2 className="active-title">
                {activeMenu === 'brainDump' ? activeTitle : 
                 activeMenu === 'shortcut' ? 'THE SHORTCUT' : 'CHEAT CODE'}
            </h2>
        </header>

        {activeMenu === 'brainDump' && (
          <NeuralNotes 
            result={result}
            file={file}
            setFile={setFile}
            handleUpload={handleUpload}
            loading={loading}
            renderQuiz={renderQuiz}
            chatHistory={chatHistory}
            chatInput={chatInput}
            setChatInput={setChatInput}
            handleChat={handleChat}
          />
        )}

        {activeMenu === 'shortcut' && (
            <div className="glass-panel" style={{textAlign: 'center', padding: '100px'}}>
                <h2>⚡ The Shortcut is coming soon!</h2>
                <p>Smartie is sharpening his pencils for instant answers.</p>
            </div>
        )}
      </main>
    </div>
  );
}

export default App;