import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { AGE_RANGES, EDUCATION_LEVELS, LANGUAGES, GENDERS, RegistrationFormData } from '../types';
import './RegistrationScreen.css';

export default function RegistrationScreen() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState<RegistrationFormData>({
    username: '',
    email: '',
    profession: '',
    yearsOfExperience: '',
    ageRange: '18-25',
    educationLevel: "Bachelor's",
    nativeLanguage: 'English',
    gender: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!formData.username.trim()) {
      setError('Please enter a username');
      return;
    }
    
    if (!formData.profession.trim()) {
      setError('Please enter your profession');
      return;
    }
    
    if (!formData.yearsOfExperience) {
      setError('Please enter years of experience');
      return;
    }

    setLoading(true);

    try {
      const userId = await api.registerUser({
        username: formData.username.trim(),
        email: formData.email.trim() || undefined,
        profession: formData.profession.trim(),
        yearsOfExperience: parseInt(formData.yearsOfExperience),
        ageRange: formData.ageRange,
        educationLevel: formData.educationLevel,
        nativeLanguage: formData.nativeLanguage,
        gender: formData.gender || undefined
      });

      // Navigate to questionnaire with userId
      navigate('/questionnaire', { state: { userId } });
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to register. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="registration-screen">
      <div className="registration-header">
        <h2>Registration</h2>
      </div>
      
      {loading ? (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Registering user...</p>
        </div>
      ) : (
        <div className="registration-content">
          <div className="registration-intro">
            <h3>Tell us about yourself</h3>
            <p>This helps us understand player demographics for research.</p>
          </div>

          <form onSubmit={handleSubmit} className="registration-form">
            <div className="form-group">
              <label className="label">Username *</label>
              <input
                type="text"
                name="username"
                className="input"
                value={formData.username}
                onChange={handleChange}
                placeholder="Enter username"
                required
              />
            </div>

            <div className="form-group">
              <label className="label">Email (optional)</label>
              <input
                type="email"
                name="email"
                className="input"
                value={formData.email}
                onChange={handleChange}
                placeholder="your.email@example.com"
              />
            </div>

            <div className="form-group">
              <label className="label">Profession *</label>
              <input
                type="text"
                name="profession"
                className="input"
                value={formData.profession}
                onChange={handleChange}
                placeholder="e.g., Software Engineer"
                required
              />
            </div>

            <div className="form-group">
              <label className="label">Years of Experience *</label>
              <input
                type="number"
                name="yearsOfExperience"
                className="input"
                value={formData.yearsOfExperience}
                onChange={handleChange}
                placeholder="0"
                min="0"
                required
              />
            </div>

            <div className="form-group">
              <label className="label">Age Range *</label>
              <select
                name="ageRange"
                className="input"
                value={formData.ageRange}
                onChange={handleChange}
                required
              >
                {AGE_RANGES.map(range => (
                  <option key={range} value={range}>{range}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="label">Education Level *</label>
              <select
                name="educationLevel"
                className="input"
                value={formData.educationLevel}
                onChange={handleChange}
                required
              >
                {EDUCATION_LEVELS.map(level => (
                  <option key={level} value={level}>{level}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="label">Native Language *</label>
              <select
                name="nativeLanguage"
                className="input"
                value={formData.nativeLanguage}
                onChange={handleChange}
                required
              >
                {LANGUAGES.map(lang => (
                  <option key={lang} value={lang}>{lang}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="label">Gender (optional)</label>
              <select
                name="gender"
                className="input"
                value={formData.gender}
                onChange={handleChange}
              >
                <option value="">Select...</option>
                {GENDERS.map(gender => (
                  <option key={gender} value={gender}>{gender}</option>
                ))}
              </select>
            </div>

            {error && <div className="error">{error}</div>}

            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              Continue
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
