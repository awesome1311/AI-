
import React, { useState, useCallback, useRef } from 'react';
import { analyzeSurveillanceImage } from './services/gemini';
import AnalysisResult from './components/AnalysisResult';
import { AnalysisRecord } from './types';

const App: React.FC = () => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [history, setHistory] = useState<AnalysisRecord[]>([]);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setSelectedImage(event.target?.result as string);
        setResult(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleStartAnalysis = async () => {
    if (!selectedImage) return;

    try {
      setAnalyzing(true);
      setError(null);
      const output = await analyzeSurveillanceImage(selectedImage);
      setResult(output);
      
      const newRecord: AnalysisRecord = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        imageUrl: selectedImage,
        result: output,
      };
      setHistory(prev => [newRecord, ...prev].slice(0, 10));
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Analysis failed. Please check your network or API key.');
    } finally {
      setAnalyzing(false);
    }
  };

  const clearSession = () => {
    setSelectedImage(null);
    setResult(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 border-b border-gray-800 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
            <span className="bg-blue-600 p-2 rounded-lg"><i className="fas fa-shield-alt"></i></span>
            监控结构化分析平台
          </h1>
          <p className="text-gray-400 mt-1">Surveillance Structured AI Analyzer (v3.0)</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-xs text-gray-500 uppercase font-mono">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            System Online
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Image Area */}
        <div className="lg:col-span-7 space-y-6">
          <div className="relative group bg-black rounded-xl border-2 border-dashed border-gray-700 overflow-hidden flex flex-col items-center justify-center min-h-[400px] transition-all hover:border-blue-500">
            {selectedImage ? (
              <>
                <img src={selectedImage} alt="Preview" className="w-full h-full object-contain" />
                <div className="absolute top-4 right-4 flex gap-2">
                  <button 
                    onClick={clearSession}
                    className="bg-black/60 hover:bg-red-600 text-white p-2 rounded-full transition-colors backdrop-blur-md"
                    title="Remove Image"
                  >
                    <i className="fas fa-times"></i>
                  </button>
                </div>
              </>
            ) : (
              <div className="text-center p-8">
                <i className="fas fa-cloud-upload-alt text-6xl text-gray-600 mb-4"></i>
                <p className="text-xl font-semibold text-gray-400">点击或拖拽监控画面上传</p>
                <p className="text-sm text-gray-500 mt-2">支持 JPG, PNG, WEBP (Max 5MB)</p>
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-6 px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-full font-bold transition-all transform hover:scale-105"
                >
                  选择文件
                </button>
              </div>
            )}
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              className="hidden" 
              accept="image/*"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              onClick={handleStartAnalysis}
              disabled={!selectedImage || analyzing}
              className={`flex-1 py-4 px-8 rounded-xl font-bold text-lg flex items-center justify-center gap-3 transition-all ${
                !selectedImage || analyzing 
                ? 'bg-gray-800 text-gray-500 cursor-not-allowed border border-gray-700' 
                : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/20 transform hover:-translate-y-1'
              }`}
            >
              {analyzing ? (
                <>
                  <i className="fas fa-spinner animate-spin"></i>
                  正在分析中...
                </>
              ) : (
                <>
                  <i className="fas fa-bolt"></i>
                  立即执行AI分析
                </>
              )}
            </button>
          </div>

          {error && (
            <div className="bg-red-900/30 border border-red-800 p-4 rounded-lg text-red-200 flex items-start gap-3">
              <i className="fas fa-exclamation-circle mt-1"></i>
              <div>
                <p className="font-bold">发生错误</p>
                <p className="text-sm opacity-80">{error}</p>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Result Area */}
        <div className="lg:col-span-5 space-y-6">
          {result ? (
            <AnalysisResult markdownTable={result} />
          ) : (
            <div className="bg-gray-800/50 rounded-xl p-8 border border-gray-700 border-dashed text-center">
              <div className="w-16 h-16 bg-gray-700/50 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-terminal text-2xl text-gray-500"></i>
              </div>
              <h3 className="text-gray-400 font-bold mb-2">等待数据输入</h3>
              <p className="text-sm text-gray-600">
                请先上传一张实时监控截图，系统将自动根据预置指令进行结构化解析。
              </p>
            </div>
          )}

          {/* History / Features List */}
          <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
            <h4 className="text-sm font-bold text-gray-500 uppercase mb-4 flex items-center gap-2">
              <i className="fas fa-info-circle"></i> 系统约束说明
            </h4>
            <ul className="space-y-3 text-xs text-gray-400">
              <li className="flex items-start gap-2">
                <span className="text-blue-500 mt-0.5">•</span>
                <span><b>核心关注：</b>人、宠物、车辆、火焰、包裹、未知。</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 mt-0.5">•</span>
                <span><b>细节要求：</b>人员需包含数量、性别及上衣颜色。</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 mt-0.5">•</span>
                <span><b>车辆识别：</b>仅在清晰可辨时包含车牌信息。</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-500 mt-0.5">•</span>
                <span><b>自动过滤：</b>排除广告牌、镜子反射及模糊不清的干扰目标。</span>
              </li>
            </ul>
          </div>

          {history.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-sm font-bold text-gray-500 uppercase flex items-center gap-2">
                <i className="fas fa-history"></i> 最近记录
              </h4>
              <div className="space-y-2">
                {history.map(record => (
                  <button 
                    key={record.id}
                    onClick={() => {
                      setSelectedImage(record.imageUrl);
                      setResult(record.result);
                    }}
                    className="w-full flex items-center gap-3 p-2 bg-gray-800/40 hover:bg-gray-700/50 rounded-lg transition-colors text-left group"
                  >
                    <img src={record.imageUrl} className="w-12 h-12 object-cover rounded border border-gray-700" alt="History" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-gray-400 truncate">
                        {record.result.split('|')[5]?.trim() || "无描述"}
                      </p>
                      <p className="text-[10px] text-gray-600">{new Date(record.timestamp).toLocaleTimeString()}</p>
                    </div>
                    <i className="fas fa-chevron-right text-[10px] text-gray-700 group-hover:text-blue-500 transition-colors pr-2"></i>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <footer className="mt-12 pt-8 border-t border-gray-800 text-center text-gray-600 text-sm">
        <p>&copy; 2024 AI Surveillance Analysis System. Powered by Gemini-3 Vision.</p>
      </footer>
    </div>
  );
};

export default App;
