import { Schema, model, Document } from 'mongoose';

export interface ISettings extends Document {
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
  aboutSection: {
    bio: string;
    profileImageUrl: string;
    skillsSummary: string;
  };
  contactInfo: {
    email: string;
    phone?: string;
    location?: string;
  };
  resumeUrl?: string;
  socialLinks: {
    github?: string;
    linkedin?: string;
    twitter?: string;
    youtube?: string;
  };
  themeConfig: {
    primaryColor: string; // Hex code or HSL token
    glassmorphicIntensity: 'low' | 'medium' | 'high';
  };
}

const SettingsSchema = new Schema<ISettings>(
  {
    siteMeta: {
      brandName: { type: String, default: 'Abdul Rehman Qureshi' },
      logoText: { type: String, default: 'A.Qureshi' },
      seoTitle: {
        type: String,
        default: 'Abdul Rehman Qureshi | AI Engineer & Full Stack Developer',
      },
      seoDescription: {
        type: String,
        default:
          'Portfolio of Abdul Rehman Qureshi, showcasing premium MERN architectures and modern AI integrations built with zero operational cost.',
      },
      seoKeywords: {
        type: [String],
        default: ['AI Engineer', 'Full Stack Developer', 'MERN Stack', 'Next.js 15', 'TypeScript', 'Gemini API'],
      },
      footerTagline: { type: String, default: 'Built with Next.js 15 & Gemini AI' },
    },
    heroSection: {
      title: { type: String, default: 'Hi, I am Abdul Rehman Qureshi' },
      subtitle: { type: String, default: 'AI Engineer & Full Stack Developer' },
      typewriterText: {
        type: [String],
        default: ['Building Intelligent Web Apps', 'Fine-tuning LLMs', 'Engineering Premium Portfolios'],
      },
      ctaText: { type: String, default: 'Explore Projects' },
      ctaLink: { type: String, default: '#projects' },
    },
    aboutSection: {
      bio: {
        type: String,
        default: 'I engineer robust web architectures powered by cutting-edge intelligence.',
      },
      profileImageUrl: { type: String, default: '' },
      skillsSummary: { type: String, default: 'MERN, Next.js, Python, PyTorch, LangChain, Gemini API.' },
    },
    contactInfo: {
      email: { type: String, required: true, default: 'contact@example.com' },
      phone: { type: String, default: '' },
      location: { type: String, default: 'Pakistan' },
    },
    resumeUrl: { type: String, default: '' },
    socialLinks: {
      github: { type: String, default: '' },
      linkedin: { type: String, default: '' },
      twitter: { type: String, default: '' },
      youtube: { type: String, default: '' },
    },
    themeConfig: {
      primaryColor: { type: String, default: '#22d3ee' }, // Cyan 400
      glassmorphicIntensity: {
        type: String,
        enum: ['low', 'medium', 'high'],
        default: 'medium',
      },
    },
  },
  {
    timestamps: true,
  }
);

export const Settings = model<ISettings>('Settings', SettingsSchema);
