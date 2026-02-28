import { create } from "zustand";
import axiosInstance from "../api/axiosInstance";

export interface TestimonialDetails {
    _id: string;
    title: string;
    reviewerName: string;
    image: string;
    ratings: string;
    reviews: string;
    status: string;
}

interface TestimonialState {
    testimonials: TestimonialDetails[];
    error: string | null;
    loading: boolean;
    fetchTestimonial: () => Promise<void>;
}

export const useTestimonialStore = create<TestimonialState>((set) => ({
    testimonials: [],
    loading: false,
    error: null,
    fetchTestimonial: async () => {
        set({ loading: true, error: null })
        try {
            const res = await axiosInstance.get('/review?status=approved');
            // Backend might return raw data or data.data depending on axiosInstance interceptors and specific API
            const testimonialData = res?.data?.data?.data || res?.data?.data || res?.data || [];

            if (Array.isArray(testimonialData)) {
                set({ testimonials: testimonialData, loading: false });
            } else {
                set({ error: 'Failed to fetch testimonials', loading: false });
            }
        } catch (error: any) {
            set({ error: error.message || 'Failed to fetch testimonials', loading: false });
        }
    }
}));
