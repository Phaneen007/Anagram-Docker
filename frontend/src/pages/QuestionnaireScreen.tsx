import { useState, FormEvent } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../services/api';
import { FREQUENCIES, EXPERIENCE_LEVELS, PROFICIENCIES, QuestionnaireFormData } from '../types';
import './QuestionnaireScreen.css';

export default function QuestionnaireScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const userId = location.state?.userId;
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState<QuestionnaireFormData>({
    cognitiveGamesFrequency: 'Sometimes',
    wordGameExperience: 'Intermediate',
    primaryLanguageProficiency: 'Native',
    dailyReadingHours: 2.0,
    puzzleSolvingHobby: false,
    educationField: '',
    technicalBackground: false,
    playsCrosswords: false,
    playsScrabble: false,
    playsWordle: false
  });

  if (!userId) {
    navigate('/registration');
    return null;
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      setFormData({
        ...formData,
        [name]: (e.target as HTMLInputElement).checked
      });
    } else if (name === 'dailyReadingHours') {
      setFormData({
        ...formData,
        [name]: parseFloat(value)
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await api.saveQuestionnaire({
        userId,
        ...formData
      });

      // Navigate to game with userId
      navigate('/game', { state: { userId } });
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to save questionnaire. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="questionnaire-screen">
      <div className="questionnaire-header">
        <h2>Gaming Experience</h2>
      </div>
      
      {loading ? (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Saving your responses...</p>
        </div>
      ) : (
        <div className="questionnaire-content">
          <div className="questionnaire-intro">
            <h3>Tell us about your gaming experience</h3>
            <p>This helps us understand your word puzzle background.</p>
          </div>

          <form onSubmit={handleSubmit} className="questionnaire-form">
            <div className="form-group">
              <label className="label">How often do you play cognitive/brain games?</label>
              <select
                name="cognitiveGamesFrequency"
                className="input"
                value={formData.cognitiveGamesFrequency}
                onChange={handleChange}
              >
                {FREQUENCIES.map(freq => (
                  <option key={freq} value={freq}>{freq}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="label">What is your word game experience level?</label>
              <select
                name="wordGameExperience"
                className="input"
                value={formData.wordGameExperience}
                onChange={handleChange}
              >
                {EXPERIENCE_LEVELS.map(level => (
                  <option key={level} value={level}>{level}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="label">Primary language proficiency:</label>
              <select
                name="primaryLanguageProficiency"
                className="input"
                value={formData.primaryLanguageProficiency}
                onChange={handleChange}
              >
                {PROFICIENCIES.map(prof => (
                  <option key={prof} value={prof}>{prof}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="label">
                Daily reading hours: {formData.dailyReadingHours.toFixed(1)} hours
              </label>
              <input
                type="range"
                name="dailyReadingHours"
                className="slider"
                min="0"
                max="8"
                step="0.5"
                value={formData.dailyReadingHours}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="label">Field of education (optional):</label>
              <input
                type="text"
                name="educationField"
                className="input"
                value={formData.educationField}
                onChange={handleChange}
                placeholder="e.g., Computer Science, Literature"
              />
            </div>

            <div className="checkboxes-section">
              <label className="label">Select all that apply:</label>
              
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="puzzleSolvingHobby"
                  checked={formData.puzzleSolvingHobby}
                  onChange={handleChange}
                />
                <span>I enjoy puzzle solving as a hobby</span>
              </label>

              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="technicalBackground"
                  checked={formData.technicalBackground}
                  onChange={handleChange}
                />
                <span>I have a technical/STEM background</span>
              </label>

              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="playsCrosswords"
                  checked={formData.playsCrosswords}
                  onChange={handleChange}
                />
                <span>I play crossword puzzles</span>
              </label>

              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="playsScrabble"
                  checked={formData.playsScrabble}
                  onChange={handleChange}
                />
                <span>I play Scrabble</span>
              </label>

              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="playsWordle"
                  checked={formData.playsWordle}
                  onChange={handleChange}
                />
                <span>I play Wordle</span>
              </label>
            </div>

            {error && <div className="error">{error}</div>}

            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              Start Game
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
