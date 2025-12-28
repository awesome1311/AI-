
import React from 'react';

interface AnalysisResultProps {
  markdownTable: string;
}

const AnalysisResult: React.FC<AnalysisResultProps> = ({ markdownTable }) => {
  // Simple parser for the markdown table specifically formatted as per prompt
  const parseTable = (md: string) => {
    const rows = md.trim().split('\n');
    const result: Record<string, string> = {};
    
    rows.forEach(row => {
      if (row.includes('description')) {
        const parts = row.split('|');
        result.description = parts[2]?.trim() || 'none';
      }
      if (row.includes('aitype')) {
        const parts = row.split('|');
        result.aitype = parts[2]?.trim() || '["未知"]';
      }
    });

    return result;
  };

  const data = parseTable(markdownTable);

  return (
    <div className="bg-gray-800 rounded-lg p-6 border border-gray-700 shadow-xl">
      <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-blue-400">
        <i className="fas fa-microchip"></i> 结构化分析结果
      </h3>
      
      <div className="space-y-4">
        <div>
          <label className="text-xs uppercase text-gray-500 font-bold block mb-1">场景总结 (Description)</label>
          <div className="bg-gray-900 border border-gray-700 p-4 rounded text-lg text-white">
            {data.description === 'none' ? (
              <span className="text-gray-600 italic">None (Invalid or Empty Target)</span>
            ) : (
              data.description
            )}
          </div>
        </div>

        <div>
          <label className="text-xs uppercase text-gray-500 font-bold block mb-1">识别类型 (AI Type)</label>
          <div className="flex flex-wrap gap-2">
            {data.aitype && JSON.parse(data.aitype.replace(/'/g, '"')).map((type: string, idx: number) => (
              <span 
                key={idx}
                className={`px-3 py-1 rounded-full text-sm font-medium border ${
                  type === '未知' ? 'bg-gray-700 border-gray-600 text-gray-400' : 
                  type === '火焰' ? 'bg-red-900/50 border-red-700 text-red-300' :
                  type === '人' ? 'bg-blue-900/50 border-blue-700 text-blue-300' :
                  'bg-green-900/50 border-green-700 text-green-300'
                }`}
              >
                {type}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-gray-700">
        <details className="cursor-pointer">
          <summary className="text-xs text-gray-500 hover:text-gray-300">查看原始输出 (Raw Data)</summary>
          <pre className="mt-2 p-2 bg-black/50 rounded text-[10px] overflow-x-auto text-gray-400">
            {markdownTable}
          </pre>
        </details>
      </div>
    </div>
  );
};

export default AnalysisResult;
