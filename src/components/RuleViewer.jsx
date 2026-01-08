import { useState, useEffect } from 'react';
import { fuzzyInference } from '../utils/fuzzyLogic';
import MFChart from './MFChart';

const defuzzLabels = {
  centroid: '重心法',
  mom: '最大均值法',
  lom: '最大值左端',
  som: '最大值右端',
};

export default function RuleViewer({ fis }) {
  const inputVars = fis.variables.filter((v) => v.type === 'input');
  const outputVars = fis.variables.filter((v) => v.type === 'output');

  const [inputs, setInputs] = useState(inputVars.map((v) => (v.range[0] + v.range[1]) / 2));
  const [result, setResult] = useState(null);

  useEffect(() => {
    // 重新計算推論
    if (fis.rules.length > 0 && inputVars.length > 0 && outputVars.length > 0) {
      try {
        const inferenceResult = fuzzyInference(fis, inputs);
        setResult(inferenceResult);
      } catch (e) {
        console.error('Inference error:', e);
        setResult(null);
      }
    }
  }, [fis, inputs]);

  const updateInput = (index, value) => {
    const newInputs = [...inputs];
    newInputs[index] = parseFloat(value) || 0;
    setInputs(newInputs);
  };

  const formatRule = (rule) => {
    const antecedentParts = rule.antecedents
      .filter((a) => a.mfName !== 'none')
      .map((a) => {
        const notStr = a.not ? '非 ' : '';
        return `${a.varName} 是 ${notStr}${a.mfName}`;
      });

    const consequentParts = rule.consequents
      .filter((c) => c.mfName !== 'none')
      .map((c) => `${c.varName} 是 ${c.mfName}`);

    const connector = rule.connection === 'and' ? ' 且 ' : ' 或 ';
    return `若 ${antecedentParts.join(connector)} 則 ${consequentParts.join(', ')}`;
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-gray-800">推論計算</h2>

      {/* Input Controls */}
      <div className="bg-white p-4 rounded-lg shadow">
        <h3 className="font-semibold mb-3">輸入數值</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {inputVars.map((v, i) => (
            <div key={i}>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {v.name} [{v.range[0]}, {v.range[1]}]
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min={v.range[0]}
                  max={v.range[1]}
                  step={(v.range[1] - v.range[0]) / 100}
                  value={inputs[i]}
                  onChange={(e) => updateInput(i, e.target.value)}
                  className="flex-1"
                />
                <input
                  type="number"
                  value={inputs[i]}
                  onChange={(e) => updateInput(i, e.target.value)}
                  className="w-20 px-2 py-1 border rounded text-sm"
                  step="0.1"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Input MF Visualization */}
      <div className="bg-white p-4 rounded-lg shadow">
        <h3 className="font-semibold mb-3">輸入模糊化</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {inputVars.map((v, i) => (
            <div key={i}>
              <MFChart variable={v} inputValue={inputs[i]} />
              {result && result.fuzzifiedInputs[v.name] && (
                <div className="mt-2 text-sm">
                  <span className="font-medium">隸屬度: </span>
                  {Object.entries(result.fuzzifiedInputs[v.name]).map(([name, value]) => (
                    <span key={name} className="mr-3">
                      {name}: <span className="font-mono">{value.toFixed(3)}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Rule Firing Strength */}
      {result && (
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="font-semibold mb-3">規則評估</h3>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {result.ruleResults.map((r, i) => (
              <div
                key={i}
                className={`p-2 rounded border ${
                  r.firingStrength > 0 ? 'bg-green-50 border-green-200' : 'bg-gray-50'
                }`}
              >
                <div className="flex justify-between items-center">
                  <span className="text-sm">
                    <span className="font-medium">{i + 1}.</span> {formatRule(r.rule)}
                  </span>
                  <span
                    className={`font-mono text-sm ${
                      r.firingStrength > 0 ? 'text-green-600 font-bold' : 'text-gray-400'
                    }`}
                  >
                    {r.firingStrength.toFixed(3)}
                  </span>
                </div>
                {r.firingStrength > 0 && (
                  <div className="mt-1 h-2 bg-gray-200 rounded">
                    <div
                      className="h-full bg-green-500 rounded"
                      style={{ width: `${r.firingStrength * 100}%` }}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Output */}
      {result && (
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="font-semibold mb-3">
            輸出結果（解模糊化方法: {defuzzLabels[fis.settings.defuzzification] || fis.settings.defuzzification}）
          </h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {outputVars.map((v) => {
              const output = result.outputs[v.name];
              if (!output) return null;
              return (
                <div key={v.name}>
                  <MFChart
                    variable={v}
                    inputValue={output.value}
                    aggregatedOutput={output.aggregatedOutput}
                  />
                  <div className="mt-2 text-center">
                    <span className="text-lg font-bold text-blue-600">
                      {v.name} = {output.value.toFixed(4)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {fis.rules.length === 0 && (
        <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
          <p className="text-yellow-700">
            尚未定義規則。請先在「規則編輯」頁面新增規則。
          </p>
        </div>
      )}
    </div>
  );
}
