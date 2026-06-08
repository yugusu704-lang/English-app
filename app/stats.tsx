import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useEffect, useState } from 'react';
import { getStreak, getRecentStreaks } from '../src/services/streakTracker';
import { getAllWords } from '../src/services/wordManager';
import type { DailyStreak, Word } from '../src/types';

export default function StatsScreen() {
  const [streak, setStreak] = useState(0);
  const [recentStreaks, setRecentStreaks] = useState<DailyStreak[]>([]);
  const [totalWords, setTotalWords] = useState(0);
  const [masteredWords, setMasteredWords] = useState(0);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const s = await getStreak();
    const streaks = await getRecentStreaks(60);
    const words = await getAllWords();
    setStreak(s);
    setRecentStreaks(streaks);
    setTotalWords(words.length);
    setMasteredWords(words.filter(w => w.mastery_level === 2).length);
  }

  const masteryRate = totalWords > 0 ? Math.round((masteredWords / totalWords) * 100) : 0;

  const today = new Date();
  const calendarDays = Array.from({ length: 35 }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() - (34 - i));
    return d.toISOString().split('T')[0];
  });

  const streakDates = new Set(recentStreaks.map(s => s.date));

  return (
    <ScrollView style={styles.container}>
      <View style={styles.overviewRow}>
        <View style={styles.overviewCard}>
          <Text style={styles.overviewNumber}>{streak}</Text>
          <Text style={styles.overviewLabel}>连续打卡</Text>
        </View>
        <View style={styles.overviewCard}>
          <Text style={styles.overviewNumber}>{totalWords}</Text>
          <Text style={styles.overviewLabel}>总单词数</Text>
        </View>
        <View style={styles.overviewCard}>
          <Text style={styles.overviewNumber}>{masteryRate}%</Text>
          <Text style={styles.overviewLabel}>掌握率</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>打卡日历</Text>
        <View style={styles.calendar}>
          {calendarDays.map((date, index) => {
            const isChecked = streakDates.has(date);
            const dayNum = new Date(date).getDate();
            return (
              <View
                key={date}
                style={[
                  styles.calendarDay,
                  isChecked && styles.calendarDayChecked,
                ]}
              >
                <Text style={[
                  styles.calendarDayText,
                  isChecked && styles.calendarDayTextChecked,
                ]}>
                  {dayNum}
                </Text>
              </View>
            );
          })}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>近期学习记录</Text>
        {recentStreaks.length === 0 ? (
          <Text style={styles.noDataText}>暂无学习记录</Text>
        ) : (
          recentStreaks.slice(0, 10).map(streak => (
            <View key={streak.date} style={styles.recordItem}>
              <Text style={styles.recordDate}>{streak.date}</Text>
              <Text style={styles.recordDetail}>
                新学 {streak.learned_count} | 复习 {streak.reviewed_count}
              </Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    padding: 16,
  },
  overviewRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 24,
  },
  overviewCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  overviewNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1E3A5F',
  },
  overviewLabel: {
    fontSize: 12,
    color: '#888',
    marginTop: 4,
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1E3A5F',
    marginBottom: 12,
  },
  calendar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  calendarDay: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  calendarDayChecked: {
    backgroundColor: '#27AE60',
  },
  calendarDayText: {
    fontSize: 12,
    color: '#999',
  },
  calendarDayTextChecked: {
    color: '#fff',
    fontWeight: '600',
  },
  noDataText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    padding: 20,
  },
  recordItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  recordDate: {
    fontSize: 14,
    color: '#333',
  },
  recordDetail: {
    fontSize: 14,
    color: '#666',
  },
});
