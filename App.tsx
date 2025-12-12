import React, { useState, useMemo } from 'react';
import { Upload, FileSpreadsheet, Map as MapIcon, Info, Github, X, List, Globe, MapPin } from 'lucide-react';
import { parseExcelData } from './services/dataService';
import { Graduate } from './types';
import MapView from './components/MapContainer';
import FilterPanel from './components/FilterPanel';
import GraduateList from './components/GraduateList';

type ViewMode = 'map' | 'heatmap' | 'list';

function App() {
  const [allGraduates, setAllGraduates] = useState<Graduate[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('map');
  
  // Filter States
  const [filters, setFilters] = useState({
    name: '',
    year: '',
    supervisor: ''
  });

  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Derived filtered graduates
  const filteredGraduates = useMemo(() => {
    return allGraduates.filter(grad => {
      const matchName = filters.name ? grad.name.includes(filters.name) : true;
      const matchYear = filters.year ? grad.year === filters.year : true;
      const matchSupervisor = filters.supervisor ? grad.supervisor === filters.supervisor : true;
      return matchName && matchYear && matchSupervisor;
    });
  }, [allGraduates, filters]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    setError(null);

    try {
      const data = await parseExcelData(file);
      if (data.length === 0) {
        setError('未能从文件中解析出有效的地址信息。请检查Excel表头是否包含空格，并确保"用人单位所在地"列包含有效的中国省市名称。');
      } else {
        setAllGraduates(data);
        // Default to map view on upload
        setViewMode('map');
      }
    } catch (err) {
      console.error(err);
      setError('解析文件时出错。请确保上传的是有效的 Excel (.xlsx) 文件，并包含正确的列名。');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setAllGraduates([]);
    setFilters({ name: '', year: '', supervisor: '' });
    setError(null);
    setViewMode('map');
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-50 overflow-hidden font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-4 md:px-6 py-3 flex items-center justify-between shadow-sm z-20 shrink-0">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-lg shadow-indigo-200 shadow-md">
            <MapIcon className="text-white w-5 h-5 md:w-6 md:h-6" />
          </div>
          <div>
            <h1 className="text-lg md:text-xl font-bold text-slate-800 tracking-tight">2024届毕业生去向地图</h1>
            <p className="text-[10px] md:text-xs text-slate-500 font-medium tracking-wide">GRADUATE DESTINATION MAP</p>
          </div>
        </div>
        
        {/* Center: View Switcher (Only visible when data is loaded) */}
        {allGraduates.length > 0 && (
          <div className="hidden md:flex bg-slate-100 p-1 rounded-lg border border-slate-200 absolute left-1/2 -translate-x-1/2">
            <button 
              onClick={() => setViewMode('map')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all ${viewMode === 'map' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <MapPin className="w-4 h-4" /> 地图分布
            </button>
            <button 
              onClick={() => setViewMode('heatmap')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all ${viewMode === 'heatmap' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <Globe className="w-4 h-4" /> 省份热力
            </button>
            <button 
              onClick={() => setViewMode('list')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-all ${viewMode === 'list' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <List className="w-4 h-4" /> 人员列表
            </button>
          </div>
        )}

        <div className="flex items-center gap-4">
          {allGraduates.length > 0 && (
            <button 
              onClick={handleReset}
              className="text-xs md:text-sm text-slate-600 hover:text-indigo-600 font-medium transition-colors bg-slate-100 hover:bg-indigo-50 px-3 py-1.5 rounded-full"
            >
              重新上传
            </button>
          )}
          <a 
            href="https://github.com" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-slate-400 hover:text-slate-800 transition-colors"
          >
            <Github className="w-5 h-5 md:w-6 md:h-6" />
          </a>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 relative overflow-hidden">
        {allGraduates.length === 0 ? (
          // Upload View
          <div className="h-full flex flex-col items-center justify-center p-4 bg-slate-50/50">
            <div className="max-w-xl w-full bg-white rounded-2xl shadow-xl p-8 border border-slate-100 animate-in fade-in zoom-in duration-300">
              <div className="text-center mb-8">
                <div className="bg-blue-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-white shadow-sm">
                  <FileSpreadsheet className="w-8 h-8 text-blue-600" />
                </div>
                <h2 className="text-2xl font-bold text-slate-800 mb-2">上传数据表格</h2>
                <p className="text-slate-500 text-sm leading-relaxed">
                  请上传包含毕业生信息的 Excel (.xlsx) 文件。<br/>
                  系统将自动解析"用人单位所在地"并在地图上标记。
                </p>
              </div>

              <div className="relative group cursor-pointer">
                <input 
                  type="file" 
                  accept=".xlsx, .xls"
                  onChange={handleFileUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  disabled={isLoading}
                />
                <div className={`
                  border-2 border-dashed rounded-xl p-10 transition-all duration-300 flex flex-col items-center justify-center
                  ${isLoading ? 'bg-slate-50 border-slate-300' : 'bg-slate-50 border-slate-300 group-hover:border-indigo-500 group-hover:bg-indigo-50 group-hover:scale-[1.01]'}
                `}>
                  {isLoading ? (
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mb-4"></div>
                  ) : (
                    <Upload className="w-10 h-10 text-slate-400 group-hover:text-indigo-500 mb-4 transition-colors" />
                  )}
                  <p className="text-slate-600 font-medium">
                    {isLoading ? '正在解析数据...' : '点击或拖拽文件至此'}
                  </p>
                  <p className="text-xs text-slate-400 mt-2">支持 .xlsx 格式</p>
                </div>
              </div>

              {error && (
                <div className="mt-4 p-4 bg-red-50 text-red-600 rounded-lg text-sm flex items-start gap-2 border border-red-100">
                  <Info className="w-5 h-5 shrink-0" />
                  <p>{error}</p>
                </div>
              )}

              <div className="mt-8 pt-6 border-t border-slate-100">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">必需列名 (REQUIRED COLUMNS)</h3>
                <div className="flex flex-wrap gap-2">
                  {['姓名', '学历', '毕业年份', '毕业去向', '导师姓名', '用人单位名称', '用人单位所在地', '校内邮箱', '手机号码'].map(tag => (
                    <span key={tag} className="px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded border border-slate-200">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          // Data View
          <>
             {/* Mobile View Switcher */}
            <div className="md:hidden flex border-b border-slate-200 bg-white">
               <button 
                  onClick={() => setViewMode('map')}
                  className={`flex-1 py-2 text-xs font-medium flex items-center justify-center gap-1 ${viewMode === 'map' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500'}`}
                >
                  <MapPin className="w-3 h-3" /> 地图
                </button>
                <button 
                  onClick={() => setViewMode('heatmap')}
                  className={`flex-1 py-2 text-xs font-medium flex items-center justify-center gap-1 ${viewMode === 'heatmap' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500'}`}
                >
                  <Globe className="w-3 h-3" /> 热力
                </button>
                <button 
                  onClick={() => setViewMode('list')}
                  className={`flex-1 py-2 text-xs font-medium flex items-center justify-center gap-1 ${viewMode === 'list' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500'}`}
                >
                  <List className="w-3 h-3" /> 列表
                </button>
            </div>

            <div className="w-full h-full relative">
              {/* Render appropriate view */}
              {viewMode === 'list' ? (
                <GraduateList graduates={filteredGraduates} />
              ) : (
                <MapView 
                  graduates={filteredGraduates} 
                  mode={viewMode === 'heatmap' ? 'heatmap' : 'markers'} 
                />
              )}
              
              {/* Desktop Filter Panel - Always visible */}
              <div className="hidden md:block">
                <FilterPanel 
                  filters={filters} 
                  setFilters={setFilters} 
                  graduates={filteredGraduates} 
                />
              </div>

              {/* Mobile Filter Button */}
              <button 
                className="md:hidden absolute bottom-4 right-4 z-[1000] bg-indigo-600 text-white p-3 rounded-full shadow-lg hover:bg-indigo-700 transition-colors"
                onClick={() => setShowMobileFilters(!showMobileFilters)}
              >
                {showMobileFilters ? <X className="w-6 h-6" /> : <Info className="w-6 h-6" />}
              </button>
              
              {/* Mobile Filter Panel (Overlay) */}
              {showMobileFilters && (
                <div className="md:hidden absolute inset-0 bg-white/95 z-[900] p-4 pt-16">
                   <FilterPanel 
                      filters={filters} 
                      setFilters={setFilters} 
                      graduates={filteredGraduates} 
                   />
                </div>
              )}

              {/* Stats Overlay (Bottom Left on Mobile, Top Right of Map on Desktop) */}
              <div className="absolute bottom-4 left-4 md:bottom-auto md:top-4 md:left-auto md:right-4 bg-white/90 backdrop-blur rounded-lg shadow-lg p-3 md:p-4 z-[400] border border-white/50 flex flex-col items-center min-w-[120px] pointer-events-none">
                <div className="text-[10px] md:text-xs text-slate-500 uppercase font-bold tracking-wider mb-1">毕业生总数</div>
                <div className="text-xl md:text-2xl font-bold text-indigo-600">{allGraduates.length}</div>
                {allGraduates.length !== filteredGraduates.length && (
                   <div className="text-[10px] text-slate-400 mt-1">
                      (当前筛选: {filteredGraduates.length})
                   </div>
                )}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export default App;