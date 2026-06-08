import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import { Buffer } from 'buffer';
import { extractEnglishWords } from '../utils/textCleaner';

export async function pickAndParseFile(): Promise<string[] | null> {
  const result = await DocumentPicker.getDocumentAsync({
    type: [
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
    ],
    copyToCacheDirectory: true,
  });

  if (result.canceled || !result.assets?.[0]) return null;

  const file = result.assets[0];
  const name = file.name.toLowerCase();

  if (name.endsWith('.txt')) {
    return await parseTextFile(file.uri);
  } else if (name.endsWith('.docx')) {
    return await parseWordFile(file.uri);
  }

  return null;
}

async function parseTextFile(uri: string): Promise<string[]> {
  const text = await FileSystem.readAsStringAsync(uri);
  return extractEnglishWords(text);
}

async function parseWordFile(uri: string): Promise<string[]> {
  const mammoth = require('mammoth');
  const base64 = await FileSystem.readAsStringAsync(uri, {
    encoding: FileSystem.EncodingType.Base64,
  });
  const buffer = Buffer.from(base64, 'base64');
  const result = await mammoth.extractRawText({ buffer });
  return extractEnglishWords(result.value);
}
