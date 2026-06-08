// OCR 依赖（tesseract.js）因 React Native 兼容性问题暂未集成
// 后续可通过原生模块桥接方式实现

export async function pickAndRecognizeText(): Promise<string[] | null> {
  throw new Error('OCR 功能暂未实现，请使用 Word 或 TXT 文件导入');
}

export async function takePhotoAndRecognize(): Promise<string[] | null> {
  throw new Error('OCR 功能暂未实现，请使用 Word 或 TXT 文件导入');
}
