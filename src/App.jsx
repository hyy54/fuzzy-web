import { useState } from 'react';
import FISEditor from './components/FISEditor';
import MembershipEditor from './components/MembershipEditor';
import RuleEditor from './components/RuleEditor';
import RuleViewer from './components/RuleViewer';
import { defaultFIS } from './utils/fuzzyLogic';

const tabs = [
  { id: 'fis', name: '系統編輯器', icon: '⚙️' },
  { id: 'mf', name: '歸屬函數', icon: '📈' },
  { id: 'rules', name: '規則編輯', icon: '📋' },
  { id: 'viewer', name: '推論計算', icon: '▶️' },
];

function App() {
  const [activeTab, setActiveTab] = useState('fis');
  const [fis, setFis] = useState(defaultFIS);

  const resetToDefault = () => {
    if (confirm('重置為預設範例？這將清除所有修改。')) {
      setFis(defaultFIS);
    }
  };

  const exportFIS = () => {
    const dataStr = JSON.stringify(fis, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fis.name || 'fuzzy'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importFIS = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target.result);
        setFis(imported);
        alert('匯入成功！');
      } catch (err) {
        alert('匯入失敗：無效的 JSON 格式');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">模糊邏輯控制器</h1>
              <p className="text-blue-100 text-sm">網頁版模糊推論系統編輯器</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={resetToDefault}
                className="px-3 py-1.5 bg-white/20 hover:bg-white/30 rounded text-sm"
              >
                重置預設
              </button>
              <button
                onClick={exportFIS}
                className="px-3 py-1.5 bg-white/20 hover:bg-white/30 rounded text-sm"
              >
                匯出
              </button>
              <label className="px-3 py-1.5 bg-white/20 hover:bg-white/30 rounded text-sm cursor-pointer">
                匯入
                <input type="file" accept=".json" onChange={importFIS} className="hidden" />
              </label>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex space-x-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <span className="mr-1">{tab.icon}</span>
                {tab.name}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {activeTab === 'fis' && <FISEditor fis={fis} setFis={setFis} />}
        {activeTab === 'mf' && <MembershipEditor fis={fis} setFis={setFis} />}
        {activeTab === 'rules' && <RuleEditor fis={fis} setFis={setFis} />}
        {activeTab === 'viewer' && <RuleViewer fis={fis} />}
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-gray-400 py-4 mt-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm">
          <p>模糊邏輯控制器 - 行動嵌入系統設計</p>
          <p className="mt-1">基於 MATLAB Fuzzy Logic Toolbox 概念</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
