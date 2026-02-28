import AsyncStorage from '@react-native-async-storage/async-storage';
import axiosInstance from './axiosInstance';

export const authService = {
    getMe: async () => {
        const response = await axiosInstance.get('/site/auth/me');
        return response.data;
    },
    register: async (data: any) => {
        const response = await axiosInstance.post('/site/auth/register', data);
        return response.data;
    },
    forgotPassword: async (email: string) => {
        const response = await axiosInstance.post('/site/auth/forgot-password', { email });
        return response.data;
    },
    resetPassword: async (token: string, password: string) => {
        const response = await axiosInstance.post('/site/auth/reset-password', { token, password });
        return response.data;
    },

    login: async (data: any) => {
        const response = await axiosInstance.post('/site/auth/login', data);
        return response.data;
    },
    updateProfile: async (data: any) => {
        // Check if we are uploading any files
        const hasFiles = data.avatar || data.cover;

        if (!hasFiles) {
            // Send as JSON if no files
            const response = await axiosInstance.patch('/site/auth/update-profile', data);
            return response.data;
        }

        // Send as FormData if files are present
        const formData = new FormData();
        Object.keys(data).forEach(key => {
            if (data[key] !== undefined && data[key] !== null) {
                // For files, we need special handling if they are objects
                if ((key === 'avatar' || key === 'cover') && typeof data[key] === 'object' && data[key].uri) {
                    formData.append(key, data[key]);
                } else {
                    formData.append(key, data[key]);
                }
            }
        });

        const response = await axiosInstance.patch('/site/auth/update-profile', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    logout: async () => {
        await AsyncStorage.removeItem('token');
    }
}