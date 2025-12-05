import type { AnalyticsData } from '../types';
import { Icon } from './Icon';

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
    // ensure at least a visible sliver if value > 0 but very small
    return Math.max(value > 0 ? 5 : 0, (value / maxValue) * 100);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Daily Chart */}
      {data.daily.length > 0 ? (
        <div className="space-y-6">
          <div className="space-y-4">
            {data.daily.slice(-14).map((day, index) => (
              <div
                key={day.date}
                className="group relative"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="font-serif font-medium text-gray-500 text-xs w-16">
                    {new Date(day.date).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>

                  {/* Horizontal Bars Container */}
                  <div className="flex-1 h-3 flex gap-1 mx-4 bg-gray-50 rounded-full overflow-hidden">
                    {/* Views Bar */}
                    <div
                      className="bg-blue-400 bg-opacity-80 rounded-full transition-all duration-1000 ease-out relative group/bar"
                      style={{ width: `${getBarHeight(day.views)}%` }}
                    >
                      <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-black text-white text-[10px] px-2 py-0.5 rounded opacity-0 group-hover/bar:opacity-100 transition-opacity whitespace-nowrap z-10">
                        {day.views} Views
                      </div>
                    </div>

                    {/* Likes Bar */}
                    <div
                      className="bg-red-400 bg-opacity-80 rounded-full transition-all duration-1000 ease-out relative group/bar"
                      style={{ width: `${getBarHeight(day.likes)}%` }}
                    >
                      <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-black text-white text-[10px] px-2 py-0.5 rounded opacity-0 group-hover/bar:opacity-100 transition-opacity whitespace-nowrap z-10">
                        {day.likes} Likes
                      </div>
                    </div>

                    {/* Comments Bar */}
                    <div
                      className="bg-green-400 bg-opacity-80 rounded-full transition-all duration-1000 ease-out relative group/bar"
                      style={{ width: `${getBarHeight(day.comments)}%` }}
                    >
                      <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-black text-white text-[10px] px-2 py-0.5 rounded opacity-0 group-hover/bar:opacity-100 transition-opacity whitespace-nowrap z-10">
                        {day.comments} Comments
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3 w-32 justify-end opacity-50 text-xs font-serif">
                    <span className="flex items-center gap-1"><Icon name="visibility" className="w-3 h-3" /> {day.views}</span>
                    <span className="flex items-center gap-1"><Icon name="favorite" className="w-3 h-3" /> {day.likes}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center space-x-8 pt-4 border-t border-dashed border-gray-200">
            <LegendItem color="bg-blue-400" label="Views" />
            <LegendItem color="bg-red-400" label="Likes" />
            <LegendItem color="bg-green-400" label="Comments" />
          </div>
        </div>
      ) : (
        <div className="py-20 text-center">
          <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <Icon name="analytics" className="w-8 h-8 text-gray-300" />
          </div>
          <p className="text-gray-400 font-serif">No analytics data recorded for this period.</p>
        </div>
      )}
    </div>
  );
};

const LegendItem = ({ color, label }: { color: string, label: string }) => (
  <div className="flex items-center space-x-2">
    <div className={`w-3 h-3 rounded-full ${color}`}></div>
    <span className="text-xs font-serif text-gray-500 uppercase tracking-wider">{label}</span>
  </div>
);

