import { create } from 'zustand';
import axiosInstance from '../api/axiosInstance';
import { getImageUrl } from '../utils/imageHelper';

interface SlideData {
    image: string;
    title: string;
    subtitle: string;
    buttonName?: string;
    buttonUrl?: string;
}

interface SliderState {
    slides: SlideData[];
    loading: boolean;
    error: string | null;
    fetchActiveSlides: () => Promise<void>;
}

export const useSliderStore = create<SliderState>((set) => ({
    slides: [],
    loading: false,
    error: null,

    fetchActiveSlides: async () => {
        set({ loading: true, error: null });
        try {
            const res = await axiosInstance.get('/site/slider?status=active');
            const sliderData = res.data?.data?.data || res.data?.data || [];

            if (Array.isArray(sliderData)) {
                const fetchedSlides = sliderData.map((s: any) => ({
                    image: getImageUrl(s.image),
                    title: s.title || '',
                    subtitle: s.description || '',
                    buttonName: s.buttonName || "View Rooms",
                    buttonUrl: s.buttonUrl || "/rooms"
                }));
                set({ slides: fetchedSlides, loading: false });
            } else {
                set({ slides: [], loading: false });
            }
        } catch (error: any) {
            set({ error: error.message || 'Failed to fetch slides', loading: false });
        }
    },
}));
