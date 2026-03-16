import { useState, useEffect } from 'react';
import axios from 'axios';
import './Auth.css';

const Auth = ({ setToken }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });

  useEffect(() => {
    const handleMouse = (e) => {
      document.documentElement.style.setProperty('--mouse-x', `${e.clientX}px`);
      document.documentElement.style.setProperty('--mouse-y', `${e.clientY}px`);
    };
    window.addEventListener('mousemove', handleMouse);
    return () => window.removeEventListener('mousemove', handleMouse);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const endpoint = isLogin ? 'login' : 'register';
    try {
      const res = await axios.post(`http://localhost:5000/api/auth/${endpoint}`, formData);
      if (isLogin) {
        localStorage.setItem('token', res.data.token);
        setToken(res.data.token);
      } else {
        alert("Account Created! Smartie is ready for you.");
        setIsLogin(true);
      }
    } catch (err) { alert("Auth Error: Check your credentials"); }
  };

  return (
    <div className="auth-viewport">
      <div className="cursor-glow"></div>
      
      <div className="particle-container">
        {[...Array(30)].map((_, i) => (
          <div 
            key={i} 
            className="particle" 
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 4}s`
            }}
          ></div>
        ))}
      </div>

      <div className="auth-card">
        <div className="robo-avatar">🤖</div>
        <h1>STUDY BUDDY</h1>
        <p>Locked in? Let's get to work.</p>

        <form className="input-group" onSubmit={handleSubmit}>
          {!isLogin && (
            <input 
              className="input-field" 
              placeholder="YOUR_NAME" 
              onChange={e => setFormData({...formData, name: e.target.value})} 
              required
            />
          )}
          <input 
            className="input-field" 
            type="email" 
            placeholder="EMAIL_ADDRESS" 
            onChange={e => setFormData({...formData, email: e.target.value})} 
            required
          />
          <input 
            className="input-field" 
            type="password" 
            placeholder="SECRET_PASSWORD" 
            onChange={e => setFormData({...formData, password: e.target.value})} 
            required
          /><br></br>
          <button className="action-btn" type="submit">
            {isLogin ? 'Let’s Go!' : 'Join the Squad'}
          </button>
        </form>

        <p className="footer-text">
          {isLogin ? "New here?" : "Already a buddy?"}
          <b onClick={() => setIsLogin(!isLogin)}>
            {isLogin ? " [SIGN_UP]" : " [LOG_IN]"}
          </b>
        </p>
      </div>
    </div>
  );
};

export default Auth;