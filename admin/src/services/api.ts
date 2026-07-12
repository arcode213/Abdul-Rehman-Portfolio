import { apiClient } from '../lib/apiClient';
import type { AdminUser } from '../store/auth';

// ─────────────────────────── Shared Types ───────────────────────────

export interface SeoMetadata {
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string[];
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
}

export interface Project {
  _id: string;
  title: string;
  slug: string;
  description: string;
  richTextContent: string;
  coverImageUrl: string;
  galleryUrls: string[];
  categories: (Category | string)[];
  techStack: string[];
  githubUrl?: string;
  liveUrl?: string;
  orderIndex: number;
  isFeatured: boolean;
  seoMetadata?: SeoMetadata;
  createdAt: string;
  updatedAt: string;
}

export type ProjectInput = Partial<
  Pick<
    Project,
    | 'title' | 'description' | 'richTextContent' | 'coverImageUrl' | 'galleryUrls'
    | 'techStack' | 'githubUrl' | 'liveUrl' | 'isFeatured' | 'seoMetadata'
  >
> & { categories?: string[] };

export interface Blog {
  _id: string;
  title: string;
  slug: string;
  summary: string;
  markdownContent: string;
  coverImageUrl: string;
  tags: string[];
  status: 'draft' | 'published';
  publishedAt?: string;
  seoMetadata?: SeoMetadata;
  createdAt: string;
  updatedAt: string;
}

export type BlogInput = Partial<
  Pick<Blog, 'title' | 'summary' | 'markdownContent' | 'coverImageUrl' | 'tags' | 'status' | 'seoMetadata'>
>;

export interface Skill {
  _id: string;
  name: string;
  proficiency: number;
  category: string;
  iconName: string;
  isFeatured: boolean;
}

export type SkillInput = Partial<Pick<Skill, 'name' | 'proficiency' | 'category' | 'iconName' | 'isFeatured'>>;

export interface Experience {
  _id: string;
  role: string;
  company: string;
  duration: string;
  description: string;
  tags: string[];
  orderIndex: number;
  createdAt: string;
  updatedAt: string;
}

export type ExperienceInput = Partial<Pick<Experience, 'role' | 'company' | 'duration' | 'description' | 'tags'>>;

export interface MediaAsset {
  _id: string;
  url: string;
  publicId: string;
  filename: string;
  folder: string;
  bytes: number;
  format: string;
  resourceType: string;
  createdAt: string;
}

export interface Testimonial {
  _id: string;
  clientName: string;
  clientRole: string;
  clientCompany: string;
  clientAvatarUrl?: string;
  testimonialText: string;
  rating: number;
  projectLink?: string;
  isApproved: boolean;
  createdAt: string;
}

export type TestimonialInput = Partial<Omit<Testimonial, '_id' | 'createdAt'>>;

export interface Message {
  _id: string;
  name: string;
  email: string;
  subject: string;
  messageText: string;
  isRead: boolean;
  aiAnalysis?: { sentiment?: string; summary?: string };
  createdAt: string;
}

export interface Settings {
  _id?: string;
  siteMeta: {
    brandName: string;
    logoText: string;
    seoTitle: string;
    seoDescription: string;
    seoKeywords: string[];
    footerTagline: string;
  };
  heroSection: {
    title: string;
    subtitle: string;
    typewriterText: string[];
    ctaText: string;
    ctaLink: string;
  };
  aboutSection: { bio: string; profileImageUrl: string; skillsSummary: string };
  contactInfo: { email: string; phone?: string; location?: string };
  resumeUrl?: string;
  socialLinks: { github?: string; linkedin?: string; twitter?: string; youtube?: string };
  themeConfig: { primaryColor: string; glassmorphicIntensity: 'low' | 'medium' | 'high' };
}

interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  message?: string;
}

// ─────────────────────────── Auth ───────────────────────────

export const authApi = {
  login: async (email: string, password: string) => {
    const { data } = await apiClient.post<{ accessToken: string; user: AdminUser }>('/auth/login', {
      email,
      password,
    });
    return data;
  },
  logout: async () => {
    await apiClient.post('/auth/logout');
  },
  me: async () => {
    const { data } = await apiClient.get<{ user: AdminUser }>('/auth/me');
    return data.user;
  },
};

// ─────────────────────────── Projects & Categories ───────────────────────────

export const projectApi = {
  list: async (): Promise<Project[]> => {
    const { data } = await apiClient.get<ApiEnvelope<Project[]>>('/projects');
    return data.data;
  },
  create: async (input: ProjectInput): Promise<Project> => {
    const { data } = await apiClient.post<ApiEnvelope<Project>>('/projects', input);
    return data.data;
  },
  update: async (id: string, input: ProjectInput): Promise<Project> => {
    const { data } = await apiClient.put<ApiEnvelope<Project>>(`/projects/${id}`, input);
    return data.data;
  },
  remove: async (id: string): Promise<void> => {
    await apiClient.delete(`/projects/${id}`);
  },
  reorder: async (orders: { id: string; orderIndex: number }[]): Promise<void> => {
    await apiClient.put('/projects/reorder', { orders });
  },
};

export const categoryApi = {
  list: async (): Promise<Category[]> => {
    const { data } = await apiClient.get<ApiEnvelope<Category[]>>('/projects/categories');
    return data.data;
  },
  create: async (input: { name: string; description?: string }): Promise<Category> => {
    const { data } = await apiClient.post<ApiEnvelope<Category>>('/projects/categories', input);
    return data.data;
  },
  update: async (id: string, input: { name?: string; description?: string }): Promise<Category> => {
    const { data } = await apiClient.put<ApiEnvelope<Category>>(`/projects/categories/${id}`, input);
    return data.data;
  },
  remove: async (id: string): Promise<void> => {
    await apiClient.delete(`/projects/categories/${id}`);
  },
};

// ─────────────────────────── Blogs ───────────────────────────

export const blogApi = {
  list: async (): Promise<Blog[]> => {
    const { data } = await apiClient.get<ApiEnvelope<Blog[]>>('/blogs', { params: { status: 'all' } });
    return data.data;
  },
  get: async (id: string): Promise<Blog> => {
    const { data } = await apiClient.get<ApiEnvelope<Blog>>(`/blogs/${id}`);
    return data.data;
  },
  create: async (input: BlogInput): Promise<Blog> => {
    const { data } = await apiClient.post<ApiEnvelope<Blog>>('/blogs', input);
    return data.data;
  },
  update: async (id: string, input: BlogInput): Promise<Blog> => {
    const { data } = await apiClient.put<ApiEnvelope<Blog>>(`/blogs/${id}`, input);
    return data.data;
  },
  remove: async (id: string): Promise<void> => {
    await apiClient.delete(`/blogs/${id}`);
  },
};

// ─────────────────────────── Skills ───────────────────────────

export const skillApi = {
  list: async (): Promise<Skill[]> => {
    const { data } = await apiClient.get<ApiEnvelope<Skill[]>>('/skills');
    return data.data;
  },
  create: async (input: SkillInput): Promise<Skill> => {
    const { data } = await apiClient.post<ApiEnvelope<Skill>>('/skills', input);
    return data.data;
  },
  update: async (id: string, input: SkillInput): Promise<Skill> => {
    const { data } = await apiClient.put<ApiEnvelope<Skill>>(`/skills/${id}`, input);
    return data.data;
  },
  remove: async (id: string): Promise<void> => {
    await apiClient.delete(`/skills/${id}`);
  },
};

// ─────────────────────────── Experience ───────────────────────────

export const experienceApi = {
  list: async (): Promise<Experience[]> => {
    const { data } = await apiClient.get<ApiEnvelope<Experience[]>>('/experiences');
    return data.data;
  },
  create: async (input: ExperienceInput): Promise<Experience> => {
    const { data } = await apiClient.post<ApiEnvelope<Experience>>('/experiences', input);
    return data.data;
  },
  update: async (id: string, input: ExperienceInput): Promise<Experience> => {
    const { data } = await apiClient.put<ApiEnvelope<Experience>>(`/experiences/${id}`, input);
    return data.data;
  },
  remove: async (id: string): Promise<void> => {
    await apiClient.delete(`/experiences/${id}`);
  },
  reorder: async (orders: { id: string; orderIndex: number }[]): Promise<void> => {
    await apiClient.put('/experiences/reorder', { orders });
  },
};

// ─────────────────────────── Testimonials ───────────────────────────

export const testimonialApi = {
  list: async (): Promise<Testimonial[]> => {
    const { data } = await apiClient.get<ApiEnvelope<Testimonial[]>>('/testimonials/all');
    return data.data;
  },
  create: async (input: TestimonialInput): Promise<Testimonial> => {
    const { data } = await apiClient.post<ApiEnvelope<Testimonial>>('/testimonials', input);
    return data.data;
  },
  update: async (id: string, input: TestimonialInput): Promise<Testimonial> => {
    const { data } = await apiClient.put<ApiEnvelope<Testimonial>>(`/testimonials/${id}`, input);
    return data.data;
  },
  remove: async (id: string): Promise<void> => {
    await apiClient.delete(`/testimonials/${id}`);
  },
};

// ─────────────────────────── Messages ───────────────────────────

export const messageApi = {
  list: async (): Promise<Message[]> => {
    const { data } = await apiClient.get<ApiEnvelope<Message[]>>('/messages');
    return data.data;
  },
  markRead: async (id: string, isRead: boolean): Promise<Message> => {
    const { data } = await apiClient.put<ApiEnvelope<Message>>(`/messages/${id}/read`, { isRead });
    return data.data;
  },
  remove: async (id: string): Promise<void> => {
    await apiClient.delete(`/messages/${id}`);
  },
};

// ─────────────────────────── Settings ───────────────────────────

export const settingsApi = {
  get: async (): Promise<Settings> => {
    const { data } = await apiClient.get<ApiEnvelope<Settings>>('/settings');
    return data.data;
  },
  update: async (input: Partial<Settings>): Promise<Settings> => {
    const { data } = await apiClient.put<ApiEnvelope<Settings>>('/settings', input);
    return data.data;
  },
};

// ─────────────────────────── Media (Cloudinary signed upload) ───────────────────────────

interface CloudinarySignature {
  signature: string;
  timestamp: number;
  folder: string;
  apiKey: string;
  cloudName: string;
}

export const mediaApi = {
  getSignature: async (folder = 'portfolio'): Promise<CloudinarySignature> => {
    const { data } = await apiClient.post<CloudinarySignature & { success: boolean }>('/media/signature', {
      folder,
    });
    return data;
  },

  /**
   * Upload a file directly to Cloudinary using a backend-generated signature.
   * Returns Cloudinary's raw response (secure_url, public_id, bytes, …). This
   * step never touches our database, so it succeeds independently of the
   * Media-library persistence layer.
   */
  cloudinaryUpload: async (file: File, folder = 'portfolio') => {
    const sig = await mediaApi.getSignature(folder);

    const form = new FormData();
    form.append('file', file);
    form.append('api_key', sig.apiKey);
    form.append('timestamp', String(sig.timestamp));
    form.append('signature', sig.signature);
    form.append('folder', sig.folder);

    const res = await fetch(`https://api.cloudinary.com/v1_1/${sig.cloudName}/auto/upload`, {
      method: 'POST',
      body: form,
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err?.error?.message || 'Cloudinary upload failed');
    }

    const json = await res.json();
    return { json, folder: sig.folder };
  },

  /** Persist a Cloudinary asset record in the backend Media library. */
  register: async (json: any, folder: string, fallbackName: string): Promise<MediaAsset> => {
    const { data } = await apiClient.post<ApiEnvelope<MediaAsset>>('/media', {
      url: json.secure_url,
      publicId: json.public_id,
      filename: json.original_filename || fallbackName,
      folder,
      bytes: json.bytes || 0,
      format: json.format || '',
      resourceType: json.resource_type || 'image',
    });
    return data.data;
  },

  /**
   * Upload for form fields (project cover, blog cover, media library, etc.).
   * Uploads to Cloudinary and returns the CDN URL. Library cataloging is
   * BEST-EFFORT: a persistence failure (DB down, route missing, etc.) is logged
   * but never fails the upload — the image URL is still returned so the form works.
   */
  upload: async (file: File, folder = 'portfolio'): Promise<string> => {
    const { json, folder: uploadedFolder } = await mediaApi.cloudinaryUpload(file, folder);
    try {
      await mediaApi.register(json, uploadedFolder, file.name);
    } catch (err) {
      console.warn('Media library registration failed (image was still uploaded to Cloudinary):', err);
    }
    return json.secure_url as string;
  },

  list: async (): Promise<MediaAsset[]> => {
    const { data } = await apiClient.get<ApiEnvelope<MediaAsset[]>>('/media');
    return data.data;
  },

  remove: async (id: string): Promise<void> => {
    await apiClient.delete(`/media/${id}`);
  },
};
