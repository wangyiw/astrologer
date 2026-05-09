export interface DivinationResult {
  id: string;
  question: string;
  lines: number[];
  original_hexagram_id: number;
  original_hexagram_name: string;
  original_hexagram_symbol: string;
  original_hexagram_guaci: string;
  changed_hexagram_id: number | null;
  changed_hexagram_name: string | null;
  changed_hexagram_symbol: string | null;
  changed_hexagram_guaci: string | null;
  changing_lines: number[];
  changing_lines_detail: ChangingLineDetail[];
  interpretation_rule: string;
  changing_count: number;
  created_at?: string;
}

export interface ChangingLineDetail {
  position: number;
  position_name: string;
  value: number;
  yin_yang: string;
  yaoci: string;
}

export interface DressingAdvice {
  day_element: string;
  ganzhi: string;
  main_color: string;
  color_palette: string[];
  fabric_suggestion: string;
  summary: string;
}

export interface HuangLiData {
  solar_date: string;
  lunar_year: string;
  lunar_month: string;
  lunar_day: string;
  ganzhi_year: string;
  ganzhi_month: string;
  ganzhi_day: string;
  zodiac: string;
  chong: string;
  week_day: string;
  festivals: string[];
  solar_term: string;
  dressing: DressingAdvice | null;
  tips: string[];
  is_future: boolean;
}

export interface HistoryItem {
  id: string;
  question: string;
  original_hexagram_name: string;
  original_hexagram_symbol: string;
  changing_lines: number[];
  created_at: string;
}

export interface HistoryDetail {
  id: string;
  question: string;
  lines: number[];
  original_hexagram_id: number;
  original_hexagram_name: string;
  original_hexagram_symbol: string;
  original_hexagram_guaci: string;
  changed_hexagram_id: number | null;
  changed_hexagram_name: string | null;
  changed_hexagram_symbol: string | null;
  changed_hexagram_guaci: string | null;
  changing_lines: number[];
  changing_count: number;
  ai_analysis: string | null;
  created_at: string;
}

export interface HistoryResponse {
  items: HistoryItem[];
  total: number;
  page: number;
  page_size: number;
}

export interface SSEEvent {
  type: 'hexagram' | 'content' | 'done' | 'error';
  data?: DivinationResult;
  content?: string;
}

export interface AuthResponse {
  id: string;
  username: string;
  token: string;
}
