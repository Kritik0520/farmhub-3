import React from 'react';
import { StatisticPoint } from '../api/types';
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

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

interface Props {
  data: StatisticPoint[];
  label?: string;
}

const StatsChart: React.FC<Props> = ({ data, label = 'NDVI' }) => {
  if (!data.length) return null;
  const chartData = {
    labels: data.map((d) => d.date),
    datasets: [
      {
        label,
        data: data.map((d) => d.value),
        borderColor: '#388e3c',
        backgroundColor: 'rgba(56, 142, 60, 0.2)',
        fill: true,
      },
    ],
  };
  const options = {
    responsive: true,
    plugins: {
      legend: { position: 'top' as const },
      title: { display: true, text: `${label} Time Series` },
    },
  };
  return <Line data={chartData} options={options} />;
};

export default StatsChart;
