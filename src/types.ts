export interface User {
  id: number | string;
  name: string;
  email: string;
  password?: string;
  role: 'user' | 'admin';
  weight: number;
  height: number;
  age: number;
  health_issues: string;
  goals: string;
  is_premium: boolean;
  created_at: string;
}

export interface Competition {
  id: number | string;
  title: string;
  description: string;
  date: string;
  location: string;
  prize: string;
  image_url: string;
}

export interface PremiumPlan {
  id: number | string;
  title: string;
  description: string;
  price: number;
  image_url: string;
  file_url: string;
}

export interface Activity {
  id: number | string;
  user_id: number | string;
  steps: number;
  distance: number;
  calories: number;
  elevation: number;
  date: string;
}

export interface Tour {
  id: number | string;
  title: string;
  location: string;
  difficulty: 'Kolay' | 'Orta' | 'Zor';
  price: number;
  max_participants: number;
  current_participants: number;
  equipment: string;
  weather_preview: string;
  guide_info: string;
  guide_phone?: string;
  date: string;
  image_url: string;
  map_url?: string;
}

export interface LeaderboardEntry {
  name: string;
  total_distance: number;
  total_calories: number;
}
