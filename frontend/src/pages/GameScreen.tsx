import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../services/api';
import { Anagram } from '../types';
import './GameScreen.css';

interface GameState {
  sessionId: number;
  anagrams: Anagram[];
  controllers: string[];
  hintsUsed: boolean[];
  hints: string[];
  submitted: boolean[];
  timePerAnagram: number[];
  anagramStartTimes: Map<number, Date>;
  remainingSeconds: number;
}

const QUESTIONS = [
  "What is your favorite book?",
  "What is your favorite movie?",
  "What is your favorite hobby?",
  "What is your favorite cuisine?",
  "What is your favorite season?",
  "What is your favorite animal?",
  "What is your favorite color?",
  "What is your favorite song?",
  "What is your favorite TV show?",
  "What is your favorite holiday destination?",
  "What is your favorite type of music?",
  "What is your favorite gadget?",
  "What is your favorite childhood toy?",
  "What is your favorite type of weather?",
  "What is your favorite relaxation activity?",
  "What is your favorite language?",
  "What is your favorite type of exercise?",
  "What is your favorite mode of transportation?",
  "What is your favorite city?",
  "What is your favorite plant or flower?",
  "What is your favorite time of day?",
  "What is your favorite festival?",
  "What is your favorite ice cream flavor?",
  "What is your favorite board game?"
];

export default function GameScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const userId = location.state?.userId;
  
  const [isLoading, setIsLoading] = useState(true);
  const [isGameStarted, setIsGameStarted] = useState(false);
  const [error, setError] = useState('');
  
  const [selectedQuestion, setSelectedQuestion] = useState('');
  const [topicAnswer, setTopicAnswer] = useState('');
  const [topicInput, setTopicInput] = useState('');
  
  const [gameState, setGameState] = useState<GameState | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!userId) {
      navigate('/registration');
      return;
    }
    
    // Select random question
    const randomQuestion = QUESTIONS[Math.floor(Math.random() * QUESTIONS.length)];
    setSelectedQuestion(randomQuestion);
    setIsLoading(false);
    
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [userId, navigate]);

  const startGame = async () => {
    if (!topicInput.trim()) {
      setError('Please enter an answer');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await api.startGame({
        userId,
        questionText: selectedQuestion,
        topicAnswer: topicInput.trim()
      });

      const initialState: GameState = {
        sessionId: response.sessionId,
        anagrams: response.anagrams,
        controllers: new Array(response.anagrams.length).fill(''),
        hintsUsed: new Array(response.anagrams.length).fill(false),
        hints: response.anagrams.map(() => ''),
        submitted: new Array(response.anagrams.length).fill(false),
        timePerAnagram: new Array(response.anagrams.length).fill(0),
        anagramStartTimes: new Map(
          response.anagrams.map(a => [a.anagramId, new Date()])
        ),
        remainingSeconds: response.timeLimit
      };

      setGameState(initialState);
      setTopicAnswer(topicInput.trim());
      setIsGameStarted(true);
      setIsLoading(false);
      
      startTimer(initialState);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to start game. Please try again.');
      setIsLoading(false);
    }
  };

  const startTimer = (state: GameState) => {
    timerRef.current = setInterval(() => {
      setGameState(prev => {
        if (!prev || prev.remainingSeconds <= 0) {
          if (timerRef.current) clearInterval(timerRef.current);
          if (prev) endGame(prev);
          return prev;
        }
        
        return {
          ...prev,
          remainingSeconds: prev.remainingSeconds - 1
        };
      });
    }, 1000);
  };

  const handleInputChange = (index: number, value: string) => {
    if (!gameState || gameState.submitted[index]) return;
    
    setGameState(prev => {
      if (!prev) return prev;
      const newControllers = [...prev.controllers];
      newControllers[index] = value;
      return { ...prev, controllers: newControllers };
    });
  };

  const useHint = async (index: number) => {
    if (!gameState || gameState.hintsUsed[index] || gameState.submitted[index]) return;

    try {
      const hint = await api.getHint({
        sessionId: gameState.sessionId,
        anagramId: gameState.anagrams[index].anagramId
      });

      setGameState(prev => {
        if (!prev) return prev;
        const newHintsUsed = [...prev.hintsUsed];
        const newHints = [...prev.hints];
        newHintsUsed[index] = true;
        newHints[index] = hint;
        return { ...prev, hintsUsed: newHintsUsed, hints: newHints };
      });
    } catch (err) {
      console.error('Failed to get hint:', err);
    }
  };

  const submitSingleAnagram = async (index: number) => {
    if (!gameState || gameState.submitted[index]) return;

    const startTime = gameState.anagramStartTimes.get(gameState.anagrams[index].anagramId);
    const timeTaken = startTime ? Math.floor((Date.now() - startTime.getTime()) / 1000) : 0;

    setGameState(prev => {
      if (!prev) return prev;
      const newSubmitted = [...prev.submitted];
      const newTimePerAnagram = [...prev.timePerAnagram];
      newSubmitted[index] = true;
      newTimePerAnagram[index] = timeTaken;
      return { ...prev, submitted: newSubmitted, timePerAnagram: newTimePerAnagram };
    });

    try {
      const result = await api.submitGuess({
        sessionId: gameState.sessionId,
        anagramId: gameState.anagrams[index].anagramId,
        userGuess: gameState.controllers[index].trim(),
        hintUsed: gameState.hintsUsed[index],
        timeToSolve: timeTaken
      });

      // Show feedback
      alert(result.isCorrect 
        ? `✅ Correct! (${timeTaken}s)` 
        : '❌ Incorrect. Keep going!');
    } catch (err) {
      console.error('Failed to submit guess:', err);
    }
  };

  const submitAllGuesses = async () => {
    if (!gameState) return;

    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    // Submit any unsubmitted anagrams
    for (let i = 0; i < gameState.anagrams.length; i++) {
      if (!gameState.submitted[i]) {
        await submitSingleAnagram(i);
      }
    }

    await endGame(gameState);
  };

  const endGame = async (state: GameState) => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    const totalTimeUsed = state.timeLimit - state.remainingSeconds;

    try {
      const results = await api.completeSession({
        sessionId: state.sessionId,
        totalTimeUsed
      });

      // Navigate to results
      navigate('/results', {
        state: {
          userId,
          sessionId: state.sessionId,
          ...results
        }
      });
    } catch (err) {
      console.error('Failed to complete session:', err);
    }
  };

  if (isLoading) {
    return (
      <div className="game-screen">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading game...</p>
        </div>
      </div>
    );
  }

  if (!isGameStarted) {
    return (
      <div className="game-screen">
        <div className="game-header">
          <h2>Anagram Challenge</h2>
        </div>
        
        <div className="game-setup">
          <div className="setup-icon">
            <svg width="80" height="80" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M9.5 2C8.67157 2 8 2.67157 8 3.5V4.5C8 5.32843 8.67157 6 9.5 6H14.5C15.3284 6 16 5.32843 16 4.5V3.5C16 2.67157 15.3284 2 14.5 2H9.5Z" fill="currentColor"/>
              <path d="M6.5 6C5.67157 6 5 6.67157 5 7.5V20.5C5 21.3284 5.67157 22 6.5 22H17.5C18.3284 22 19 21.3284 19 20.5V7.5C19 6.67157 18.3284 6 17.5 6H6.5ZM10 10H14V12H10V10ZM10 14H14V16H10V14Z" fill="currentColor"/>
            </svg>
          </div>

          <h3>Answer the question to generate anagrams:</h3>

          <div className="question-card">
            <p>{selectedQuestion}</p>
          </div>

          <input
            type="text"
            className="input topic-input"
            placeholder="Your one-word answer (e.g., pizza, reading, beach)"
            value={topicInput}
            onChange={(e) => setTopicInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && startGame()}
          />

          {error && <div className="error">{error}</div>}

          <button className="btn btn-primary btn-full" onClick={startGame}>
            Start Game
          </button>

          <p className="game-instructions">
            You'll have 90 seconds to solve 5 anagrams!<br />
            3 related to your answer, 2 random.
          </p>
        </div>
      </div>
    );
  }

  // Game screen continues in next part...
  return (
    <div className="game-screen">
      <div className="game-header">
        <h2>Solve Anagrams</h2>
        <div className={`timer ${gameState && gameState.remainingSeconds <= 10 ? 'timer-warning' : ''}`}>
          <span>⏱</span>
          <span>{gameState?.remainingSeconds}s</span>
        </div>
      </div>

      {gameState && (
        <div className="game-content">
          <div className="topic-banner">
            <h3>Topic: "{topicAnswer}"</h3>
            <p>Remember: Only 3 out of 5 words are related!</p>
          </div>

          {gameState.anagrams.map((anagram, index) => (
            <div key={anagram.anagramId} className="anagram-card">
              <div className="anagram-header">
                <span className="anagram-number">Anagram {index + 1}:</span>
                <span className="anagram-text">{anagram.anagramWord.toUpperCase()}</span>
              </div>

              <input
                type="text"
                className="input"
                placeholder="Enter the original word"
                value={gameState.controllers[index]}
                onChange={(e) => handleInputChange(index, e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && submitSingleAnagram(index)}
                disabled={gameState.submitted[index]}
              />

              <div className="anagram-actions">
                <button
                  className="btn btn-text"
                  onClick={() => useHint(index)}
                  disabled={gameState.hintsUsed[index] || gameState.submitted[index]}
                >
                  💡 {gameState.hintsUsed[index] ? 'Hint Used' : 'Get Hint (-0.5)'}
                </button>

                <button
                  className="btn btn-primary"
                  onClick={() => submitSingleAnagram(index)}
                  disabled={gameState.submitted[index]}
                >
                  {gameState.submitted[index] 
                    ? `✓ Submitted (${gameState.timePerAnagram[index]}s)` 
                    : 'Submit'}
                </button>
              </div>

              {gameState.hintsUsed[index] && gameState.hints[index] && (
                <div className="hint-box">
                  ℹ️ {gameState.hints[index]}
                </div>
              )}
            </div>
          ))}

          <button className="btn btn-primary btn-full" onClick={submitAllGuesses}>
            Submit All Answers
          </button>
        </div>
      )}
    </div>
  );
}
