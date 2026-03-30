import Constants from 'expo-constants';

// Priorité : variable Expo > valeur par défaut
const extra = Constants.expoConfig?.extra ?? {};

export const Config = {
  API_BASE_URL: (extra.apiBaseUrl as string) || 'http://192.168.1.180:8001',
  APP_NAME: 'EDUNOTE',
  APP_VERSION: '1.0.0',
};
