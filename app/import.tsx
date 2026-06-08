import { View, Text, StyleSheet, TouchableOpacity, TextInput, FlatList, Alert } from 'react-native';
import { useState } from 'react';
import { pickAndParseFile } from '../src/services/fileParser';
import { createBook, addWordsToBook } from '../src/services/wordManager';

export default function ImportScreen() {
  const [parsedWords, setParsedWords] = useState<string[]>([]);
  const [bookName, setBookName] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [step, setStep] = useState<'choose' | 'preview' | 'done'>('choose');

  async function handleFileImport() {
    setIsProcessing(true);
    try {
      const words = await pickAndParseFile();
      if (words && words.length > 0) {
        setParsedWords(words);
        setStep('preview');
      } else {
        Alert.alert('提示', '未从文件中识别到单词');
      }
    } catch (e) {
      Alert.alert('错误', '文件解析失败');
    }
    setIsProcessing(false);
  }

  async function handleConfirmImport() {
    if (!bookName.trim()) {
      Alert.alert('提示', '请输入词书名称');
      return;
    }
    setIsProcessing(true);
    try {
      const bookId = await createBook(bookName.trim());
      const wordObjects = parsedWords.map(w => ({ english: w, chinese: '' }));
      await addWordsToBook(bookId, wordObjects);
      Alert.alert('成功', `已导入 ${parsedWords.length} 个单词到「${bookName}」`);
      setParsedWords([]);
      setBookName('');
      setStep('done');
    } catch (e) {
      Alert.alert('错误', '导入失败');
    }
    setIsProcessing(false);
  }

  function removeWord(index: number) {
    setParsedWords(prev => prev.filter((_, i) => i !== index));
  }

  if (step === 'preview') {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>识别到 {parsedWords.length} 个单词</Text>

        <TextInput
          style={styles.input}
          placeholder="输入词书名称（如：四级词汇）"
          value={bookName}
          onChangeText={setBookName}
        />

        <FlatList
          data={parsedWords}
          keyExtractor={(item, index) => `${item}-${index}`}
          style={styles.wordList}
          renderItem={({ item, index }) => (
            <View style={styles.wordItem}>
              <Text style={styles.wordText}>{item}</Text>
              <TouchableOpacity onPress={() => removeWord(index)}>
                <Text style={styles.removeBtn}>删除</Text>
              </TouchableOpacity>
            </View>
          )}
        />

        <View style={styles.previewButtons}>
          <TouchableOpacity
            style={[styles.button, styles.cancelBtn]}
            onPress={() => { setStep('choose'); setParsedWords([]); }}
          >
            <Text style={styles.cancelBtnText}>取消</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, styles.confirmBtn]}
            onPress={handleConfirmImport}
            disabled={isProcessing}
          >
            <Text style={styles.confirmBtnText}>
              {isProcessing ? '导入中...' : '确认导入'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (step === 'done') {
    return (
      <View style={styles.container}>
        <Text style={styles.doneText}>导入成功!</Text>
        <TouchableOpacity
          style={[styles.button, styles.confirmBtn]}
          onPress={() => setStep('choose')}
        >
          <Text style={styles.confirmBtnText}>继续导入</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>导入单词资料</Text>
      <Text style={styles.subtitle}>支持 Word(.docx) 和 TXT 文件</Text>

      <View style={styles.importOptions}>
        <TouchableOpacity
          style={styles.importCard}
          onPress={handleFileImport}
          disabled={isProcessing}
        >
          <Text style={styles.importIcon}>📄</Text>
          <Text style={styles.importLabel}>选择文件</Text>
          <Text style={styles.importDesc}>Word / TXT</Text>
        </TouchableOpacity>
      </View>

      {isProcessing && (
        <Text style={styles.processingText}>正在处理中，请稍候...</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E3A5F',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#888',
    marginBottom: 30,
  },
  importOptions: {
    gap: 16,
  },
  importCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  importIcon: {
    fontSize: 36,
    marginRight: 16,
  },
  importLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  importDesc: {
    fontSize: 12,
    color: '#999',
    marginLeft: 'auto',
  },
  processingText: {
    textAlign: 'center',
    color: '#FF8C42',
    fontSize: 16,
    marginTop: 30,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  wordList: {
    flex: 1,
    marginBottom: 16,
  },
  wordItem: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  wordText: {
    fontSize: 16,
    color: '#333',
  },
  removeBtn: {
    color: '#E74C3C',
    fontSize: 14,
  },
  previewButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },
  cancelBtn: {
    backgroundColor: '#eee',
  },
  cancelBtnText: {
    color: '#666',
    fontSize: 16,
  },
  confirmBtn: {
    backgroundColor: '#1E3A5F',
  },
  confirmBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  doneText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#27AE60',
    textAlign: 'center',
    marginTop: 40,
    marginBottom: 30,
  },
});
