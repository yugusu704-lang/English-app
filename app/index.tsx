import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { getStreak, getTodayStats } from '../src/services/streakTracker';
import { getTodayReviewWords } from '../src/services/wordManager';

export default function HomeScreen() {
  const [streak, setStreak] = useState(0);
  const [todayStats, setTodayStats] = useState({ learned: 0, reviewed: 0 });
  const [reviewCount, setReviewCount] = useState(0);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const s = await getStreak();
    const stats = await getTodayStats();
    const reviewWords = await getTodayReviewWords();
    setStreak(s);
    setTodayStats(stats);
    setReviewCount(reviewWords.length);
  }

  return (
    <View style={styles.container}>
      <View style={styles.streakCard}>
        <Text style={styles.streakNumber}>{streak}</Text>
        <Text style={styles.streakLabel}>连续打卡天数</Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{todayStats.learned}</Text>
          <Text style={styles.statLabel}>今日新学</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{todayStats.reviewed}</Text>
          <Text style={styles.statLabel}>今日复习</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statNumber}>{reviewCount}</Text>
          <Text style={styles.statLabel}>待复习</Text>
        </View>
      </View>

      <View style={styles.buttonGroup}>
        <TouchableOpacity
          style={[styles.button, styles.primaryButton]}
          onPress={() => router.push('/study')}
        >
          <Text style={styles.buttonText}>开始学习</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.secondaryButton]}
          onPress={() => router.push('/review')}
        >
          <Text style={[styles.buttonText, styles.secondaryButtonText]}>开始复习</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.outlineButton]}
          onPress={() => router.push('/import')}
        >
          <Text style={[styles.buttonText, styles.outlineButtonText]}>导入单词</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    padding: 20,
  },
  streakCard: {
    backgroundColor: '#1E3A5F',
    borderRadius: 16,
    padding: 30,
    alignItems: 'center',
    marginBottom: 20,
  },
  streakNumber: {
    fontSize: 56,
    fontWeight: 'bold',
    color: '#FF8C42',
  },
  streakLabel: {
    fontSize: 16,
    color: '#fff',
    marginTop: 4,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1E3A5F',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  buttonGroup: {
    gap: 12,
  },
  button: {
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: '#1E3A5F',
  },
  secondaryButton: {
    backgroundColor: '#FF8C42',
  },
  outlineButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#1E3A5F',
  },
  buttonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  secondaryButtonText: {
    color: '#fff',
  },
  outlineButtonText: {
    color: '#1E3A5F',
  },
});
