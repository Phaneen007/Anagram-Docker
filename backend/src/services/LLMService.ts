import axios from 'axios';
import config from '../config';

interface LLMResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

export class LLMService {
  private static mockWordDatabase: Record<string, string[]> = {
    pizza: ['cheese', 'tomato', 'italian', 'dough', 'sauce', 'pepperoni'],
    reading: ['library', 'novel', 'bookshelf', 'chapter', 'author'],
    beach: ['ocean', 'sandy', 'waves', 'coastal', 'surfing'],
    music: ['melody', 'rhythm', 'harmony', 'concert', 'singing'],
    coffee: ['espresso', 'brewing', 'caffeine', 'roasted'],
    movie: ['cinema', 'director', 'screen', 'acting', 'filming'],
    default: ['puzzle', 'gaming', 'challenge', 'thinking', 'solving']
  };

  private static randomWords: string[] = [
    'computer', 'software', 'cricket', 'rainbow', 'kitchen',
    'blanket', 'trumpet', 'volcano', 'pyramid', 'diamond',
    'jungle', 'fortress', 'magnet', 'crystal', 'planet'
  ];

  static async generateWords(topic: string, question: string): Promise<string[]> {
    // Check if API key is configured
    if (!config.llm.apiKey || config.llm.apiKey === 'your_openrouter_api_key_here') {
      console.warn('LLM API key not configured. Using mock words.');
      return this.generateMockWords(topic);
    }

    try {
      const prompt = `The user was asked: "${question}"
Their answer was: "${topic}"
Based on this context, generate a total of ${config.game.totalWords} single words with minimum of ${config.game.minWordLength} letters and maximum of ${config.game.maxWordLength} letters: exactly ${config.game.numRelatedWords} of them strongly related to the topic "${topic}", and exactly ${config.game.numRandomWords} completely random and unrelated.
Return only a flat list of lowercase words separated by a comma and a space (no brackets, bullets, numbering or explanations).
Example output for the question 'What is your favorite dish' and the submitted topic 'Italian cuisine': tiramisu, focaccia, linguini, cricketer, software`;

      const response = await axios.post<LLMResponse>(
        config.llm.apiUrl,
        {
          model: config.llm.model,
          messages: [
            { role: 'user', content: prompt }
          ],
          temperature: config.llm.temperature,
          max_tokens: config.llm.maxTokens
        },
        {
          headers: {
            'Authorization': `Bearer ${config.llm.apiKey}`,
            'HTTP-Referer': 'http://localhost',
            'Content-Type': 'application/json'
          },
          timeout: 10000 // 10 second timeout
        }
      );

      const text = response.data.choices[0].message.content;
      const words = text
        .split(',')
        .map(word => word.trim().toLowerCase().replace(/[^a-z]/g, ''))
        .filter(word => word.length > 0);

      console.log('LLM generated words:', words);

      // Validate word count
      if (words.length < config.game.totalWords) {
        console.warn('LLM returned fewer words than expected. Padding with fallback words.');
        while (words.length < config.game.totalWords) {
          words.push(this.getFallbackWord(words.length));
        }
      } else if (words.length > config.game.totalWords) {
        console.warn('LLM returned more words than expected. Truncating.');
        return words.slice(0, config.game.totalWords);
      }

      return words;
    } catch (error) {
      console.error('Error calling LLM API:', error);
      console.log('Falling back to mock words');
      return this.generateMockWords(topic);
    }
  }

  private static generateMockWords(topic: string): string[] {
    const normalizedTopic = topic.toLowerCase();
    const relatedWords = this.mockWordDatabase[normalizedTopic] || this.mockWordDatabase.default;

    // Pick related words
    const selectedRelated = this.shuffleArray([...relatedWords])
      .slice(0, config.game.numRelatedWords);

    // Pick random words
    const selectedRandom = this.shuffleArray([...this.randomWords])
      .slice(0, config.game.numRandomWords);

    const result = [...selectedRelated, ...selectedRandom];
    
    // Shuffle the final list
    const shuffled = this.shuffleArray(result);
    
    console.log('Using mock words:', shuffled);
    return shuffled;
  }

  private static getFallbackWord(index: number): string {
    const fallbackWords = [
      'puzzle', 'gaming', 'challenge', 'thinking', 'solving',
      'mystery', 'testing', 'playing', 'winning', 'learning'
    ];
    return fallbackWords[index % fallbackWords.length];
  }

  private static shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  static makeAnagram(word: string): string {
    let letters = word.split('');
    
    // Try up to 10 times to create a different anagram
    for (let i = 0; i < 10; i++) {
      letters = this.shuffleArray(letters);
      const shuffled = letters.join('');
      if (shuffled !== word) {
        return shuffled;
      }
    }
    
    return letters.join('');
  }

  static generateHint(word: string): string {
    if (word.length === 0) return '';
    return `Starts with '${word[0].toUpperCase()}' and ends with '${word[word.length - 1]}'`;
  }
}
