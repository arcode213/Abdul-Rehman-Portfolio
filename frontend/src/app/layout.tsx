import { Inter, Outfit, Fira_Code } from 'next/font/google';
import './globals.css';
import type { Metadata } from 'next';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { getSettings } from '@/lib/api';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const outfit = Outfit({ subsets: ['latin'], variable: '--font-outfit' });
const firaCode = Fira_Code({ subsets: ['latin'], variable: '--font-fira-code' });

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

// Translate the admin themeConfig into runtime CSS variables consumed by
// globals.css (.premium-panel glass + brand accent). This makes the admin
// color picker and glassmorphic-intensity selector actually affect the site.
function hexToRgb(hex?: string): string {
  const fallback = '139, 92, 246'; // brand violet
  if (!hex) return fallback;
  const m = hex.replace('#', '').match(/^([0-9a-f]{6})$/i) || hex.replace('#', '').match(/^([0-9a-f]{3})$/i);
  if (!m) return fallback;
  let h = m[1];
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const int = parseInt(h, 16);
  return `${(int >> 16) & 255}, ${(int >> 8) & 255}, ${int & 255}`;
}

const GLASS = {
  low: { blur: '8px', opacity: '0.5', saturate: '120%' },
  medium: { blur: '20px', opacity: '0.7', saturate: '180%' },
  high: { blur: '32px', opacity: '0.85', saturate: '200%' },
} as const;

function themeVars(settings: any): React.CSSProperties {
  const theme = settings?.themeConfig || {};
  const primary = theme.primaryColor || '#8b5cf6';
  const intensity = (theme.glassmorphicIntensity || 'medium') as keyof typeof GLASS;
  const glass = GLASS[intensity] || GLASS.medium;
  return {
    ['--brand-primary' as any]: primary,
    ['--brand-primary-rgb' as any]: hexToRgb(primary),
    ['--glass-blur' as any]: glass.blur,
    ['--glass-opacity' as any]: glass.opacity,
    ['--glass-saturate' as any]: glass.saturate,
  };
}

// SEO metadata is driven by the CMS Settings (siteMeta group) so the site
// owner can edit the browser title, description, and keywords from the admin
// panel. Fallbacks mirror the schema defaults for a first-run/empty DB.
export async function generateMetadata(): Promise<Metadata> {
  const settingsRes = await getSettings().catch(() => ({ data: {} }));
  const meta = (settingsRes.data || {}).siteMeta || {};

  const title = meta.seoTitle || 'Abdul Rehman Qureshi | AI Engineer & Full Stack Developer';
  const description =
    meta.seoDescription ||
    'Portfolio of Abdul Rehman Qureshi, showcasing premium MERN architectures and modern AI integrations built with zero operational cost.';
  const keywords =
    meta.seoKeywords && meta.seoKeywords.length > 0
      ? meta.seoKeywords
      : ['AI Engineer', 'Full Stack Developer', 'MERN Stack', 'Next.js 15', 'TypeScript', 'Gemini API'];
  const siteName = meta.brandName || 'Abdul Rehman Qureshi';

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    keywords,
    openGraph: { type: 'website', url: SITE_URL, title, description, siteName },
    twitter: { card: 'summary_large_image', title, description },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settingsRes = await getSettings().catch(() => ({ data: {} }));
  const settings = settingsRes.data || {};

  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable} ${firaCode.variable}`} style={themeVars(settings)}>
      <body className="font-sans bg-slate-950 text-slate-50 overflow-x-hidden selection:bg-cyan-500/30">
        <Navbar settings={settings} />
        <main className="min-h-screen relative flex flex-col pt-24">
          {children}
        </main>
        <Footer settings={settings} />
      </body>
    </html>
  );
}
