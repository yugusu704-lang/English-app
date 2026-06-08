import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useEffect, useState } from 'react';
import { getTodayReviewWords, updateWordReview } from '../src/services/wordManager';
import { calculateNextReview } from '../src/services/reviewScheduler';
import { recordStudySession } from '../src/services/streakTracker';
import type { Word, ConfidenceLevel } from '../src/types';

export default function ReviewScreen() {
  const [words, setWords] = useState<Word[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [options, setOptions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [finished, setFinished] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const startTime = Date.now();

  useEffect(() => {
    loadWords();
  }, []);

  async function loadWords() {
    const reviewWords = await getTodayReviewWords();
    setWords(reviewWords);
    if (reviewWords.length > 0) {
      generateOptions(reviewWords[0], reviewWords);
    }
    setIsLoading(false);
  }

  function generateOptions(word: Word, allWords: Word[]) {
    const correct = word.chinese || '暂无释义';
    const others = allWords
      .filter(w => w.id !== word.id && w.chinese)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map(w => w.chinese);

    while (others.length < 3) {
      others.push('其他释义');
    }

    const allOpts = [correct, ...others].sort(() => Math.random() - 0.5);
    setOptions(allOpts);
  }

  async function handleSelectAnswer(answer: string) {
    if (selectedAnswer) return;
    setSelectedAnswer(answer);

    const word = words[currentIndex];
    const isCorrect = answer === (word.chinese || '暂无释义');
    const confidence: ConfidenceLevel = isCorrect ? 'sure' : 'forgot';
    const { nextReviewDate, newMasteryLevel } = calculateNextReview(word, confidence);

    await updateWordReview(word.id, newMasteryLevel, isCorrect, nextReviewDate);
    if (isCorrect) setCorrectCount(prev => prev + 1);

    setTimeout(async () => {
      if (currentIndex + 1 >= words.length) {
        const duration = Math.floor((Date.now() - startTime) / 1000);
        await recordStudySession('review', words.length, correctCount + (isCorrect ? 1 : 0), duration);
        setFinished(true);
      } else {
        const nextIndex = currentIndex + 1;
        setCurrentIndex(nextIndex);
        setSelectedAnswer(null);
        generateOptions(words[nextIndex], words);
      }
    }, 800);
  }

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>加载中...</Text>
      </View>
    );
  }

  if (words.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.emptyText}>今日无需复习</Text>
        <Text style={styles.emptySubText}>继续保持学习吧！</Text>
      </View>
    );
  }

  if (finished) {
    return (
      <View style={styles.container}>
        <View style={styles.finishCard}>
          <Text style={styles.finishTitle}>复习完成!</Text>
          <Text style={styles.finishStats}>复习了 {words.length} 个单词</Text>
          <Text style={styles.finishStats}>答对 {correctCount} 个</Text>
          <Text style={styles.finishAccuracy}>
            正确率 {Math.round((correctCount / words.length) * 100)}%
          </Text>
        </View>
      </View>
    );
  }

  const currentWord = words[currentIndex];

  return (
    <View style={styles.container}>
      <Text style={styles.progress}>{currentIndex + 1} / {words.length}</Text>

      <View style={styles.card}>
        <Text style={styles.wordText}>{currentWord.english}</Text>
        {currentWord.phonetic ? (
          <Text style={styles.phoneticText}>{currentWord.phonetic}</Text>
        ) : null}
        <Text style={styles.questionText}>选择正确的中文释义：</Text>
      </View>

      <View style={styles.optionsContainer}>
        {options.map((option, index) => {
          let optionStyle: any = styles.optionBtn;
          if (selectedAnswer) {
            if (option === (currentWord.chinese || '暂无释义')) {
              optionStyle = [styles.optionBtn, styles.correctOption];
            } else if (option === selectedAnswer) {
              optionStyle = [styles.optionBtn, styles.wrongOption];
            }
          }
          return (
            <TouchableOpacity
              key={index}
              style={optionStyle}
              onPress={() => handleSelectAnswer(option)}
              disabled={!!selectedAnswer}
            >
              <Text style={styles.optionText}>{option}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    fontSize: 18,
    color: '#666',
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
  },
  emptySubText: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
  },
  progress: {
    fontSize: 16,
    color: '#666',
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 30,
    width: '100%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
    marginBottom: 30,
  },
  wordText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#1E3A5F',
    marginBottom: 8,
  },
  phoneticText: {
    fontSize: 16,
    color: '#888',
    marginBottom: 12,
  },
  questionText: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
  },
  optionsContainer: {
    width: '100%',
    gap: 12,
  },
  optionBtn: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  correctOption: {
    backgroundColor: '#D5F5E3',
    borderColor: '#27AE60',
  },
  wrongOption: {
    backgroundColor: '#FADBD8',
    borderColor: '#E74C3C',
  },
  optionText: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
  },
  finishCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 40,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  finishTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#27AE60',
    marginBottom: 20,
  },
  finishStats: {
    fontSize: 18,
    color: '#333',
    marginBottom: 8,
  },
  finishAccuracy: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1E3A5F',
    marginTop: 10,
  },
});
