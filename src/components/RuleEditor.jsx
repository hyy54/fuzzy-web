import { useState } from 'react';

export default function RuleEditor({ fis, setFis }) {
  const inputVars = fis.variables.filter((v) => v.type === 'input');
  const outputVars = fis.variables.filter((v) => v.type === 'output');

  const [newRule, setNewRule] = useState({
    antecedents: inputVars.map((v) => ({ varName: v.name, mfName: 'none', not: false })),
    consequents: outputVars.map((v) => ({ varName: v.name, mfName: 'none' })),
    connection: 'and',
    weight: 1,
  });

  // 當變數改變時更新新規則結構
  const updateNewRuleStructure = () => {
    setNewRule({
      antecedents: inputVars.map((v) => ({ varName: v.name, mfName: 'none', not: false })),
      consequents: outputVars.map((v) => ({ varName: v.name, mfName: 'none' })),
      connection: 'and',
      weight: 1,
    });
  };

  const addRule = () => {
    // 驗證至少有一個前件和後件
    const hasAntecedent = newRule.antecedents.some((a) => a.mfName !== 'none');
    const hasConsequent = newRule.consequents.some((c) => c.mfName !== 'none');

    if (!hasAntecedent || !hasConsequent) {
      alert('請至少選擇一個前件（IF）和一個後件（THEN）。');
      return;
    }

    setFis({ ...fis, rules: [...fis.rules, { ...newRule }] });
    updateNewRuleStructure();
  };

  const deleteRule = (index) => {
    setFis({ ...fis, rules: fis.rules.filter((_, i) => i !== index) });
  };

  const updateNewRuleAntecedent = (varIndex, field, value) => {
    const newAntecedents = [...newRule.antecedents];
    newAntecedents[varIndex] = { ...newAntecedents[varIndex], [field]: value };
    setNewRule({ ...newRule, antecedents: newAntecedents });
  };

  const updateNewRuleConsequent = (varIndex, field, value) => {
    const newConsequents = [...newRule.consequents];
    newConsequents[varIndex] = { ...newConsequents[varIndex], [field]: value };
    setNewRule({ ...newRule, consequents: newConsequents });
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
    return `若 ${antecedentParts.join(connector)} 則 ${consequentParts.join(', ')} (權重=${rule.weight})`;
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-gray-800">規則編輯器</h2>

      {/* Add New Rule */}
      <div className="bg-white p-4 rounded-lg shadow">
        <h3 className="font-semibold mb-3">新增規則</h3>

        {/* Antecedents (IF part) */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            若（前件）
          </label>
          <div className="space-y-2">
            {inputVars.map((v, i) => (
              <div key={i} className="flex items-center gap-2 flex-wrap">
                <span className="w-20 text-sm font-medium">{v.name} 是</span>
                <label className="flex items-center gap-1">
                  <input
                    type="checkbox"
                    checked={newRule.antecedents[i]?.not || false}
                    onChange={(e) => updateNewRuleAntecedent(i, 'not', e.target.checked)}
                    className="rounded"
                  />
                  <span className="text-sm">非</span>
                </label>
                <select
                  value={newRule.antecedents[i]?.mfName || 'none'}
                  onChange={(e) => updateNewRuleAntecedent(i, 'mfName', e.target.value)}
                  className="px-2 py-1 border rounded text-sm"
                >
                  <option value="none">-- 無 --</option>
                  {v.mfs.map((mf, j) => (
                    <option key={j} value={mf.name}>
                      {mf.name}
                    </option>
                  ))}
                </select>
                {i < inputVars.length - 1 && (
                  <select
                    value={newRule.connection}
                    onChange={(e) => setNewRule({ ...newRule, connection: e.target.value })}
                    className="px-2 py-1 border rounded text-sm bg-yellow-100"
                  >
                    <option value="and">且 (AND)</option>
                    <option value="or">或 (OR)</option>
                  </select>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Consequents (THEN part) */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            則（後件）
          </label>
          <div className="space-y-2">
            {outputVars.map((v, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="w-20 text-sm font-medium">{v.name} 是</span>
                <select
                  value={newRule.consequents[i]?.mfName || 'none'}
                  onChange={(e) => updateNewRuleConsequent(i, 'mfName', e.target.value)}
                  className="px-2 py-1 border rounded text-sm"
                >
                  <option value="none">-- 無 --</option>
                  {v.mfs.map((mf, j) => (
                    <option key={j} value={mf.name}>
                      {mf.name}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </div>

        {/* Weight */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            權重 (0-1)
          </label>
          <input
            type="number"
            min="0"
            max="1"
            step="0.1"
            value={newRule.weight}
            onChange={(e) => setNewRule({ ...newRule, weight: parseFloat(e.target.value) || 1 })}
            className="w-24 px-2 py-1 border rounded text-sm"
          />
        </div>

        <button
          onClick={addRule}
          className="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600"
        >
          + 新增規則
        </button>
      </div>

      {/* Rules List */}
      <div className="bg-white p-4 rounded-lg shadow">
        <h3 className="font-semibold mb-3">規則庫 ({fis.rules.length} 條)</h3>
        <div className="space-y-2">
          {fis.rules.map((rule, i) => (
            <div
              key={i}
              className="flex items-center justify-between p-3 bg-gray-50 rounded border"
            >
              <span className="text-sm">
                <span className="font-medium text-gray-500 mr-2">{i + 1}.</span>
                {formatRule(rule)}
              </span>
              <button
                onClick={() => deleteRule(i)}
                className="px-2 py-1 bg-red-500 text-white rounded hover:bg-red-600 text-sm"
              >
                刪除
              </button>
            </div>
          ))}
          {fis.rules.length === 0 && (
            <p className="text-gray-500 text-center py-4">
              尚無規則。請在上方新增規則。
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
