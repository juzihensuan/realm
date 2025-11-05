import { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import { TrafficStats } from '../types/stats';

interface TrafficChartProps {
  data: TrafficStats[];
}

export function TrafficChart({ data }: TrafficChartProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const chartInstance = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    if (!chartRef.current) return;

    if (!chartInstance.current) {
      chartInstance.current = echarts.init(chartRef.current);
    }

    const timestamps = data.map(d => new Date(d.timestamp).toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    }));
    const requests = data.map(d => d.requests);
    const errors = data.map(d => d.errors);

    const option: echarts.EChartsOption = {
      title: {
        text: 'Traffic Statistics',
        left: 'center',
        textStyle: {
          fontSize: 16,
          fontWeight: 'bold',
        },
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'cross',
        },
      },
      legend: {
        data: ['Requests', 'Errors'],
        bottom: 10,
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '15%',
        top: '15%',
        containLabel: true,
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: timestamps,
        axisLabel: {
          rotate: 45,
          fontSize: 10,
        },
      },
      yAxis: {
        type: 'value',
        name: 'Count',
      },
      series: [
        {
          name: 'Requests',
          type: 'line',
          smooth: true,
          data: requests,
          areaStyle: {
            opacity: 0.3,
          },
          itemStyle: {
            color: '#3b82f6',
          },
        },
        {
          name: 'Errors',
          type: 'line',
          smooth: true,
          data: errors,
          itemStyle: {
            color: '#ef4444',
          },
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
