export interface RawGraduateData {
  "姓名": string;
  "学历": string;
  "学号": string | number;
  "是否全日制": string;
  "导师姓名": string;
  "毕业年份": string | number;
  "民族": string;
  "性别": string;
  "政治面貌": string;
  "毕业去向": string;
  "重点项目"?: string;
  "用人单位名称": string;
  "用人单位所在地": string;
  "校内邮箱"?: string;
  "手机号码"?: string | number;
}

export interface Graduate {
  id: string;
  name: string;
  degree: string;
  year: string;
  supervisor: string; // 导师
  destinationType: string; // 毕业去向
  company: string;
  location: string;
  email: string;
  phone: string;
  coordinates: [number, number] | null; // [lat, lng]
}

export interface CityCoordinate {
  name: string;
  lat: number;
  lng: number;
}