const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';

export async function fetchFromAPI(endpoint: string, options: RequestInit = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const defaultOptions: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    // Next.js specific caching options can be passed here (e.g. next: { revalidate: 3600 })
    ...options,
  };

  try {
    const response = await fetch(url, defaultOptions);
    
    // We try to parse the JSON even if the status is not ok, to get backend error messages
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.message || `API request failed with status ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error(`API Fetch Error [${endpoint}]:`, error);
    throw error;
  }
}

// --- Specific Service Fetchers ---

// Cache tags let the backend trigger on-demand revalidation (see app/api/revalidate)
// so admin edits appear on the live site immediately instead of waiting for the
// time-based ISR window to elapse.
export const CACHE_TAGS = {
  projects: 'projects',
  categories: 'categories',
  blogs: 'blogs',
  skills: 'skills',
  testimonials: 'testimonials',
  settings: 'settings',
  experiences: 'experiences',
} as const;

export async function getProjects(category?: string, featured?: boolean) {
  const params = new URLSearchParams();
  if (category) params.append('category', category);
  if (featured) params.append('featured', 'true');

  const query = params.toString() ? `?${params.toString()}` : '';
  // ISR: Revalidate every hour, or on-demand via the 'projects' tag.
  return fetchFromAPI(`/projects${query}`, { next: { revalidate: 3600, tags: [CACHE_TAGS.projects] } });
}

export async function getProjectBySlug(slug: string) {
  return fetchFromAPI(`/projects/slug/${slug}`, { next: { revalidate: 3600, tags: [CACHE_TAGS.projects] } });
}

export async function getCategories() {
  return fetchFromAPI('/projects/categories', { next: { revalidate: 86400, tags: [CACHE_TAGS.categories] } });
}

export async function getBlogs(tag?: string) {
  const params = new URLSearchParams();
  if (tag) params.append('tag', tag);

  const query = params.toString() ? `?${params.toString()}` : '';
  return fetchFromAPI(`/blogs${query}`, { next: { revalidate: 3600, tags: [CACHE_TAGS.blogs] } });
}

export async function getBlogBySlug(slug: string) {
  return fetchFromAPI(`/blogs/slug/${slug}`, { next: { revalidate: 3600, tags: [CACHE_TAGS.blogs] } });
}

export async function getSkills(category?: string, featured?: boolean) {
  const params = new URLSearchParams();
  if (category) params.append('category', category);
  if (featured) params.append('featured', 'true');

  const query = params.toString() ? `?${params.toString()}` : '';
  return fetchFromAPI(`/skills${query}`, { next: { revalidate: 86400, tags: [CACHE_TAGS.skills] } }); // Cache 24h
}

export async function getTestimonials() {
  return fetchFromAPI('/testimonials', { next: { revalidate: 3600, tags: [CACHE_TAGS.testimonials] } });
}

export async function getExperiences() {
  return fetchFromAPI('/experiences', { next: { revalidate: 86400, tags: [CACHE_TAGS.experiences] } });
}

export async function getSettings() {
  return fetchFromAPI('/settings', { next: { revalidate: 86400, tags: [CACHE_TAGS.settings] } });
}

export async function sendMessage(payload: { name: string; email: string; subject: string; messageText: string }) {
  return fetchFromAPI('/messages', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function chatWithAI(
  message: string,
  history: { role: 'user' | 'ai'; text: string }[] = []
): Promise<{ success: boolean; response: string }> {
  return fetchFromAPI('/ai/chat', {
    method: 'POST',
    body: JSON.stringify({ message, history }),
    cache: 'no-store',
  });
}
