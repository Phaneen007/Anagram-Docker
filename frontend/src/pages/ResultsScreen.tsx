import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { CompleteSessionResponse } from '../types';
import './ResultsScreen.css';

export default function ResultsScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const results = location.state as CompleteSessionResponse & { userId: number; sessionId: number };

  useEffect(() => {
    if (!results) {
      navigate('/');
    }
  }, [results, navigate]);

  if (!results) {
    return null;
  }

  const getScoreColor = (): string => {
    const percentage = (results.totalScore / results.totalAnagrams) * 100;
    if (percentage >= 80) return 'score-excellent';
    if (percentage >= 60) return 'score-good';
    if (percentage >= 40) return 'score-fair';
    return 'score-needs-work';
  };

  const getScoreMessage = (): string => {
    const percentage = (results.totalScore / results.totalAnagrams) * 100;
    if (percentage >= 90) return 'Outstanding! 🌟';
    if (percentage >= 80) return 'Excellent Work! 🎉';
    if (percentage >= 70) return 'Great Job! 👏';
    if (percentage >= 60) return 'Good Effort! 👍';
    if (percentage >= 50) return 'Not Bad! 💪';
    return 'Keep Practicing! 📚';
  };

  const handlePlayAgain = () => {
    navigate('/');
  };

  const handleBackToHome = () => {
    navigate('/');
  };

  const totalTimeUsed = results.results.reduce((sum, r) => sum + r.timeToSolve, 0);
  const avgTimePerWord = totalTimeUsed / results.totalAnagrams;

  return (
    <div className="results-screen">
      <div className="results-header">
        <h2>Game Results</h2>
      </div>

      <div className="results-content">
        <div className={`score-card ${getScoreColor()} scale-in`}>
          <div className="score-icon">🏆</div>
          <h3>{getScoreMessage()}</h3>
          <p className="score-label">Final Score</p>
          <div className="score-value">
            {results.totalScore.toFixed(1)} / {results.totalAnagrams}
          </div>
          <p className="score-percentage">
            {((results.totalScore / results.totalAnagrams) * 100).toFixed(1)}%
          </p>
        </div>

        <div className="stats-card">
          <h3>Statistics</h3>
          <div className="stats-grid">
            <div className="stat-item">
              <span className="stat-icon success">✓</span>
              <div>
                <div className="stat-label">Correct Answers</div>
                <div className="stat-value">{results.correctAnswers} out of {results.totalAnagrams}</div>
              </div>
            </div>

            <div className="stat-item">
              <span className="stat-icon info">⏱</span>
              <div>
                <div className="stat-label">Time Used</div>
                <div className="stat-value">{totalTimeUsed}s total</div>
              </div>
            </div>

            <div className="stat-item">
              <span className="stat-icon warning">💡</span>
              <div>
                <div className="stat-label">Hints Used</div>
                <div className="stat-value">{results.hintsUsed} {results.hintsUsed === 1 ? 'hint' : 'hints'}</div>
              </div>
            </div>

            <div className="stat-item">
              <span className="stat-icon primary">⚡</span>
              <div>
                <div className="stat-label">Average Time per Word</div>
                <div className="stat-value">{avgTimePerWord.toFixed(1)}s</div>
              </div>
            </div>
          </div>
        </div>

        <div className="answers-card">
          <h3>Your Answers</h3>
          {results.results.map((result, index) => (
            <div 
              key={index} 
              className={`answer-item ${result.isCorrect ? 'answer-correct' : 'answer-incorrect'}`}
            >
              <div className="answer-header">
                <span className="answer-icon">
                  {result.isCorrect ? '✓' : '✗'}
                </span>
                <span className="answer-label">Anagram {index + 1}</span>
              </div>
              
              <div className="answer-details">
                <div className="answer-row">
                  <span className="answer-key">Scrambled:</span>
                  <span className="answer-value scrambled">{result.anagramWord.toUpperCase()}</span>
                </div>
                <div className="answer-row">
                  <span className="answer-key">Correct:</span>
                  <span className="answer-value correct">{result.originalWord}</span>
                </div>
                <div className="answer-row">
                  <span className="answer-key">Your guess:</span>
                  <span className={`answer-value ${result.isCorrect ? 'correct' : 'incorrect'}`}>
                    {result.userGuess || '(no answer)'}
                  </span>
                </div>
                {result.timeToSolve > 0 && (
                  <div className="answer-row">
                    <span className="answer-key">⏱ Time:</span>
                    <span className="answer-value">{result.timeToSolve}s</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="results-actions">
          <button className="btn btn-primary btn-full" onClick={handlePlayAgain}>
            Play Again
          </button>
          <button className="btn btn-secondary btn-full" onClick={handleBackToHome}>
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}
