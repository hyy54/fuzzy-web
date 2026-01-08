import { calculateMembership } from './membershipFunctions';

// AND 運算方法
export const andMethods = {
  min: (a, b) => Math.min(a, b),
  prod: (a, b) => a * b,
};

// OR 運算方法
export const orMethods = {
  max: (a, b) => Math.max(a, b),
  probor: (a, b) => a + b - a * b,
};

// Implication 方法
export const implicationMethods = {
  min: (a, b) => Math.min(a, b),
  prod: (a, b) => a * b,
};

// Aggregation 方法
export const aggregationMethods = {
  max: (values) => Math.max(...values),
  sum: (values) => Math.min(1, values.reduce((a, b) => a + b, 0)),
};

// 解模糊化方法
export const defuzzificationMethods = {
  // 重心法
  centroid: (outputData, range) => {
    const [min, max] = range;
    const points = 100;
    const step = (max - min) / points;
    let numerator = 0;
    let denominator = 0;

    for (let i = 0; i <= points; i++) {
      const x = min + i * step;
      const y = outputData[i] || 0;
      numerator += x * y;
      denominator += y;
    }

    return denominator === 0 ? (min + max) / 2 : numerator / denominator;
  },

  // 最大均值法
  mom: (outputData, range) => {
    const [min, max] = range;
    const points = 100;
    const step = (max - min) / points;
    let maxVal = 0;
    let maxIndices = [];

    for (let i = 0; i <= points; i++) {
      const y = outputData[i] || 0;
      if (y > maxVal) {
        maxVal = y;
        maxIndices = [i];
      } else if (y === maxVal && maxVal > 0) {
        maxIndices.push(i);
      }
    }

    if (maxIndices.length === 0) return (min + max) / 2;
    const avgIndex = maxIndices.reduce((a, b) => a + b, 0) / maxIndices.length;
    return min + avgIndex * step;
  },

  // 最大值左端
  lom: (outputData, range) => {
    const [min, max] = range;
    const points = 100;
    const step = (max - min) / points;
    let maxVal = 0;
    let maxIndex = 0;

    for (let i = 0; i <= points; i++) {
      const y = outputData[i] || 0;
      if (y > maxVal) {
        maxVal = y;
        maxIndex = i;
      }
    }

    return min + maxIndex * step;
  },

  // 最大值右端
  som: (outputData, range) => {
    const [min, max] = range;
    const points = 100;
    const step = (max - min) / points;
    let maxVal = 0;
    let maxIndex = points;

    for (let i = points; i >= 0; i--) {
      const y = outputData[i] || 0;
      if (y > maxVal) {
        maxVal = y;
        maxIndex = i;
      }
    }

    return min + maxIndex * step;
  },
};

// 模糊推論引擎
export function fuzzyInference(fis, inputs) {
  const { variables, rules, settings } = fis;
  const andMethod = andMethods[settings.andMethod];
  const orMethod = orMethods[settings.orMethod];
  const implication = implicationMethods[settings.implication];
  const aggregation = aggregationMethods[settings.aggregation];
  const defuzzify = defuzzificationMethods[settings.defuzzification];

  // 找出輸入和輸出變數
  const inputVars = variables.filter((v) => v.type === 'input');
  const outputVars = variables.filter((v) => v.type === 'output');

  // Step 1: Fuzzification - 計算每個輸入對每個歸屬函數的隸屬度
  const fuzzifiedInputs = {};
  inputVars.forEach((variable, varIndex) => {
    const inputValue = inputs[varIndex];
    fuzzifiedInputs[variable.name] = {};
    variable.mfs.forEach((mf) => {
      fuzzifiedInputs[variable.name][mf.name] = calculateMembership(
        inputValue,
        mf.type,
        mf.params
      );
    });
  });

  // Step 2: 評估每條規則
  const ruleResults = rules.map((rule) => {
    // 計算規則前件的觸發強度
    let firingStrength = null;

    rule.antecedents.forEach((antecedent, i) => {
      if (antecedent.mfName === 'none') return;

      const variable = inputVars.find((v) => v.name === antecedent.varName);
      if (!variable) return;

      let membership = fuzzifiedInputs[antecedent.varName][antecedent.mfName];

      // 處理 NOT
      if (antecedent.not) {
        membership = 1 - membership;
      }

      if (firingStrength === null) {
        firingStrength = membership;
      } else {
        // 根據連接詞使用 AND 或 OR
        if (rule.connection === 'and') {
          firingStrength = andMethod(firingStrength, membership);
        } else {
          firingStrength = orMethod(firingStrength, membership);
        }
      }
    });

    // 應用規則權重
    firingStrength = (firingStrength || 0) * (rule.weight || 1);

    return {
      rule,
      firingStrength,
    };
  });

  // Step 3 & 4: Implication 和 Aggregation
  const outputs = {};

  outputVars.forEach((outputVar) => {
    const [min, max] = outputVar.range;
    const points = 101;
    const step = (max - min) / (points - 1);
    const aggregatedOutput = new Array(points).fill(0);

    ruleResults.forEach(({ rule, firingStrength }) => {
      const consequent = rule.consequents.find(
        (c) => c.varName === outputVar.name
      );
      if (!consequent || consequent.mfName === 'none') return;

      const mf = outputVar.mfs.find((m) => m.name === consequent.mfName);
      if (!mf) return;

      // 對輸出範圍的每個點計算 implication
      for (let i = 0; i < points; i++) {
        const x = min + i * step;
        const mfValue = calculateMembership(x, mf.type, mf.params);
        const impliedValue = implication(firingStrength, mfValue);

        // Aggregation (使用 max 或 sum)
        if (settings.aggregation === 'max') {
          aggregatedOutput[i] = Math.max(aggregatedOutput[i], impliedValue);
        } else {
          aggregatedOutput[i] = Math.min(1, aggregatedOutput[i] + impliedValue);
        }
      }
    });

    // Step 5: Defuzzification
    const crispOutput = defuzzify(aggregatedOutput, outputVar.range);

    outputs[outputVar.name] = {
      value: crispOutput,
      aggregatedOutput,
    };
  });

  return {
    fuzzifiedInputs,
    ruleResults,
    outputs,
  };
}

// 預設 FIS 設定 (來自 PPT 範例)
export const defaultFIS = {
  name: 'FuzzyController',
  settings: {
    andMethod: 'min',
    orMethod: 'max',
    implication: 'min',
    aggregation: 'max',
    defuzzification: 'centroid',
  },
  variables: [
    {
      name: 'e',
      type: 'input',
      range: [-3, 3],
      mfs: [
        { name: 'N', type: 'trapmf', params: [-3, -3, -2, 0] },
        { name: 'Z', type: 'trimf', params: [-2, 0, 2] },
        { name: 'P', type: 'trapmf', params: [0, 2, 3, 3] },
      ],
    },
    {
      name: 'e*',
      type: 'input',
      range: [-1, 1],
      mfs: [
        { name: 'N', type: 'trapmf', params: [-1, -1, -0.5, 0] },
        { name: 'Z', type: 'trimf', params: [-0.5, 0, 0.5] },
        { name: 'P', type: 'trapmf', params: [0, 0.5, 1, 1] },
      ],
    },
    {
      name: 'y',
      type: 'output',
      range: [-6, 6],
      mfs: [
        { name: 'N', type: 'trapmf', params: [-6, -6, -3, 0] },
        { name: 'Z', type: 'trimf', params: [-3, 0, 3] },
        { name: 'P', type: 'trapmf', params: [0, 3, 6, 6] },
      ],
    },
  ],
  rules: [
    { antecedents: [{ varName: 'e', mfName: 'N' }, { varName: 'e*', mfName: 'N' }], consequents: [{ varName: 'y', mfName: 'N' }], connection: 'and', weight: 1 },
    { antecedents: [{ varName: 'e', mfName: 'N' }, { varName: 'e*', mfName: 'Z' }], consequents: [{ varName: 'y', mfName: 'N' }], connection: 'and', weight: 1 },
    { antecedents: [{ varName: 'e', mfName: 'N' }, { varName: 'e*', mfName: 'P' }], consequents: [{ varName: 'y', mfName: 'Z' }], connection: 'and', weight: 1 },
    { antecedents: [{ varName: 'e', mfName: 'Z' }, { varName: 'e*', mfName: 'N' }], consequents: [{ varName: 'y', mfName: 'N' }], connection: 'and', weight: 1 },
    { antecedents: [{ varName: 'e', mfName: 'Z' }, { varName: 'e*', mfName: 'Z' }], consequents: [{ varName: 'y', mfName: 'Z' }], connection: 'and', weight: 1 },
    { antecedents: [{ varName: 'e', mfName: 'Z' }, { varName: 'e*', mfName: 'P' }], consequents: [{ varName: 'y', mfName: 'P' }], connection: 'and', weight: 1 },
    { antecedents: [{ varName: 'e', mfName: 'P' }, { varName: 'e*', mfName: 'N' }], consequents: [{ varName: 'y', mfName: 'Z' }], connection: 'and', weight: 1 },
    { antecedents: [{ varName: 'e', mfName: 'P' }, { varName: 'e*', mfName: 'Z' }], consequents: [{ varName: 'y', mfName: 'P' }], connection: 'and', weight: 1 },
    { antecedents: [{ varName: 'e', mfName: 'P' }, { varName: 'e*', mfName: 'P' }], consequents: [{ varName: 'y', mfName: 'P' }], connection: 'and', weight: 1 },
  ],
};
