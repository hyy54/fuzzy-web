import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { generateMFData } from '../utils/membershipFunctions';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const colors = [
  'rgb(255, 99, 132)',
  'rgb(54, 162, 235)',
  'rgb(255, 205, 86)',
  'rgb(75, 192, 192)',
  'rgb(153, 102, 255)',
  'rgb(255, 159, 64)',
];

const typeLabels = {
  input: '輸入',
  output: '輸出',
};

export default function MFChart({ variable, inputValue = null, aggregatedOutput = null }) {
  if (!variable) return null;

  const [min, max] = variable.range;

  const datasets = variable.mfs.map((mf, index) => {
    const data = generateMFData(mf.type, mf.params, variable.range);
    return {
      label: mf.name,
      data: data.map((d) => ({ x: d.x, y: d.y })),
      borderColor: colors[index % colors.length],
      backgroundColor: colors[index % colors.length] + '33',
      borderWidth: 2,
      fill: false,
      tension: 0,
      pointRadius: 0,
    };
  });

  // 如果有聚合輸出，添加顯示
  if (aggregatedOutput) {
    const points = aggregatedOutput.length;
    const step = (max - min) / (points - 1);
    const data = aggregatedOutput.map((y, i) => ({ x: min + i * step, y }));
    datasets.push({
      label: '聚合輸出',
      data,
      borderColor: 'rgb(0, 0, 0)',
      backgroundColor: 'rgba(100, 100, 100, 0.3)',
      borderWidth: 2,
      fill: true,
      tension: 0,
      pointRadius: 0,
    });
  }

  // 如果有輸入值，添加垂直線
  if (inputValue !== null && !isNaN(inputValue)) {
    datasets.push({
      label: `輸入值: ${inputValue.toFixed(2)}`,
      data: [
        { x: inputValue, y: 0 },
        { x: inputValue, y: 1 },
      ],
      borderColor: 'rgb(0, 0, 0)',
      borderWidth: 2,
      borderDash: [5, 5],
      fill: false,
      pointRadius: 0,
    });
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        type: 'linear',
        min: min,
        max: max,
        title: {
          display: true,
          text: variable.name,
        },
      },
      y: {
        min: 0,
        max: 1.1,
        title: {
          display: true,
          text: '隸屬度',
        },
      },
    },
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: `${variable.name} (${typeLabels[variable.type] || variable.type})`,
      },
    },
  };

  return (
    <div className="h-64">
      <Line data={{ datasets }} options={options} />
    </div>
  );
}
