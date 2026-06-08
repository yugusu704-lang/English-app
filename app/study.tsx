import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { useEffect, useState, useRef } from 'react';
import { getNewWords, updateWordReview } from '../src/services/wordManager';
import { calculateNextReview } from '../src/services/reviewScheduler';
import { recordStudySession } from '../src/services/streakTracker';
import type { Word, ConfidenceLevel } from '../src/types';

export default function StudyScreen() {
  const [words, setWords] = useState<Word[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [finished, setFinished] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const flipAnim = useRef(new Animated.Value(0)).current;
  const startTime = useRef(Date.now());

  useEffect(() => {
    loadWords();
  }, []);

  async function loadWords() {
    const newWords = await getNewWords(20);
    setWords(newWords);
    setIsLoading(false);
    startTime.current = Date.now();
  }

  function flipCard() {
    Animated.timing(flipAnim, {
      toValue: showAnswer ? 0 : 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
    setShowAnswer(!showAnswer);
  }

  async function handleAnswer(confidence: ConfidenceLevel) {
    const word = words[currentIndex];
    const { nextReviewDate, newMasteryLevel } = calculateNextReview(word, confidence);
    const isCorrect = confidence === 'sure';
    await updateWordReview(word.id, newMasteryLevel, isCorrect, nextReviewDate);

    if (isCorrect) setCorrectCount(prev => prev + 1);
    setShowAnswer(false);
    flipAnim.setValue(0);

    if (currentIndex + 1 >= words.length) {
      const duration = Math.floor((Date.now() - startTime.current) / 1000);
      await recordStudySession('learn', words.length, correctCount + (isCorrect ? 1 : 0), duration);
      setFinished(true);
    } else {
      setCurrentIndex(prev => prev + 1);
    }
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
        <Text style={styles.emptyText}>暂无新词可学习</Text>
        <Text style={styles.emptySubText}>请先导入单词资料</Text>
      </View>
    );
  }

  if (finished) {
    return (
      <View style={styles.container}>
        <View style={styles.finishCard}>
          <Text style={styles.finishTitle}>学习完成!</Text>
          <Text style={styles.finishStats}>本次学习 {words.length} 个单词</Text>
          <Text style={styles.finishStats}>答对 {correctCount} 个</Text>
          <Text style={styles.finishAccuracy}>
            正确率 {Math.round((correctCount / words.length) * 100)}%
          </Text>
        </View>
      </View>
    );
  }

  const currentWord = words[currentIndex];
  const frontInterpolate = flipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });
  const backInterpolate = flipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['180deg', '360deg'],
  });

  return (
    <View style={styles.container}>
      <Text style={styles.progress}>
        {currentIndex + 1} / {words.length}
      </Text>

      <TouchableOpacity onPress={flipCard} activeOpacity={0.9}>
        <Animated.View style={[styles.card, { transform: [{ rotateY: frontInterpolate }] }]}>
          <Text style={styles.wordText}>{currentWord.english}</Text>
          {currentWord.phonetic ? (
            <Text style={styles.phoneticText}>{currentWord.phonetic}</Text>
          ) : null}
          <Text style={styles.hintText}>点击查看释义</Text>
        </Animated.View>

        {showAnswer && (
          <Animated.View style={[styles.card, styles.cardBack, { transform: [{ rotateY: backInterpolate }] }]}>
            <Text style={styles.wordText}>{currentWord.english}</Text>
            <Text style={styles.chineseText}>{currentWord.chinese || '暂无释义'}</Text>
            {currentWord.example ? (
              <Text style={styles.exampleText}>{currentWord.example}</Text>
            ) : null}
          </Animated.View>
        )}
      </TouchableOpacity>

      {showAnswer && (
        <View style={styles.answerButtons}>
          <TouchableOpacity
            style={[styles.answerBtn, styles.forgotBtn]}
            onPress={() => handleAnswer('forgot')}
          >
            <Text style={styles.answerBtnText}>不认识</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.answerBtn, styles.fuzzyBtn]}
            onPress={() => handleAnswer('fuzzy')}
          >
            <Text style={styles.answerBtnText}>模糊</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.answerBtn, styles.sureBtn]}
            onPress={() => handleAnswer('sure')}
          >
            <Text style={styles.answerBtnText}>认识</Text>
          </TouchableOpacity>
        </View>
      )}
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
    padding: 40,
    width: 320,
    minHeight: 200,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
    backfaceVisibility: 'hidden',
  },
  cardBack: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  wordText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1E3A5F',
    marginBottom: 8,
  },
  phoneticText: {
    fontSize: 16,
    color: '#888',
    marginBottom: 12,
  },
  hintText: {
    fontSize: 14,
    color: '#bbb',
    marginTop: 20,
  },
  chineseText: {
    fontSize: 20,
    color: '#333',
    marginTop: 8,
    textAlign: 'center',
  },
  exampleText: {
    fontSize: 14,
    color: '#666',
    marginTop: 12,
    fontStyle: 'italic',
    textAlign: 'center',
  },
  answerButtons: {
    flexDirection: 'row',
    marginTop: 30,
    gap: 12,
  },
  answerBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  forgotBtn: {
    backgroundColor: '#E74C3C',
  },
  fuzzyBtn: {
    backgroundColor: '#F39C12',
  },
  sureBtn: {
    backgroundColor: '#27AE60',
  },
  answerBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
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
