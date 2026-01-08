import { useState } from 'react';
import MFChart from './MFChart';

export default function MembershipEditor({ fis, setFis }) {
  const [selectedVarIndex, setSelectedVarIndex] = useState(0);

  const selectedVar = fis.variables[selectedVarIndex];

  const addMF = () => {
    if (!selectedVar) return;
    const count = selectedVar.mfs.length;
    const [min, max] = selectedVar.range;
    const mid = (min + max) / 2;
    const newMF = {
      name: `mf${count + 1}`,
      type: 'trimf',
      params: [min, mid, max],
    };
    const newVars = [...fis.variables];
    newVars[selectedVarIndex] = {
      ...selectedVar,
      mfs: [...selectedVar.mfs, newMF],
    };
    setFis({ ...fis, variables: newVars });
  };

  const removeMF = (mfIndex) => {
    const newVars = [...fis.variables];
    newVars[selectedVarIndex] = {
      ...selectedVar,
      mfs: selectedVar.mfs.filter((_, i) => i !== mfIndex),
    };
    setFis({ ...fis, variables: newVars });
  };

  const updateMF = (mfIndex, field, value) => {
    const newVars = [...fis.variables];
    const newMFs = [...selectedVar.mfs];
    newMFs[mfIndex] = { ...newMFs[mfIndex], [field]: value };
    newVars[selectedVarIndex] = { ...selectedVar, mfs: newMFs };
    setFis({ ...fis, variables: newVars });
  };

  const updateMFParams = (mfIndex, paramsStr) => {
    const params = paramsStr.split(',').map((s) => parseFloat(s.trim()));
    if (params.every((p) => !isNaN(p))) {
      updateMF(mfIndex, 'params', params);
    }
  };

  const getDefaultParams = (type, range) => {
    const [min, max] = range;
    const mid = (min + max) / 2;
    const q1 = min + (max - min) * 0.25;
    const q3 = min + (max - min) * 0.75;

    switch (type) {
      case 'trimf':
        return [min, mid, max];
      case 'trapmf':
        return [min, q1, q3, max];
      case 'gaussmf':
        return [(max - min) / 6, mid];
      default:
        return [min, mid, max];
    }
  };

  const handleTypeChange = (mfIndex, newType) => {
    const newParams = getDefaultParams(newType, selectedVar.range);
    const newVars = [...fis.variables];
    const newMFs = [...selectedVar.mfs];
    newMFs[mfIndex] = { ...newMFs[mfIndex], type: newType, params: newParams };
    newVars[selectedVarIndex] = { ...selectedVar, mfs: newMFs };
    setFis({ ...fis, variables: newVars });
  };

  const typeLabels = {
    input: '輸入',
    output: '輸出',
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-gray-800">歸屬函數編輯器</h2>

      {/* Variable Selection */}
      <div className="bg-white p-4 rounded-lg shadow">
        <h3 className="font-semibold mb-3">選擇變數</h3>
        <div className="flex flex-wrap gap-2">
          {fis.variables.map((v, i) => (
            <button
              key={i}
              onClick={() => setSelectedVarIndex(i)}
              className={`px-4 py-2 rounded ${
                i === selectedVarIndex
                  ? v.type === 'input'
                    ? 'bg-blue-500 text-white'
                    : 'bg-green-500 text-white'
                  : v.type === 'input'
                  ? 'bg-blue-100 hover:bg-blue-200'
                  : 'bg-green-100 hover:bg-green-200'
              }`}
            >
              {v.name} ({typeLabels[v.type]})
            </button>
          ))}
        </div>
      </div>

      {selectedVar && (
        <>
          {/* Chart */}
          <div className="bg-white p-4 rounded-lg shadow">
            <MFChart variable={selectedVar} />
          </div>

          {/* MF List */}
          <div className="bg-white p-4 rounded-lg shadow">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-semibold">
                「{selectedVar.name}」的歸屬函數
              </h3>
              <button
                onClick={addMF}
                className="px-3 py-1 bg-purple-500 text-white rounded hover:bg-purple-600 text-sm"
              >
                + 新增歸屬函數
              </button>
            </div>

            <div className="space-y-3">
              {selectedVar.mfs.map((mf, i) => (
                <div key={i} className="p-3 bg-gray-50 rounded-lg border">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-center">
                    <div>
                      <label className="block text-xs text-gray-500">名稱</label>
                      <input
                        type="text"
                        value={mf.name}
                        onChange={(e) => updateMF(i, 'name', e.target.value)}
                        className="w-full px-2 py-1 border rounded text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500">類型</label>
                      <select
                        value={mf.type}
                        onChange={(e) => handleTypeChange(i, e.target.value)}
                        className="w-full px-2 py-1 border rounded text-sm"
                      >
                        <option value="trimf">trimf (三角形)</option>
                        <option value="trapmf">trapmf (梯形)</option>
                        <option value="gaussmf">gaussmf (高斯)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-gray-500">
                        參數 {mf.type === 'trimf' ? '[a,b,c]' : mf.type === 'trapmf' ? '[a,b,c,d]' : '[σ,c]'}
                      </label>
                      <input
                        type="text"
                        value={mf.params.join(', ')}
                        onChange={(e) => updateMFParams(i, e.target.value)}
                        className="w-full px-2 py-1 border rounded text-sm"
                      />
                    </div>
                    <div className="flex justify-end">
                      <button
                        onClick={() => removeMF(i)}
                        className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 text-sm"
                      >
                        刪除
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {selectedVar.mfs.length === 0 && (
                <p className="text-gray-500 text-center py-4">
                  尚無歸屬函數。點擊「+ 新增歸屬函數」來建立。
                </p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
