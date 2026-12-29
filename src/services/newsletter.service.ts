import { axiosApi } from "@/lib/axios";

export interface NewsletterSubscriber {
  _id: string;
  email: string;
  status: "subscribed" | "unsubscribed";
  source: string;
  subscribedAt: string;
  unsubscribedAt?: string | null;
  createdAt: string;
}

export interface NewsletterListResponse {
  success: boolean;
  items: NewsletterSubscriber[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasMore: boolean;
  };
  stats: {
    total: number;
    subscribed: number;
    unsubscribed: number;
  };
}

export const newsletterService = {
  list: async (params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
  }): Promise<NewsletterListResponse> => {
    const res = await axiosApi.get("/admin/newsletter/subscribers", { params });
    return res.data as NewsletterListResponse;
  },

  updateStatus: async (id: string, status: "subscribed" | "unsubscribed") => {
    const res = await axiosApi.patch(`/admin/newsletter/subscribers/${id}`, {
      status,
    });
    return res.data;
  },

  remove: async (id: string) => {
    const res = await axiosApi.delete(`/admin/newsletter/subscribers/${id}`);
    return res.data;
  },
};
