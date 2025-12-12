import React from 'react';
import { Graduate } from '../types';
import { User, GraduationCap, Building2, MapPin, Briefcase, Mail, Phone } from 'lucide-react';

interface GraduateCardProps {
  graduate: Graduate;
  onClose: () => void;
}

const GraduateCard: React.FC<GraduateCardProps> = ({ graduate, onClose }) => {
  return (
    <div className="absolute bottom-4 left-4 right-4 md:bottom-auto md:top-20 md:right-4 md:left-auto md:w-80 bg-white/95 backdrop-blur-md rounded-xl shadow-2xl overflow-hidden border border-slate-200 z-[1000] animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-4 text-white relative">
        <button 
          onClick={onClose}
          className="absolute top-2 right-2 text-white/70 hover:text-white hover:bg-white/20 rounded-full p-1 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </button>
        <div className="flex items-center gap-3">
          <div className="bg-white/20 p-2 rounded-full">
            <User className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-lg">{graduate.name}</h3>
            <div className="flex items-center gap-2 text-blue-100 text-xs">
              <span>{graduate.degree}</span>
              <span>•</span>
              <span>导师: {graduate.supervisor}</span>
            </div>
          </div>
        </div>
      </div>
      
      <div className="p-4 space-y-3">
        <div className="flex items-start gap-3 text-slate-700">
          <GraduationCap className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
          <div className="w-full">
            <p className="text-xs text-slate-500 font-medium">毕业年份</p>
            <p className="font-medium text-sm">{graduate.year}</p>
          </div>
        </div>

        <div className="flex items-start gap-3 text-slate-700">
          <Briefcase className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
          <div className="w-full">
            <p className="text-xs text-slate-500 font-medium">毕业去向</p>
            <span className="inline-block bg-indigo-50 text-indigo-700 text-xs px-2 py-0.5 rounded-full border border-indigo-100 mt-1">
              {graduate.destinationType}
            </span>
          </div>
        </div>

        <div className="flex items-start gap-3 text-slate-700">
          <Building2 className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
          <div className="w-full">
            <p className="text-xs text-slate-500 font-medium">用人单位</p>
            <p className="font-medium text-sm leading-tight">{graduate.company}</p>
          </div>
        </div>

        <div className="flex items-start gap-3 text-slate-700">
          <MapPin className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
          <div className="w-full">
            <p className="text-xs text-slate-500 font-medium">所在地</p>
            <p className="font-medium text-sm text-slate-600">{graduate.location}</p>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-3 mt-3 grid grid-cols-1 gap-2">
          <div className="flex items-center gap-3 text-slate-700">
            <Mail className="w-4 h-4 text-slate-400 shrink-0" />
            <p className="text-sm font-mono text-slate-600">{graduate.email}</p>
          </div>
          <div className="flex items-center gap-3 text-slate-700">
            <Phone className="w-4 h-4 text-slate-400 shrink-0" />
            <p className="text-sm font-mono text-slate-600">{graduate.phone}</p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default GraduateCard;