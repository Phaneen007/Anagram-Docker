import { useNavigate } from 'react-router-dom';
import './WelcomeScreen.css';

export default function WelcomeScreen() {
  const navigate = useNavigate();

  const handleStart = () => {
    navigate('/registration');
  };

  const showHowToPlay = () => {
    alert(`How to Play:

1. Answer a Personal Question
   You'll be asked a simple question about your preferences.

2. Solve Anagrams
   Unscramble 5 words - some related to your answer, others random.

3. Beat the Clock
   You have 90 seconds to solve all anagrams.

4. Use Hints Wisely
   Hints are available but reduce your score to 0.5 points per word.

Scoring:
• Correct without hint: 1 point
• Correct with hint: 0.5 points
• Incorrect: 0 points`);
  };

  return (
    <div className="welcome-screen">
      <div className="welcome-container">
        <div className="welcome-spacer" />
        
        <div className="welcome-content scale-in">
          <div className="welcome-icon">
            <svg width="80" height="80" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M9.5 2C8.67157 2 8 2.67157 8 3.5V4.5C8 5.32843 8.67157 6 9.5 6H14.5C15.3284 6 16 5.32843 16 4.5V3.5C16 2.67157 15.3284 2 14.5 2H9.5Z" fill="currentColor"/>
              <path d="M6.5 6C5.67157 6 5 6.67157 5 7.5V20.5C5 21.3284 5.67157 22 6.5 22H17.5C18.3284 22 19 21.3284 19 20.5V7.5C19 6.67157 18.3284 6 17.5 6H6.5ZM10 10H14V12H10V10ZM10 14H14V16H10V14Z" fill="currentColor"/>
            </svg>
          </div>
          
          <h1 className="welcome-title">Anagram Challenge</h1>
          
          <p className="welcome-subtitle">
            Test your word-solving skills!<br />
            Unscramble words and beat the clock.
          </p>
        </div>
        
        <div className="welcome-spacer" />
        
        <div className="welcome-actions">
          <button className="btn btn-primary btn-full" onClick={handleStart}>
            Start Game
          </button>
          
          <button className="btn btn-text" onClick={showHowToPlay}>
            How to Play
          </button>
        </div>
      </div>
    </div>
  );
}
