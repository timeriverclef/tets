import React, { useState, useEffect, useMemo } from 'react';
import { MapContainer as LeafletMap, TileLayer, Marker, useMap, useMapEvents, GeoJSON } from 'react-leaflet';
import L from 'leaflet';
import { Graduate } from '../types';
import { PROVINCES } from '../constants';
import GraduateCard from './GraduateCard';
import { Layers } from 'lucide-react';

// Fix for Leaflet default icon issues
const createCustomIcon = (type: string) => {
  const color = type.includes('升学') ? 'bg-green-500' : 
                type.includes('就业') ? 'bg-blue-500' : 
                'bg-orange-500';
  
  return L.divIcon({
    className: 'custom-div-icon',
    html: `<div class="${color} w-3 h-3 md:w-4 md:h-4 rounded-full border-2 border-white shadow-md hover:scale-125 transition-transform cursor-pointer"></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
    popupAnchor: [0, -10]
  });
};

interface MapViewProps {
  graduates: Graduate[];
  mode: 'markers' | 'heatmap';
}

// Helper to auto-zoom to bounds
const MapBounds: React.FC<{ graduates: Graduate[]; mode: 'markers' | 'heatmap' }> = ({ graduates, mode }) => {
  const map = useMap();

  useEffect(() => {
    // If heatmap mode, always focus on whole China
    if (mode === 'heatmap') {
      map.setView([35.8617, 104.1954], 4);
      return;
    }

    // If marker mode, fit bounds of markers
    const validGrads = graduates.filter(g => g.coordinates);
    if (validGrads.length === 0) {
      map.setView([35.8617, 104.1954], 4);
      return;
    };

    const bounds = L.latLngBounds(validGrads.map(g => g.coordinates!));
    map.fitBounds(bounds, { padding: [50, 50] });
  }, [graduates, mode, map]); 

  return null;
};

// Priority list of GeoJSON sources to try
const GEOJSON_SOURCES = [
  'https://cdn.jsdelivr.net/gh/waylau/svg-china-map@master/china-map/china.geo.json',
  'https://geo.datav.aliyun.com/areas_v3/bound/100000_full.json',
  'https://cdn.jsdelivr.net/npm/china-geojson@1.0.0/china.json'
];

// Define multiple map sources
const TILE_LAYERS = [
  {
    id: 'amap',
    name: "高德地图 (推荐)",
    url: "https://webrd02.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}",
    attribution: "&copy; 高德地图"
  },
  {
    id: 'geoq',
    name: "智图 (GeoQ)",
    url: "https://map.geoq.cn/ArcGIS/rest/services/ChinaOnlineCommunity/MapServer/tile/{z}/{y}/{x}",
    attribution: "Map data &copy; Geoq.cn"
  },
  {
    id: 'osm',
    name: "OpenStreetMap",
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: '&copy; OpenStreetMap contributors'
  },
  {
    id: 'carto',
    name: "Carto Light (英)",
    url: "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
    attribution: '&copy; CartoDB'
  }
];

const MapView: React.FC<MapViewProps> = ({ graduates, mode }) => {
  const [selectedGraduate, setSelectedGraduate] = useState<Graduate | null>(null);
  const [geoJsonData, setGeoJsonData] = useState<any>(null);
  const [isLoadingGeoJson, setIsLoadingGeoJson] = useState(false);
  const [geoJsonError, setGeoJsonError] = useState<string | null>(null);
  
  // Track current tile layer index
  const [currentLayerIndex, setCurrentLayerIndex] = useState(0);

  // Close popup when filter changes results
  useEffect(() => {
    setSelectedGraduate(null);
  }, [graduates]);

  // Robust Fetch GeoJSON with Fallback
  useEffect(() => {
    if (geoJsonData) return;

    const loadGeoJson = async () => {
      setIsLoadingGeoJson(true);
      setGeoJsonError(null);

      for (const url of GEOJSON_SOURCES) {
        try {
          console.log(`Trying to load GeoJSON from: ${url}`);
          const res = await fetch(url);
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          
          const text = await res.text();
          try {
             const data = JSON.parse(text);
             setGeoJsonData(data);
             setIsLoadingGeoJson(false);
             return; 
          } catch (e) {
             throw new Error("Invalid JSON response");
          }
        } catch (err) {
          console.warn(`Failed to load from ${url}:`, err);
        }
      }
      setGeoJsonError("无法加载地图数据 (网络错误)");
      setIsLoadingGeoJson(false);
    };

    loadGeoJson();
  }, [geoJsonData]);

  // Aggregate data by province
  const provinceStats = useMemo((): Record<string, number> => {
    const stats: Record<string, number> = {};
    graduates.forEach(grad => {
      const location = grad.location || "";
      let matchedProvince = "其他";
      for (const prov of PROVINCES) {
        if (location.includes(prov)) {
          matchedProvince = prov;
          break;
        }
      }
      if (matchedProvince === "其他") {
         if(location.includes("北京")) matchedProvince = "北京";
         else if(location.includes("上海")) matchedProvince = "上海";
         else if(location.includes("天津")) matchedProvince = "天津";
         else if(location.includes("重庆")) matchedProvince = "重庆";
      }
      if (matchedProvince !== "其他") {
        stats[matchedProvince] = (stats[matchedProvince] || 0) + 1;
      }
    });
    return stats;
  }, [graduates]);

  const maxCount = useMemo(() => {
    const counts = Object.values(provinceStats) as number[];
    return counts.length > 0 ? Math.max(...counts) : 1;
  }, [provinceStats]);

  const getColor = (count: number) => {
    if (count === 0) return '#cbd5e1'; 
    const ratio = count / maxCount;
    const r = Math.min(ratio, 1);
    const hue = 240 - (r * 240);
    return `hsl(${hue}, 80%, 60%)`;
  };

  const getProvinceCount = (featureName: string) => {
    const keys = Object.keys(provinceStats);
    for (const key of keys) {
      if (featureName.includes(key)) {
        return provinceStats[key];
      }
    }
    return 0;
  };

  const styleProvince = (feature: any) => {
    const count = getProvinceCount(feature.properties.name);
    return {
      fillColor: getColor(count),
      weight: 1,
      opacity: 1,
      color: 'white',
      dashArray: '3',
      fillOpacity: count > 0 ? 0.7 : 0.1
    };
  };

  const onEachProvince = (feature: any, layer: L.Layer) => {
    const count = getProvinceCount(feature.properties.name);
    if (count > 0) {
      layer.bindTooltip(`
        <div class="text-center">
          <div class="font-bold text-sm text-slate-800 shadow-sm">${feature.properties.name}</div>
          <div class="font-bold text-base text-indigo-700">${count} 人</div>
        </div>
      `, {
        permanent: true,
        direction: 'center',
        className: 'bg-transparent border-0 shadow-none'
      });
    }
  };

  const markerGraduates = useMemo(() => {
    return graduates.filter(g => g.coordinates !== null);
  }, [graduates]);

  const cycleMapLayer = () => {
    setCurrentLayerIndex((prev) => (prev + 1) % TILE_LAYERS.length);
  };

  const currentLayer = TILE_LAYERS[currentLayerIndex];

  return (
    <div className="relative w-full h-full">
      <LeafletMap 
        center={[35.8617, 104.1954]}
        zoom={4} 
        style={{ height: '100%', width: '100%', zIndex: 0 }}
        zoomControl={false}
        minZoom={3}
      >
        <TileLayer
          key={currentLayer.url} // Force re-render on url change
          attribution={currentLayer.attribution}
          url={currentLayer.url}
        />
        
        <MapBounds graduates={graduates} mode={mode} />

        {mode === 'markers' && (
          markerGraduates.map((grad) => (
            <Marker 
              key={grad.id} 
              position={grad.coordinates!} 
              icon={createCustomIcon(grad.destinationType)}
              eventHandlers={{
                click: () => setSelectedGraduate(grad)
              }}
            />
          ))
        )}

        {mode === 'heatmap' && (
            <>
                {isLoadingGeoJson && (
                    <div className="leaflet-top leaflet-right" style={{ pointerEvents: 'none' }}>
                         <div className="leaflet-control bg-white/80 backdrop-blur px-3 py-1 rounded shadow text-slate-600 text-sm font-medium mt-2 mr-2">
                             正在加载地图数据...
                         </div>
                    </div>
                )}
                {geoJsonError && (
                    <div className="leaflet-top leaflet-right" style={{ pointerEvents: 'none' }}>
                         <div className="leaflet-control bg-red-50 px-3 py-1 rounded shadow text-red-600 text-sm font-medium mt-2 mr-2 border border-red-200">
                             {geoJsonError} - 请检查网络
                         </div>
                    </div>
                )}
                {geoJsonData && (
                    <GeoJSON 
                        data={geoJsonData}
                        style={styleProvince}
                        onEachFeature={onEachProvince}
                        key={JSON.stringify(provinceStats)} 
                    />
                )}
            </>
        )}
      </LeafletMap>
      
      {/* Map Source Toggle Button */}
      <div className="absolute top-4 right-4 z-[900]">
        <button
          onClick={cycleMapLayer}
          className="bg-white/90 backdrop-blur-sm p-2 rounded-lg shadow-md border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors flex items-center gap-2"
          title={`当前底图: ${currentLayer.name} (点击切换)`}
        >
          <Layers className="w-5 h-5 text-indigo-600" />
          <span className="text-xs font-medium hidden md:inline">{currentLayer.name}</span>
        </button>
      </div>

      {mode === 'markers' && selectedGraduate && (
        <GraduateCard 
          graduate={selectedGraduate} 
          onClose={() => setSelectedGraduate(null)} 
        />
      )}
    </div>
  );
};

export default MapView;