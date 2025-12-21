
import React from 'react';
import { Theme } from '../types';

interface ActivityLogProps {
  stats: any[];
  theme: Theme;
}

export const ActivityLog: React.FC<ActivityLogProps> = ({ stats, theme }) => {
  return (
    <div className="flex-1 p-8 overflow-y-auto">
      <h2 className="text-2xl font-bold mb-6">Usage Activity</h2>
      <div className={`rounded-xl overflow-hidden border ${theme === 'dark' ? 'border-white/10' : 'border-black/10'}`}>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className={theme === 'dark' ? 'bg-white/5' : 'bg-slate-50'}>
              <th className="p-4 text-xs font-bold uppercase opacity-50">Timestamp</th>
              <th className="p-4 text-xs font-bold uppercase opacity-50">Model</th>
              <th className="p-4 text-xs font-bold uppercase opacity-50 text-right">Tokens</th>
              <th className="p-4 text-xs font-bold uppercase opacity-50 text-right">Cost (Est.)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-inherit">
            {stats.length === 0 ? (
              <tr><td colSpan={4} className="p-8 text-center opacity-30 italic">No recent activity detected</td></tr>
            ) : (
              stats.map(entry => (
                <tr key={entry.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-4 text-sm font-mono opacity-50">{new Date(entry.timestamp).toLocaleString()}</td>
                  <td className="p-4 text-sm font-bold">{entry.model}</td>
                  <td className="p-4 text-sm font-mono text-right">{entry.tokens.toLocaleString()}</td>
                  <td className="p-4 text-sm font-mono text-right text-green-500">${entry.cost}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
