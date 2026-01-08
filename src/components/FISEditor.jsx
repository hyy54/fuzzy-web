export default function FISEditor({ fis, setFis }) {
  const updateSettings = (key, value) => {
    setFis({
      ...fis,
      settings: { ...fis.settings, [key]: value },
    });
  };

  const addVariable = (type) => {
    const count = fis.variables.filter((v) => v.type === type).length;
    const newVar = {
      name: `${type}${count + 1}`,
      type,
      range: [-1, 1],
      mfs: [],
    };
    setFis({ ...fis, variables: [...fis.variables, newVar] });
  };

  const removeVariable = (index) => {
    const newVars = fis.variables.filter((_, i) => i !== index);
    setFis({ ...fis, variables: newVars });
  };

  const updateVariableName = (index, name) => {
    const newVars = [...fis.variables];
    newVars[index] = { ...newVars[index], name };
    setFis({ ...fis, variables: newVars });
  };

  const updateVariableRange = (index, rangeStr) => {
    const parts = rangeStr.split(',').map((s) => parseFloat(s.trim()));
    if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
      const newVars = [...fis.variables];
      newVars[index] = { ...newVars[index], range: parts };
      setFis({ ...fis, variables: newVars });
    }
  };

  const inputVars = fis.variables.filter((v) => v.type === 'input');
  const outputVars = fis.variables.filter((v) => v.type === 'output');

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold text-gray-800">模糊推論系統編輯器</h2>

      {/* FIS Settings */}
      <div className="bg-white p-4 rounded-lg shadow">
        <h3 className="font-semibold mb-3">系統設定</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">And 運算方法</label>
            <select
              value={fis.settings.andMethod}
              onChange={(e) => updateSettings('andMethod', e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm"
            >
              <option value="min">min (最小值)</option>
              <option value="prod">prod (乘積)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Or 運算方法</label>
            <select
              value={fis.settings.orMethod}
              onChange={(e) => updateSettings('orMethod', e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm"
            >
              <option value="max">max (最大值)</option>
              <option value="probor">probor (機率或)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">蘊涵方法</label>
            <select
              value={fis.settings.implication}
              onChange={(e) => updateSettings('implication', e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm"
            >
              <option value="min">min (最小值)</option>
              <option value="prod">prod (乘積)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">聚合方法</label>
            <select
              value={fis.settings.aggregation}
              onChange={(e) => updateSettings('aggregation', e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm"
            >
              <option value="max">max (最大值)</option>
              <option value="sum">sum (總和)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">解模糊化方法</label>
            <select
              value={fis.settings.defuzzification}
              onChange={(e) => updateSettings('defuzzification', e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm"
            >
              <option value="centroid">centroid (重心法)</option>
              <option value="mom">mom (最大均值法)</option>
              <option value="lom">lom (最大值左端)</option>
              <option value="som">som (最大值右端)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Input Variables */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-semibold">輸入變數 ({inputVars.length})</h3>
          <button
            onClick={() => addVariable('input')}
            className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm"
          >
            + 新增輸入
          </button>
        </div>
        <div className="space-y-2">
          {fis.variables.map((v, i) =>
            v.type === 'input' ? (
              <div key={i} className="flex items-center gap-2 p-2 bg-blue-50 rounded">
                <input
                  type="text"
                  value={v.name}
                  onChange={(e) => updateVariableName(i, e.target.value)}
                  className="flex-1 px-2 py-1 border rounded text-sm"
                />
                <span className="text-sm text-gray-500">範圍:</span>
                <input
                  type="text"
                  value={v.range.join(', ')}
                  onChange={(e) => updateVariableRange(i, e.target.value)}
                  className="w-24 px-2 py-1 border rounded text-sm"
                />
                <span className="text-sm text-gray-500">歸屬函數: {v.mfs.length}</span>
                <button
                  onClick={() => removeVariable(i)}
                  className="px-2 py-1 bg-red-500 text-white rounded hover:bg-red-600 text-sm"
                >
                  刪除
                </button>
              </div>
            ) : null
          )}
        </div>
      </div>

      {/* Output Variables */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-semibold">輸出變數 ({outputVars.length})</h3>
          <button
            onClick={() => addVariable('output')}
            className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 text-sm"
          >
            + 新增輸出
          </button>
        </div>
        <div className="space-y-2">
          {fis.variables.map((v, i) =>
            v.type === 'output' ? (
              <div key={i} className="flex items-center gap-2 p-2 bg-green-50 rounded">
                <input
                  type="text"
                  value={v.name}
                  onChange={(e) => updateVariableName(i, e.target.value)}
                  className="flex-1 px-2 py-1 border rounded text-sm"
                />
                <span className="text-sm text-gray-500">範圍:</span>
                <input
                  type="text"
                  value={v.range.join(', ')}
                  onChange={(e) => updateVariableRange(i, e.target.value)}
                  className="w-24 px-2 py-1 border rounded text-sm"
                />
                <span className="text-sm text-gray-500">歸屬函數: {v.mfs.length}</span>
                <button
                  onClick={() => removeVariable(i)}
                  className="px-2 py-1 bg-red-500 text-white rounded hover:bg-red-600 text-sm"
                >
                  刪除
                </button>
              </div>
            ) : null
          )}
        </div>
      </div>
    </div>
  );
}
