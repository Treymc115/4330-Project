
import { API_URL, REQUEST_TIMEOUT } from './config';

export async function request(path, options = {}) {

    const controller = new AbortController();

    const timeout = setTimeout(() => {
        controller.abort();
    }, REQUEST_TIMEOUT);

    try {

        const response = await fetch(
            `${API_URL}${path}`,
            {
                ...options,
                signal: controller.signal
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.error || 'Request failed'
            );
        }

        return data;

    } catch (error) {

        if (controller.signal.aborted) {
            throw new Error(
                'The request timed out. Please try again.'
            );
        }

        throw error;

    } finally {
        clearTimeout(timeout);
    }
}
