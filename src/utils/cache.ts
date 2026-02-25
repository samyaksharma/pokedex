interface CacheEntry<T> {
    data: T;
    timestamp: number;
}

class ApiCache {
    private cache: Map<string, CacheEntry<unknown>> = new Map();
    private readonly TTL = 5 * 60 * 1000; // 5 minutes

    get<T>(key: string): T | null {
        const entry = this.cache.get(key);
        if (!entry) return null;

        if (Date.now() - entry.timestamp > this.TTL) {
            this.cache.delete(key);
            return null;
        }

        return entry.data as T;
    }

    set<T>(key: string, data: T): void {
        this.cache.set(key, {
            data,
            timestamp: Date.now(),
        });
    }

    clear(): void {
        this.cache.clear();
    }
}

export const apiCache = new ApiCache();

export async function fetchWithCache<T>(url: string): Promise<T> {
    const cached = apiCache.get<T>(url);
    if (cached) {
        return cached;
    }

    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    apiCache.set(url, data);
    return data;
}
