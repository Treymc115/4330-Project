import { Platform } from 'react-native';

const NATIVE_API_URL = 'http://10.0.2.2:3001';

export const API_URL = Platform.OS === 'web'
    ? '/api'
    : NATIVE_API_URL;

export const REQUEST_TIMEOUT = 60000;
export const MAX_PHOTOS = 5;
export const MAX_PHOTO_SIZE = 3 * 1024 * 1024;