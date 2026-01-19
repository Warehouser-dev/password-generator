import { useState } from 'react';
import { Key, Copy, Check, RefreshCw } from 'lucide-react';
import './App.css';

function App() {
  const [length, setLength] = useState(16);
  const [includeUppercase, setIncludeUppercase] = useState(true);
  const [includeLowercase, setIncludeLowercase] = useState(true);
  const [includeNumbers, setIncludeNumbers] = useState(true);
  const [includeSymbols, setIncludeSymbols] = useState(true);
  const [count, setCount] = useState(1);
  const [passwords, setPasswords] = useState([]);
  const [copiedIndex, setCopiedIndex] = useState(null);

  const generatePassword = () => {
    const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lowercase = 'abcdefghijklmnopqrstuvwxyz';
    const numbers = '0123456789';
    const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?';

    let chars = '';
    if (includeUppercase) chars += uppercase;
    if (includeLowercase) chars += lowercase;
    if (includeNumbers) chars += numbers;
    if (includeSymbols) chars += symbols;

    if (chars === '') return '';

    let password = '';
    const array = new Uint32Array(length);
    crypto.getRandomValues(array);
    
    for (let i = 0; i < length; i++) {
      password += chars[array[i] % chars.length];
    }

    return password;
  };

  const calculateStrength = (password) => {
    let score = 0;
    
    if (password.length >= 12) score += 2;
    else if (password.length >= 8) score += 1;
    
    if (/[a-z]/.test(password)) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^a-zA-Z0-9]/.test(password)) score += 1;

    if (score <= 2) return 'weak';
    if (score <= 4) return 'fair';
    if (score <= 5) return 'good';
    return 'strong';
  };

  const handleGenerate = () => {
    const newPasswords = [];
    for (let i = 0; i < count; i++) {
      const pwd = generatePassword();
      newPasswords.push({
        value: pwd,
        strength: calculateStrength(pwd)
      });
    }
    setPasswords(newPasswords);
    setCopiedIndex(null);
  };

  const handleCopy = (password, index) => {
    navigator.clipboard.writeText(password);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="container">
      <header>
        <h1>
          <Key size={36} />
          Password Generator
        </h1>
        <p className="subtitle">Generate secure passwords with custom options</p>
      </header>

      <div className="options-section">
        <div className="option-group">
          <label className="option-label">Password Length: {length}</label>
          <div className="slider-container">
            <input
              type="range"
              min="4"
              max="64"
              value={length}
              onChange={(e) => setLength(Number(e.target.value))}
            />
            <span className="length-value">{length}</span>
          </div>
        </div>

        <div className="option-group">
          <label className="option-label">Character Types</label>
          <div className="checkboxes">
            <label className="checkbox-item">
              <input
                type="checkbox"
                checked={includeUppercase}
                onChange={(e) => setIncludeUppercase(e.target.checked)}
              />
              <span>Uppercase (A-Z)</span>
            </label>
            <label className="checkbox-item">
              <input
                type="checkbox"
                checked={includeLowercase}
                onChange={(e) => setIncludeLowercase(e.target.checked)}
              />
              <span>Lowercase (a-z)</span>
            </label>
            <label className="checkbox-item">
              <input
                type="checkbox"
                checked={includeNumbers}
                onChange={(e) => setIncludeNumbers(e.target.checked)}
              />
              <span>Numbers (0-9)</span>
            </label>
            <label className="checkbox-item">
              <input
                type="checkbox"
                checked={includeSymbols}
                onChange={(e) => setIncludeSymbols(e.target.checked)}
              />
              <span>Symbols (!@#$...)</span>
            </label>
          </div>
        </div>

        <div className="option-group">
          <label className="option-label">Number of Passwords</label>
          <div className="count-selector">
            {[1, 3, 5, 10].map((num) => (
              <button
                key={num}
                className={`count-btn ${count === num ? 'active' : ''}`}
                onClick={() => setCount(num)}
              >
                {num}
              </button>
            ))}
          </div>
        </div>
      </div>

      <button className="generate-btn" onClick={handleGenerate}>
        <RefreshCw size={24} />
        Generate Password{count > 1 ? 's' : ''}
      </button>

      <div className="passwords-section">
        {passwords.length === 0 ? (
          <div className="empty-state">
            <Key size={48} strokeWidth={1.5} />
            <p>Click generate to create secure passwords</p>
          </div>
        ) : (
          passwords.map((pwd, index) => (
            <div
              key={index}
              className="password-card"
              onClick={() => handleCopy(pwd.value, index)}
            >
              <span className="password-text">{pwd.value}</span>
              <div className="password-actions">
                <span className={`strength-badge strength-${pwd.strength}`}>
                  {pwd.strength}
                </span>
                <div className="copy-icon">
                  {copiedIndex === index ? <Check size={20} /> : <Copy size={20} />}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default App;
