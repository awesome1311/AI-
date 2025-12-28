
export interface AnalysisRecord {
  id: string;
  timestamp: number;
  imageUrl: string;
  result: string;
}

export enum AnalysisType {
  Person = "人",
  Pet = "宠物",
  Vehicle = "车辆",
  Flame = "火焰",
  Package = "包裹",
  Unknown = "未知"
}
