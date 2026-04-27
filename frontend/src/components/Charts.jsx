import React from 'react';

/**
 * Simple bar chart component for score distribution visualization.
 */
export default function BarChart({ data, labelKey, valueKey, maxHeight = 200 }) {
  if (!data || data.length === 0) {
    return <div className="empty-state"><p>No data to display</p></div>;
  }

  const maxVal = Math.max(...data.map(d => d[valueKey]), 1);

  return (
    <div className="chart-bar-container" style={{ height: `${maxHeight}px` }}>
      {data.map((item, idx) => {
        const pct = (item[valueKey] / maxVal) * 100;
        return (
          <div className="chart-bar" key={idx}>
            <span className="bar-value">{item[valueKey]}</span>
            <div
              className="bar"
              style={{ height: `${Math.max(pct, 3)}%` }}
              title={`${item[labelKey]}: ${item[valueKey]}`}
            />
            <span className="bar-label">{item[labelKey]}</span>
          </div>
        );
      })}
    </div>
  );
}
