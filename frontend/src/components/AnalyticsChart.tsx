import type { AnalyticsData } from '../types';

interface AnalyticsChartProps {
  data: AnalyticsData;
}

export const AnalyticsChart = ({ data }: AnalyticsChartProps) => {
  const maxValue = Math.max(
    ...data.daily.map((d) => Math.max(d.views, d.likes, d.comments)),
    data.totals.views,
    data.totals.likes,
    data.totals.comments
  );

  const getBarHeight = (value: number) => {
    if (maxValue === 0) return 0;
    return (value / maxValue) * 100;
  };

  return (
    <div className="space-y-6">
      {/* Totals */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card p-6 text-center">
          <p className="text-3xl font-bold text-black mb-2">{data.totals.views}</p>
          <p className="text-sm text-gray-500">Total Views</p>
        </div>
        <div className="card p-6 text-center">
          <p className="text-3xl font-bold text-black mb-2">{data.totals.likes}</p>
          <p className="text-sm text-gray-500">Total Likes</p>
        </div>
        <div className="card p-6 text-center">
          <p className="text-3xl font-bold text-black mb-2">{data.totals.comments}</p>
          <p className="text-sm text-gray-500">Total Comments</p>
        </div>
      </div>

      {/* Daily Chart */}
      {data.daily.length > 0 ? (
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-black mb-6">Daily Statistics</h3>
          <div className="space-y-4">
            {data.daily.slice(-14).map((day) => (
              <div key={day.date} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">
                    {new Date(day.date).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                  <div className="flex items-center space-x-4 text-xs text-gray-500">
                    <span>👁 {day.views}</span>
                    <span>❤️ {day.likes}</span>
                    <span>💬 {day.comments}</span>
                  </div>
                </div>
                <div className="flex items-center space-x-2 h-8">
                  <div
                    className="bg-blue-200 rounded-l"
                    style={{ width: `${getBarHeight(day.views)}%`, height: '100%' }}
                    title={`Views: ${day.views}`}
                  ></div>
                  <div
                    className="bg-red-200"
                    style={{ width: `${getBarHeight(day.likes)}%`, height: '100%' }}
                    title={`Likes: ${day.likes}`}
                  ></div>
                  <div
                    className="bg-green-200 rounded-r"
                    style={{ width: `${getBarHeight(day.comments)}%`, height: '100%' }}
                    title={`Comments: ${day.comments}`}
                  ></div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center space-x-4 mt-6 pt-6 border-t border-gray-200">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-blue-200 rounded"></div>
              <span className="text-xs text-gray-600">Views</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-red-200 rounded"></div>
              <span className="text-xs text-gray-600">Likes</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-200 rounded"></div>
              <span className="text-xs text-gray-600">Comments</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="card p-12 text-center">
          <p className="text-gray-500">No analytics data available yet</p>
        </div>
      )}
    </div>
  );
};

