import React, { useState } from 'react';
import { Search, Filter, Calendar, Users, ChevronDown, ChevronUp } from 'lucide-react';
import { Graduate } from '../types';

interface FilterPanelProps {
  filters: {
    name: string;
    year: string;
    supervisor: string;
  };
  setFilters: React.Dispatch<React.SetStateAction<{
    name: string;
    year: string;
    supervisor: string;
  }>>;
  graduates: Graduate[];
}

const FilterPanel: React.FC<FilterPanelProps> = ({ filters, setFilters, graduates }) => {
  const [isExpanded, setIsExpanded] = useState(true);

  // Extract unique years and supervisors for dropdowns
  const uniqueYears = Array.from(new Set(graduates.map(g => g.year))).sort().reverse();
  const uniqueSupervisors = Array.from(new Set(graduates.map(g => g.supervisor))).filter(s => s && s !== '未知').sort();

  // Check if any filter is active
  const hasActiveFilters = filters.name || filters.year || filters.supervisor;

  return (
    <div className={`absolute top-20 left-4 bg-white/90 backdrop-blur-md rounded-xl shadow-lg border border-slate-200 z-[1000] transition-all duration-300 ease-in-out ${isExpanded ? 'w-72' : 'w-auto'}`}>
      {/* Header / Toggle Area */}
      <div 
        className="flex items-center justify-between p-3 cursor-pointer hover:bg-slate-50/50 rounded-t-xl"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-2 text-slate-700">
          <Filter className={`w-4 h-4 ${hasActiveFilters ? 'text-indigo-600' : ''}`} />
          {(isExpanded || hasActiveFilters) && (
             <h3 className="font-bold text-sm">
                筛选与查找
                {hasActiveFilters && !isExpanded && <span className="text-indigo-600 ml-1">●</span>}
             </h3>
          )}
        </div>
        <button className="text-slate-400 hover:text-slate-600">
          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {/* Expandable Content */}
      {isExpanded && (
        <div className="p-4 pt-0 flex flex-col gap-4 animate-in slide-in-from-top-2 duration-200">
          {/* Name Search */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-slate-400" />
            </div>
            <input
              type="text"
              placeholder="搜索姓名..."
              value={filters.name}
              onChange={(e) => setFilters(prev => ({ ...prev, name: e.target.value }))}
              className="block w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg text-sm bg-white/50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 placeholder-slate-400"
            />
          </div>

          {/* Year Filter */}
          <div className="space-y-1">
            <label className="text-xs text-slate-500 font-medium flex items-center gap-1">
              <Calendar className="w-3 h-3" /> 毕业年份
            </label>
            <select
              value={filters.year}
              onChange={(e) => setFilters(prev => ({ ...prev, year: e.target.value }))}
              className="block w-full py-2 px-3 border border-slate-300 rounded-lg text-sm bg-white/50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">全部年份</option>
              {uniqueYears.map(year => (
                <option key={year} value={year}>{year}届</option>
              ))}
            </select>
          </div>

          {/* Supervisor Filter */}
          <div className="space-y-1">
            <label className="text-xs text-slate-500 font-medium flex items-center gap-1">
              <Users className="w-3 h-3" /> 导师姓名
            </label>
            <select
              value={filters.supervisor}
              onChange={(e) => setFilters(prev => ({ ...prev, supervisor: e.target.value }))}
              className="block w-full py-2 px-3 border border-slate-300 rounded-lg text-sm bg-white/50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">全部导师</option>
              {uniqueSupervisors.map(name => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
          </div>

          {/* Active Count */}
          <div className="pt-2 border-t border-slate-200 text-xs text-right text-slate-500">
            匹配记录: <span className="font-bold text-indigo-600">{graduates.length}</span> 条
          </div>
        </div>
      )}
    </div>
  );
};

export default FilterPanel;