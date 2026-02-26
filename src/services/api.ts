import { User, Activity, Tour, LeaderboardEntry, Competition, PremiumPlan } from "../types";

const API_BASE = "/api";

export const api = {
  getUser: (id: number | string): Promise<User> => 
    fetch(`${API_BASE}/user/${id}`).then(res => res.json()),
  
  updateHealth: (id: number | string, data: Partial<User>) =>
    fetch(`${API_BASE}/user/${id}/health`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(res => res.json()),

  getActivities: (userId: number | string): Promise<Activity[]> =>
    fetch(`${API_BASE}/activities/${userId}`).then(res => res.json()),

  logActivity: (data: { userId: number | string; steps: number; distance: number; calories: number; elevation: number }) =>
    fetch(`${API_BASE}/activities`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(res => res.json()),

  getTours: (): Promise<Tour[]> =>
    fetch(`${API_BASE}/tours`).then(res => res.json()),

  bookTour: (userId: number | string, tourId: number | string) =>
    fetch(`${API_BASE}/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, tour_id: tourId })
    }).then(res => res.json()),

  getUserBookings: (userId: number | string): Promise<any[]> =>
    fetch(`${API_BASE}/bookings/${userId}`).then(res => res.json()),

  getCompetitions: (): Promise<Competition[]> =>
    fetch(`${API_BASE}/competitions`).then(res => res.json()),

  getPremiumPlans: (): Promise<PremiumPlan[]> =>
    fetch(`${API_BASE}/premium-plans`).then(res => res.json()),

  login: (data: any) =>
    fetch(`${API_BASE}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(res => {
      if (!res.ok) throw new Error("Giriş uğursuz oldu");
      return res.json();
    }),

  sendOtp: (data: { email: string; password: any }) =>
    fetch(`${API_BASE}/auth/send-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(res => res.json()),

  verifyOtp: (data: { email: string; code: string }) =>
    fetch(`${API_BASE}/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(res => {
      if (!res.ok) throw new Error("Təsdiq kodu yanlışdır");
      return res.json();
    }),

  adminAddTour: (data: any) =>
    fetch(`${API_BASE}/admin/tours`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(res => res.json()),

  adminAddCompetition: (data: any) =>
    fetch(`${API_BASE}/admin/competitions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(res => res.json()),

  adminAddPremiumPlan: (data: any) =>
    fetch(`${API_BASE}/admin/premium-plans`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(res => res.json()),

  adminDeleteTour: (id: number | string) =>
    fetch(`${API_BASE}/admin/tours/${id}`, { method: 'DELETE' }).then(res => res.json()),

  adminDeleteCompetition: (id: number | string) =>
    fetch(`${API_BASE}/admin/competitions/${id}`, { method: 'DELETE' }).then(res => res.json()),

  adminDeletePremiumPlan: (id: number | string) =>
    fetch(`${API_BASE}/admin/premium-plans/${id}`, { method: 'DELETE' }).then(res => res.json()),

  adminGetUsers: (): Promise<User[]> =>
    fetch(`${API_BASE}/admin/users`).then(res => res.json()),

  adminUpdateUser: (id: number | string, data: any) =>
    fetch(`${API_BASE}/admin/users/${id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(res => res.json()),

  adminDeleteUser: (id: number | string) =>
    fetch(`${API_BASE}/admin/users/${id}`, { method: 'DELETE' }).then(res => res.json()),

  adminUpdateTour: (id: number | string, data: any) =>
    fetch(`${API_BASE}/admin/tours/${id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(res => res.json()),

  adminUpdateCompetition: (id: number | string, data: any) =>
    fetch(`${API_BASE}/admin/competitions/${id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(res => res.json()),

  adminGetPromoCodes: () =>
    fetch(`${API_BASE}/admin/promo-codes`).then(res => res.json()),

  adminAddPromoCode: (data: any) =>
    fetch(`${API_BASE}/admin/promo-codes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(res => res.json()),

  adminDeletePromoCode: (id: number | string) =>
    fetch(`${API_BASE}/admin/promo-codes/${id}`, { method: 'DELETE' }).then(res => res.json()),

  adminGetCampaigns: () =>
    fetch(`${API_BASE}/admin/campaigns`).then(res => res.json()),

  adminAddCampaign: (data: any) =>
    fetch(`${API_BASE}/admin/campaigns`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(res => res.json()),

  adminDeleteCampaign: (id: number | string) =>
    fetch(`${API_BASE}/admin/campaigns/${id}`, { method: 'DELETE' }).then(res => res.json()),

  uploadFile: (file: File): Promise<{ url: string }> => {
    const formData = new FormData();
    formData.append('file', file);
    return fetch(`${API_BASE}/upload`, {
      method: 'POST',
      body: formData,
    }).then(res => res.json());
  },

  getLeaderboard: (): Promise<LeaderboardEntry[]> =>
    fetch(`${API_BASE}/leaderboard`).then(res => res.json()),

  getTrainingPlans: (userId: number | string): Promise<any[]> =>
    fetch(`${API_BASE}/training-plans/${userId}`).then(res => res.json()),

  saveTrainingPlan: (data: any) =>
    fetch(`${API_BASE}/training-plans`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(res => res.json()),
};
