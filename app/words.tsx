import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, Alert } from 'react-native';
import { useEffect, useState } from 'react';
import { getAllWords, getBooks, searchWords, deleteWord } from '../src/services/wordManager';
import type { Word, WordBook } from '../src/types';

const MASTERY_LABELS = ['新词', '学习中', '已掌握'];
const MASTERY_COLORS = ['#E74C3C', '#F39C12', '#27AE60'];

export default function WordsScreen() {
  const [words, setWords] = useState<Word[]>([]);
  const [searchText, setSearchText] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadWords();
  }, []);

  async function loadWords() {
    const allWords = searchText
      ? await searchWords(searchText)
      : await getAllWords();
    setWords(allWords);
    setIsLoading(false);
  }

  async function handleSearch(text: string) {
    setSearchText(text);
    if (text.trim()) {
      const results = await searchWords(text.trim());
      setWords(results);
    } else {
      const allWords = await getAllWords();
      setWords(allWords);
    }
  }

  function handleDelete(word: Word) {
    Alert.alert('确认删除', `确定要删除单词「${word.english}」吗？`, [
      { text: '取消', style: 'cancel' },
      {
        text: '删除',
        style: 'destructive',
        onPress: async () => {
          await deleteWord(word.id);
          loadWords();
        },
      },
    ]);
  }

  const renderItem = ({ item }: { item: Word }) => (
    <View style={styles.wordItem}>
      <View style={styles.wordInfo}>
        <Text style={styles.wordEnglish}>{item.english}</Text>
        <Text style={styles.wordChinese}>{item.chinese || '暂无释义'}</Text>
      </View>
      <View style={styles.wordMeta}>
        <View style={[styles.masteryBadge, { backgroundColor: MASTERY_COLORS[item.mastery_level] }]}>
          <Text style={styles.masteryText}>{MASTERY_LABELS[item.mastery_level]}</Text>
        </View>
        <TouchableOpacity onPress={() => handleDelete(item)}>
          <Text style={styles.deleteText}>删除</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.searchInput}
        placeholder="搜索单词..."
        value={searchText}
        onChangeText={handleSearch}
        clearButtonMode="while-editing"
      />

      <Text style={styles.countText}>共 {words.length} 个单词</Text>

      {words.length === 0 && !isLoading ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>暂无单词</Text>
          <Text style={styles.emptySubText}>点击「导入」添加单词资料</Text>
        </View>
      ) : (
        <FlatList
          data={words}
          keyExtractor={item => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    padding: 16,
  },
  searchInput: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#eee',
  },
  countText: {
    fontSize: 14,
    color: '#888',
    marginBottom: 12,
  },
  listContent: {
    paddingBottom: 20,
  },
  wordItem: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  wordInfo: {
    flex: 1,
  },
  wordEnglish: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1E3A5F',
  },
  wordChinese: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  wordMeta: {
    alignItems: 'flex-end',
    gap: 8,
  },
  masteryBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  masteryText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  deleteText: {
    color: '#E74C3C',
    fontSize: 13,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  emptySubText: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
  },
});
