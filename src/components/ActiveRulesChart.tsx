import { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import { ActiveRule } from '../types/stats';

interface ActiveRulesChartProps {
  data: ActiveRule[];
}

export function ActiveRulesChart({ data }: ActiveRulesChartProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    if (!chartRef.current) return;

    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current);
    }

    const sortedData = [...data].sort((a, b) => b.hits - a.hits);

    const option: echarts.EChartsOption = {
      title: {
        text: 'Active Rules (by hits)',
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
            const rule = sortedData[p.dataIndex];
            return `${rule.name}<br/>Hits: ${rule.hits.toLocaleString()}<br/>Status: ${rule.status}`;
          }
          return '';
        },
      },
      legend: {
        show: false,
      },
      series: [
        {
          name: 'Rules',
          type: 'pie',
          radius: ['40%', '70%'],
          avoidLabelOverlap: true,
          itemStyle: {
            borderRadius: 10,
            borderColor: '#fff',
            borderWidth: 2,
          },
          label: {
            show: true,
            formatter: '{b}\n{d}%',
            fontSize: 11,
          },
          emphasis: {
            label: {
              show: true,
              fontSize: 14,
              fontWeight: 'bold',
            },
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowColor: 'rgba(0, 0, 0, 0.5)',
            },
          },
          data: sortedData.map(rule => ({
            value: rule.hits,
            name: rule.name,
          })),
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
