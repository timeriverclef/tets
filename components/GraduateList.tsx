import React from 'react';
import { Graduate } from '../types';
import { Mail, Phone, MapPin, Building2, User } from 'lucide-react';

interface GraduateListProps {
  graduates: Graduate[];
}

const GraduateList: React.FC<GraduateListProps> = ({ graduates }) => {
  if (graduates.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center text-slate-400">
        无匹配数据
      </div>
    );
  }

  return (
    <div className="w-full h-full overflow-y-auto bg-slate-50 p-4 pb-20 md:pb-4">
      <div className="max-w-5xl mx-auto space-y-4">
        {graduates.map((grad) => (
          <div key={grad.id} className="bg-white rounded-lg shadow-sm border border-slate-200 p-4 hover:shadow-md transition-shadow">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              
              {/* Header Info */}
              <div className="flex items-center gap-4 min-w-[200px]">
                <div className="h-10 w-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-lg shrink-0">
                  {grad.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    {grad.name}
                    {!grad.coordinates && (
                      <span className="text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded border border-amber-200">
                        无坐标
                      </span>
                    )}
                  </h3>
                  <div className="text-xs text-slate-500 flex items-center gap-2">
                    <span className="bg-slate-100 px-1.5 py-0.5 rounded">{grad.degree}</span>
                    <span>{grad.year}届</span>
                    <span>导师: {grad.supervisor}</span>
                  </div>
                </div>
              </div>

              {/* Job Info */}
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2 text-sm font-medium text-slate-800">
                  <Building2 className="w-4 h-4 text-indigo-500" />
                  {grad.company}
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] border ${
                    grad.destinationType.includes('升学') ? 'bg-green-50 text-green-700 border-green-200' :
                    grad.destinationType.includes('就业') ? 'bg-blue-50 text-blue-700 border-blue-200' :
                    'bg-orange-50 text-orange-700 border-orange-200'
                  }`}>
                    {grad.destinationType}
                  </span>
                  <div className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {grad.location || '未提供地点'}
                  </div>
                </div>
              </div>

              {/* Contact Info */}
              <div className="flex flex-col gap-1 text-xs text-slate-500 min-w-[150px] md:text-right">
                {grad.email && grad.email !== '无' && (
                  <div className="flex items-center gap-1 md:justify-end">
                    <Mail className="w-3 h-3" />
                    {grad.email}
                  </div>
                )}
                {grad.phone && grad.phone !== '无' && (
                  <div className="flex items-center gap-1 md:justify-end">
                    <Phone className="w-3 h-3" />
                    {grad.phone}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default GraduateList;