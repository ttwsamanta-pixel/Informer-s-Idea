import Link from 'next/link';
import {
  ArrowRight,
  Search,
  Zap,
  ShieldCheck,
  Infinity,
  LayoutGrid,
  QrCode,
  Monitor,
  Check,
  Image as ImageIcon,
  FileText,
  Scan,
  ArrowUpRight,
  Clock,
} from 'lucide-react';
import { HomeBanner, HomeToolStrip } from '@/components/layout/home-sliders';
import './home-theme.css';
import { ToolIcon } from '@/components/ui/icon';
import { ToolCard, RecentTools } from '@/components/tools/directory';
import {
  catalog,
  blog,
  pageSEO,
  contentPage,
  settings,
} from '@/server/content';
export async function generateMetadata() {
  return pageSEO('/', { alternates: { canonical: '/' } });
}
export default async function Home() {
  const { tools, categories } = await catalog();
  const articles = await blog();
  const page = await contentPage('');
  const branding = await settings();
  const homeBannerImages = Array.isArray(branding.homeBannerImages)
    ? branding.homeBannerImages.filter(
        (image): image is string => typeof image === 'string' && Boolean(image),
      )
    : [];
  return (
    <div className="home-theme">
      <section className="hero home-hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="hero-badge">
              <span />
              100% Free <b>·</b> Fast <b>·</b> Secure <b>·</b> No Registration
            </span>
            {page?.title ? (
              <h1>{page.title}</h1>
            ) : (
              <h1>
                All Your Online Tools
                <br />
                in <em>One Place.</em>
              </h1>
            )}
            {page?.description ? (
              <p>{page.description}</p>
            ) : (
              <p>
                Edit images, work with PDFs, create passport photos,
                <br className="desktop-break" /> and more — directly in your
                browser.
                <br />
                <span>No uploads. No hassle. Just get things done.</span>
              </p>
            )}
            <form action="/all-tools" className="hero-search">
              <Search size={21} />
              <input
                name="q"
                aria-label="Search tools"
                placeholder="Search tools… (e.g. compress image, PDF to JPG)"
              />
              <button
                className="button primary"
                type="submit"
                aria-label="Search tools"
              >
                <span>Search</span>
                <ArrowRight size={18} />
              </button>
            </form>
            <div className="popular-chips">
              <span>Popular:</span>
              {['compress-image', 'resize-image', 'pdf-to-jpg', 'merge-pdf']
                .filter((s) => tools.some((t) => t.slug === s))
                .map((s) => (
                  <Link key={s} href={'/tools/' + s}>
                    {tools.find((t) => t.slug === s)!.name}
                  </Link>
                ))}
            </div>
          </div>
          <HomeBanner images={homeBannerImages} />
        </div>
        <ul className="container home-hero-benefits" aria-label="Tool benefits">
          {[
            {
              Icon: LayoutGrid,
              title: tools.length >= 50 ? '50+' : String(tools.length),
              description: 'Online Tools',
            },
            { Icon: Zap, title: '100% Free', description: 'Always' },
            {
              Icon: ShieldCheck,
              title: 'Secure & Private',
              description: 'Files stay on your device',
            },
            {
              Icon: Infinity,
              title: 'Unlimited Use',
              description: 'No registration',
            },
            {
              Icon: Monitor,
              title: 'All Devices',
              description: 'Desktop, tablet, mobile',
            },
          ].map(({ Icon, title, description }) => (
            <li key={title}>
              <Icon aria-hidden="true" />
              <div>
                <strong>{title}</strong>
                <small>{description}</small>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <HomeToolStrip
        tools={tools.map(({ slug, name, icon }) => ({ slug, name, icon }))}
      />
      {page?.content && (
        <section
          className="container prose"
          dangerouslySetInnerHTML={{ __html: page.content }}
        />
      )}
      <section className="section container categories-section">
        <div className="center-heading">
          <span className="eyebrow">A TOOL FOR EVERY TASK</span>
          <h2>What would you like to do today?</h2>
          <p>Find your shortcut to a more productive day.</p>
        </div>
        <div className="category-grid">
          {categories.map((c) => (
            <Link href={'/' + c.slug} className="category-card" key={c.id}>
              <span className={'tile-icon ' + c.color}>
                <ToolIcon name={c.icon} size={27} />
              </span>
              <div>
                <h3>{c.name}</h3>
                <p>{c.description}</p>
              </div>
              <span className="count-badge">
                {tools.filter((t) => t.category === c.id).length}{' '}
                {tools.filter((t) => t.category === c.id).length === 1
                  ? 'Tool'
                  : 'Tools'}
              </span>
              <ArrowRight size={17} className="category-arrow" />
            </Link>
          ))}
        </div>
      </section>
      <section className="container">
        <div className="home-work">
          <div className="home-work-art" aria-hidden="true">
            <span className="home-work-tile">
              <ImageIcon />
            </span>
            <div className="home-work-laptop">
              <div>
                {branding.logo ? (
                  <img src={String(branding.logo)} alt="" loading="lazy" />
                ) : (
                  <strong>
                    Informer&rsquo;s <em>Idea</em>
                  </strong>
                )}
              </div>
            </div>
            <span className="home-work-tile">
              <QrCode />
            </span>
          </div>
          <div>
            <h2>
              Make Your Work Easier <span>With Informer&rsquo;s Idea</span>
            </h2>
            <Link href="/all-tools" className="text-link">
              Explore All Tools <ArrowRight size={17} />
            </Link>
          </div>
          <ul>
            {[
              'Simple & easy to use',
              'No registration needed',
              '100% free & secure',
            ].map((item) => (
              <li key={item}>
                <Check size={18} />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="section container">
        <div className="section-heading">
          <div>
            <span className="eyebrow">THE EVERYDAY FAVORITES</span>
            <h2>Small tools. Big time-savers.</h2>
            <p>Our most-loved tools, ready when you are.</p>
          </div>
          <Link className="text-link" href="/all-tools">
            Browse all tools <ArrowRight size={17} />
          </Link>
        </div>
        <div className="tool-grid home-popular-grid">
          {tools
            .filter((t) => t.popular)
            .map((t) => (
              <ToolCard tool={t} key={t.slug} />
            ))}
        </div>
      </section>
      <RecentTools />
      <section className="blog-section">
        <div className="section container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">LEARN SOMETHING USEFUL</span>
              <h2>A little know-how goes a long way.</h2>
              <p>Simple guides to help you get more out of your tools.</p>
            </div>
            <Link href="/blog" className="button secondary">
              View all posts <ArrowUpRight size={16} />
            </Link>
          </div>
          <div className="blog-grid">
            {articles.map((a, i) => (
              <Link href={'/blog/' + a.slug} className="blog-card" key={a.slug}>
                <div className={'blog-cover cover-' + i}>
                  <span>{a.category}</span>
                  {a.featuredImage ? (
                    <img src={a.featuredImage} alt="" loading="lazy" />
                  ) : i === 0 ? (
                    <>
                      <ImageIcon size={72} />
                      <ArrowRight size={25} />
                      <ImageIcon size={49} />
                    </>
                  ) : i === 1 ? (
                    <>
                      <FileText size={61} />
                      <span className="cover-plus">+</span>
                      <FileText size={61} />
                      <ArrowRight size={24} />
                      <FileText size={70} />
                    </>
                  ) : (
                    <>
                      <Scan size={62} />
                      <div className="portrait-placeholder">
                        ID
                        <br />
                        <small>35 × 45 mm</small>
                      </div>
                    </>
                  )}
                </div>
                <div className="blog-copy">
                  <h3>{a.title}</h3>
                  <p>{a.description}</p>
                  <span>
                    <Clock size={13} />
                    {a.minutes} min read <ArrowUpRight size={16} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
