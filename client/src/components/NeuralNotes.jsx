import React from 'react';
import './NeuralNotes.css';

const NeuralNotes = ({ 
  result, file, setFile, handleUpload, loading, 
  renderQuiz, chatHistory, chatInput, setChatInput, handleChat 
}) => {
  return (
    <div className="scroll-content">
      {!result ? (
        <div className="glass-panel upload-hero" onClick={() => document.getElementById('f').click()}>
          <input type="file" id="f" hidden onChange={(e) => setFile(e.target.files[0])} />
          <div className="upload-art">🤖</div>
          <h3>Ready for a Brain Dump?</h3>
          <p>{file ? file.name : "Drop your PDF and let Smartie work!"}</p>
          {file && (
            <button className="btn-neon" onClick={(e) => {e.stopPropagation(); handleUpload()}} disabled={loading}>
              {loading ? "Smartie is thinking..." : "Sync Notes"}
            </button>
          )}
        </div>
      ) : (
        <div className="grid-layout">
          <div className="glass-panel summary-panel">
            <h3 className="accent-text">📚 The Breakdown</h3>
            <div className="bullet-text">
              {result.split('|||')[0].split('\n').map((line, i) => {
                if (line.startsWith('##')) return <h2 key={i} className="summary-main-title">{line.replace('##', '').trim()}</h2>;
                if (line.startsWith('###')) return <h3 key={i} className="summary-sub-title">{line.replace('###', '').trim()}</h3>;
                if (line.trim().startsWith('•') || line.trim().startsWith('-')) {
                  return (
                    <div key={i} className="bullet-item">
                      <span className="bullet-dot">✨</span>
                      <span>{line.replace(/^[•-]/, '').trim()}</span>
                    </div>
                  );
                }
                return <p key={i} className="summary-p">{line}</p>;
              })}
            </div>
            <hr className="divider" />
            {renderQuiz()}
          </div>

          <div className="glass-panel chat-panel">
            <h3 className="accent-text">💬 Talk to Smartie</h3>
            <div className="chat-box">
              {chatHistory.length === 0 && (
                <div className="bubble ai">
                    <strong>Smartie:</strong> Yo! I just finished reading your notes. They're actually pretty interesting! What should we dive into?
                </div>
              )}
              {chatHistory.map((m, i) => (
                <div key={i} className={`bubble ${m.role}`}>
                  <div className="bubble-content">
                    {m.role === 'ai' && <strong>Smartie: </strong>}
                    {m.text}
                  </div>
                </div>
              ))}
            </div>
            <form onSubmit={handleChat} className="chat-input-wrapper">
              <input value={chatInput} onChange={e => setChatInput(e.target.value)} placeholder="Ask Smartie something..." />
              <button type="submit" className="send-btn">➔</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default NeuralNotes;