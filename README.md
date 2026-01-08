# 模糊邏輯控制器 (Fuzzy Logic Controller)

網頁版模糊推論系統編輯器，基於 MATLAB Fuzzy Logic Toolbox 概念開發。

## Demo

https://hyy54.github.io/fuzzy-web/

## 功能特色

### 1. 系統編輯器 (FIS Editor)
- 新增/刪除輸入與輸出變數
- 設定模糊運算參數：
  - **And 運算方法**: min (最小值)、prod (乘積)
  - **Or 運算方法**: max (最大值)、probor (機率或)
  - **蘊涵方法**: min、prod
  - **聚合方法**: max、sum
  - **解模糊化方法**: centroid (重心法)、mom (最大均值法)、lom (最大值左端)、som (最大值右端)

### 2. 歸屬函數編輯器 (Membership Functions Editor)
- 支援三種歸屬函數類型：
  - **trimf**: 三角形
  - **trapmf**: 梯形
  - **gaussmf**: 高斯
- 即時視覺化歸屬函數圖形
- 自訂參數與範圍

### 3. 規則編輯器 (Rule Editor)
- 建立 IF-THEN 模糊規則
- 支援 AND/OR 連接詞
- 設定規則權重
- 規則庫管理

### 4. 推論計算 (Rule Viewer)
- 輸入數值進行即時模糊推論
- 顯示輸入模糊化結果
- 顯示每條規則的觸發強度
- 視覺化聚合輸出
- 計算解模糊化後的輸出值

### 5. 其他功能
- 匯出/匯入 FIS 設定 (JSON 格式)
- 重置為預設範例

## 預設範例

系統預載 PPT 教材中的範例：
- **輸入變數**:
  - e: 範圍 [-3, 3]，歸屬函數 N/Z/P
  - e*: 範圍 [-1, 1]，歸屬函數 N/Z/P
- **輸出變數**:
  - y: 範圍 [-6, 6]，歸屬函數 N/Z/P
- **規則庫**: 9 條規則

## 技術架構

- **前端框架**: React 19
- **建置工具**: Vite
- **樣式**: Tailwind CSS
- **圖表**: Chart.js + react-chartjs-2

## 本地開發

```bash
# 安裝相依套件
npm install

# 啟動開發伺服器
npm run dev

# 建置生產版本
npm run build

# 部署到 GitHub Pages
npm run deploy
```

## 模糊推論流程

```
輸入值 → 模糊化 → 規則評估 → 聚合 → 解模糊化 → 輸出值
         (Fuzzification)  (Rule Evaluation)  (Aggregation)  (Defuzzification)
```

## 參考資料

- MATLAB Fuzzy Logic Toolbox
- 行動嵌入系統設計課程教材

## 授權

MIT License
