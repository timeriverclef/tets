import * as XLSX from 'xlsx';
import { Graduate, RawGraduateData } from '../types';
import { CHINA_LOCATIONS } from '../constants';

// Helper to clean column headers (remove spaces)
const normalizeHeaders = (row: any): any => {
  const newRow: any = {};
  Object.keys(row).forEach(key => {
    newRow[key.trim()] = row[key];
  });
  return newRow;
};

// Function to find coordinates from a location string
const findCoordinates = (location: string): [number, number] | null => {
  if (!location) return null;
  const cleanLoc = location.trim();
  if (!cleanLoc) return null;
  
  // 1. Try exact match
  if (CHINA_LOCATIONS[cleanLoc]) {
    return CHINA_LOCATIONS[cleanLoc];
  }

  // 2. Try matching keys that are contained in the location string
  // e.g., if location is "广东省深圳市南山区", match "深圳"
  const keys = Object.keys(CHINA_LOCATIONS);
  
  // Sort keys by length (descending) so we match "北京市" (3 chars) before "北京" (2 chars)
  keys.sort((a, b) => b.length - a.length);

  for (const key of keys) {
    if (cleanLoc.includes(key)) {
      // Add a small random jitter to prevent markers from stacking exactly on top of each other
      const [baseLat, baseLng] = CHINA_LOCATIONS[key];
      const jitter = 0.05; // approx 5km radius spread
      const lat = baseLat + (Math.random() - 0.5) * jitter;
      const lng = baseLng + (Math.random() - 0.5) * jitter;
      return [lat, lng];
    }
  }

  return null;
};

export const parseExcelData = async (file: File): Promise<Graduate[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        
        const rawData = XLSX.utils.sheet_to_json<any>(sheet);
        
        const graduates: Graduate[] = rawData.map((rawRow, index) => {
          // Normalize headers to handle accidental spaces in Excel columns
          const row = normalizeHeaders(rawRow);
          
          const location = (row['用人单位所在地'] || '').toString();
          
          return {
            id: `grad-${index}-${Date.now()}`,
            name: row['姓名'] || '未知',
            degree: row['学历'] || '未知',
            year: String(row['毕业年份'] || '2024'),
            supervisor: row['导师姓名'] || '未知',
            destinationType: row['毕业去向'] || '其他',
            company: row['用人单位名称'] || '未公开',
            location: location,
            email: row['校内邮箱'] || '无',
            phone: String(row['手机号码'] || '无'),
            coordinates: findCoordinates(location)
          };
        });
        // REMOVED .filter(g => g.coordinates !== null) 
        // We now keep everyone, even if they don't have coordinates, for the List View and Total Count.

        resolve(graduates);
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = (error) => reject(error);
    reader.readAsBinaryString(file);
  });
};