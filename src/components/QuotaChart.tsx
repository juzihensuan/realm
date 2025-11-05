import { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import { QuotaUsage } from '../types/stats';

interface QuotaChartProps {
  data: QuotaUsage[];
}

export function QuotaChart({ data }: QuotaChartProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    if (!chartRef.current) return;

    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current);
    }

    const option: echarts.EChartsOption = {
      title: {
        text: 'Quota Usage',
        left: 'center',
        textStyle: {
          fontSize: 16,
          fontWeight: 'bold',
        },
      },
      tooltip: {
        trigger: 'item',
        formatter: (params: unknown) => {
          const p = params as { dataIndex?: number };
          if (typeof p.dataIndex === 'number') {
            const quota = data[p.dataIndex];
            return `${quota.label}<br/>Used: ${quota.used.toLocaleString()}<br/>Total: ${quota.total.toLocaleString()}<br/>Usage: ${quota.percentage}%`;
          }
          return '';
        },
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        top: '15%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        data: data.map(q => q.label),
        axisLabel: {
          interval: 0,
          rotate: 30,
          fontSize: 11,
        },
      },
      yAxis: {
        type: 'value',
        name: 'Usage (%)',
        max: 100,
      },
      series: [
        {
          name: 'Usage',
          type: 'bar',
          data: data.map(q => ({
            value: q.percentage,
            itemStyle: {
              color: q.percentage >= 90 ? '#ef4444' : q.percentage >= 75 ? '#f59e0b' : '#10b981',
            },
          })),
          label: {
            show: true,
            position: 'top',
            formatter: '{c}%',
          },
          barMaxWidth: 60,
        },
      ],
    };

    chartInstance.current.setOption(option);

    const handleResize = () => {
      chartInstance.current?.resize();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [data]);

  useEffect(() => {
    return () => {
      chartInstance.current?.dispose();
    };
  }, []);

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div ref={chartRef} style={{ width: '100%', height: '400px' }} />
    </div>
  );
}
