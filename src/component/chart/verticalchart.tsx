import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
  } from 'chart.js';
  import { Bar } from 'react-chartjs-2';
  
  ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
  );
  
  export const options = {
    responsive: true,
    plugins: {
      legend: {
        display: true,
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'สรุปผลการทำงาน',
        
      },
    },
  };
  
  const labels = ["สีคิ้ว", "ปากช่อง", "โคกกรวด", "สูงเนิน", "โนนสูง", "ประโดก", "อบจ"];
  

