import { Router, Request, Response } from 'express';
import { GameService } from '../services/GameService';
import { getDB } from '../database';

const router = Router();

// Initialize game service
const db = getDB().getDatabase();
const gameService = new GameService(db);

// ========================================
// USER ROUTES
// ========================================

// Register a new user
router.post('/users/register', async (req: Request, res: Response) => {
  try {
    const userId = await gameService.registerUser(req.body);
    res.status(201).json({ userId, message: 'User registered successfully' });
  } catch (error: any) {
    console.error('Error registering user:', error);
    res.status(400).json({ error: error.message || 'Failed to register user' });
  }
});

// ========================================
// QUESTIONNAIRE ROUTES
// ========================================

// Save questionnaire
router.post('/questionnaire', async (req: Request, res: Response) => {
  try {
    await gameService.saveQuestionnaire(req.body);
    res.status(201).json({ message: 'Questionnaire saved successfully' });
  } catch (error: any) {
    console.error('Error saving questionnaire:', error);
    res.status(400).json({ error: error.message || 'Failed to save questionnaire' });
  }
});

// ========================================
// GAME ROUTES
// ========================================

// Start a new game session
router.post('/game/start', async (req: Request, res: Response) => {
  try {
    const result = await gameService.startGame(req.body);
    res.status(201).json(result);
  } catch (error: any) {
    console.error('Error starting game:', error);
    res.status(400).json({ error: error.message || 'Failed to start game' });
  }
});

// Submit a guess
router.post('/game/guess', async (req: Request, res: Response) => {
  try {
    const result = await gameService.submitGuess(req.body);
    res.status(200).json(result);
  } catch (error: any) {
    console.error('Error submitting guess:', error);
    res.status(400).json({ error: error.message || 'Failed to submit guess' });
  }
});

// Request a hint
router.post('/game/hint', async (req: Request, res: Response) => {
  try {
    const { sessionId, anagramId } = req.body;
    const hint = await gameService.useHint(sessionId, anagramId);
    res.status(200).json({ hint });
  } catch (error: any) {
    console.error('Error getting hint:', error);
    res.status(400).json({ error: error.message || 'Failed to get hint' });
  }
});

// Complete a game session
router.post('/game/complete', async (req: Request, res: Response) => {
  try {
    const result = await gameService.completeSession(req.body);
    res.status(200).json(result);
  } catch (error: any) {
    console.error('Error completing session:', error);
    res.status(400).json({ error: error.message || 'Failed to complete session' });
  }
});

// ========================================
// HEALTH CHECK
// ========================================

router.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

export default router;
