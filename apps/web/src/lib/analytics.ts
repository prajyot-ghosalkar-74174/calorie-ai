import posthog from 'posthog-js';

export function initAnalytics() {
  posthog.init(import.meta.env.VITE_POSTHOG_KEY, {
    api_host: import.meta.env.VITE_POSTHOG_HOST,
  });
}

export const track = (event: string, props?: Record<string, any>) => {
  posthog.capture(event, props);
};
