import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import WelcomeScreen from './pages/WelcomeScreen';
import RegistrationScreen from './pages/RegistrationScreen';
import QuestionnaireScreen from './pages/QuestionnaireScreen';
import GameScreen from './pages/GameScreen';
import ResultsScreen from './pages/ResultsScreen';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<WelcomeScreen />} />
        <Route path="/registration" element={<RegistrationScreen />} />
        <Route path="/questionnaire" element={<QuestionnaireScreen />} />
        <Route path="/game" element={<GameScreen />} />
        <Route path="/results" element={<ResultsScreen />} />
      </Routes>
    </Router>
  );
}

export default App;
