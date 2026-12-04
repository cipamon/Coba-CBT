import React from 'react';
import type { StimulusTable } from '../types/cbt';

interface StimulusRendererProps {
  stimulusLabel?: string;
  stimulusText?: string;
  stimulusTable?: StimulusTable;
  fontSizeClass?: string;
}

export const StimulusRenderer: React.FC<StimulusRendererProps> = ({
  stimulusLabel,
  stimulusText,
  stimulusTable,
  fontSizeClass = 'text-base',
}) => {
  if (!stimulusText && !stimulusTable) return null;

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-4">
      {stimulusLabel && (
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {stimulusLabel}
        </div>
      )}

      {stimulusText && (
        <div
          className={`${fontSizeClass} text-slate-800 leading-relaxed whitespace-pre-line`}
        >
          {stimulusText}
        </div>
      )}

      {stimulusTable && stimulusTable.headers.length > 0 && (
        <div className="space-y-2">
          <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200">
                  {stimulusTable.headers.map((header, idx) => (
                    <th
                      key={idx}
                      className="px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 align-top"
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {stimulusTable.rows.map((row, rIdx) => {
                  const cells = Array.isArray(row) ? row : row.cells || [];
                  return (
                    <tr key={rIdx} className="hover:bg-slate-50/70">
                      {cells.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className="px-3.5 py-2.5 text-xs sm:text-sm text-slate-700 align-top leading-relaxed"
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {stimulusTable.caption && (
            <p className="text-xs italic text-slate-500">{stimulusTable.caption}</p>
          )}
        </div>
      )}
    </div>
  );
};
