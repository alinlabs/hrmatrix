import React, { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { CANONICAL_ORIGIN, resolveRouteSeo } from '../../data/seo-routes';

export const RouteSEO: React.FC = () => {
  const location = useLocation();

  useLayoutEffect(() => {
    const seo = resolveRouteSeo(location.pathname, location.search);

    document.title = seo.title;

    const setMetaTag = (selector: string, attrName: string, attrValue: string, content: string) => {
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attrName, attrValue);
        document.head.appendChild(el);
      }
      if (el.getAttribute('content') !== content) {
        el.setAttribute('content', content);
      }
    };

    const setLinkTag = (selector: string, rel: string, href: string, extraAttrs?: Record<string, string>) => {
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement('link');
        el.setAttribute('rel', rel);
        if (extraAttrs) {
          Object.entries(extraAttrs).forEach(([k, v]) => el!.setAttribute(k, v));
        }
        document.head.appendChild(el);
      }
      if (el.getAttribute('href') !== href) {
        el.setAttribute('href', href);
      }
    };

    setMetaTag('meta[name="description"]', 'name', 'description', seo.description);
    setMetaTag('meta[name="title"]', 'name', 'title', seo.title);
    setMetaTag('meta[name="keywords"]', 'name', 'keywords', seo.keywords);
    setMetaTag('meta[name="robots"]', 'name', 'robots', seo.robots);
    setMetaTag('meta[name="googlebot"]', 'name', 'googlebot', seo.robots);
    setMetaTag('meta[name="bingbot"]', 'name', 'bingbot', seo.robots);

    setMetaTag('meta[name="author"]', 'name', 'author', 'Alvareza Hilka Pratama');
    setMetaTag('meta[name="creator"]', 'name', 'creator', 'Alvareza Hilka Pratama');
    setMetaTag('meta[name="publisher"]', 'name', 'publisher', 'HRMatrix Indonesia - Alvareza Hilka Pratama');
    setMetaTag('meta[name="developer"]', 'name', 'developer', 'Alvareza Hilka Pratama');
    setMetaTag('meta[name="DC.creator"]', 'name', 'DC.creator', 'Alvareza Hilka Pratama');
    setMetaTag('meta[name="DC.contributor"]', 'name', 'DC.contributor', 'Alvareza Hilka Pratama');
    setMetaTag('meta[name="DC.publisher"]', 'name', 'DC.publisher', 'HRMatrix Indonesia');

    // Always point canonical, hreflang, og:url, and twitter:url to normalized canonical origin & path
    setLinkTag('link[rel="canonical"]', 'canonical', seo.canonicalUrl);
    setLinkTag('link[rel="alternate"][hreflang="id"]', 'alternate', seo.canonicalUrl, { hreflang: 'id' });
    setLinkTag('link[rel="alternate"][hreflang="x-default"]', 'alternate', seo.canonicalUrl, {
      hreflang: 'x-default',
    });

    const sharedMetaImage = `${CANONICAL_ORIGIN}/gambar/metatag.webp`;

    setMetaTag('meta[property="og:title"]', 'property', 'og:title', seo.title);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', seo.description);
    setMetaTag('meta[property="og:url"]', 'property', 'og:url', seo.canonicalUrl);
    setMetaTag('meta[property="og:image"]', 'property', 'og:image', sharedMetaImage);

    setMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', seo.title);
    setMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', seo.description);
    setMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', sharedMetaImage);
    setMetaTag('meta[name="twitter:url"]', 'name', 'twitter:url', seo.canonicalUrl);

    // Dynamic JSON-LD Injection
    let structuredDataScript = document.getElementById('dynamic-json-ld');
    if (!structuredDataScript) {
      structuredDataScript = document.createElement('script');
      structuredDataScript.setAttribute('type', 'application/ld+json');
      structuredDataScript.setAttribute('id', 'dynamic-json-ld');
      document.head.appendChild(structuredDataScript);
    }

    const creatorPersonSchema = {
      '@type': 'Person',
      '@id': `${CANONICAL_ORIGIN}/#creator`,
      name: 'Alvareza Hilka Pratama',
      alternateName: ['Alvareza Hilka', 'Alvareza H. Pratama', 'Alvareza HP'],
      jobTitle: 'Founder, Creator & Lead Software Architect',
      description:
        'Pendiri, pencipta, dan arsitek pengembang sistem HRMatrix Indonesia (Aplikasi HRIS, Payroll PPh 21 TER, KPI, ATS, Legal Ketenagakerjaan, dan General Affair terpadu)',
      nationality: {
        '@type': 'Country',
        name: 'Indonesia',
      },
      url: `${CANONICAL_ORIGIN}/tentang`,
      mainEntityOfPage: `${CANONICAL_ORIGIN}/tentang`,
      worksFor: {
        '@type': 'Organization',
        name: 'HRMatrix Indonesia',
        url: `${CANONICAL_ORIGIN}/`,
      },
    };

    const breadcrumbList = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Beranda',
          item: `${CANONICAL_ORIGIN}/`,
        },
        seo.canonicalPath !== '/' && seo.isKnownRoute
          ? {
              '@type': 'ListItem',
              position: 2,
              name: seo.heading,
              item: seo.canonicalUrl,
            }
          : null,
      ].filter(Boolean),
    };

    let additionalSchema: Record<string, unknown> | null = null;
    if (seo.canonicalPath === '/faq') {
      additionalSchema = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'Apakah HRMatrix gratis digunakan?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Ya, HRMatrix 100% gratis, berjalan offline (local-first) menggunakan teknologi PWA dan browser IndexedDB Anda.',
            },
          },
          {
            '@type': 'Question',
            name: 'Bagaimana cara hitung PPh 21 TER di aplikasi ini?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Sistem kami secara otomatis mendeteksi PTKP karyawan dan mencocokkannya dengan tabel TER (Kategori A, B, C) sesuai aturan pemerintah terbaru.',
            },
          },
        ],
      };
    } else if (seo.canonicalPath === '/ebook') {
      additionalSchema = {
        '@context': 'https://schema.org',
        '@type': 'Book',
        name: 'Panduan Praktis HR Indonesia',
        author: {
          '@type': 'Person',
          name: 'Alvareza Hilka Pratama',
        },
        publisher: {
          '@type': 'Organization',
          name: 'HRMatrix Indonesia',
        },
        url: seo.canonicalUrl,
      };
    } else if (seo.canonicalPath === '/tentang') {
      additionalSchema = {
        '@context': 'https://schema.org',
        '@type': 'AboutPage',
        name: 'Tentang HRMatrix Indonesia',
        description:
          'Profil sistem HRMatrix Indonesia yang dirancang dan diciptakan oleh Alvareza Hilka Pratama.',
        url: seo.canonicalUrl,
        creator: creatorPersonSchema,
        mainEntity: creatorPersonSchema,
      };
    } else if (seo.canonicalPath === '/login' || seo.canonicalPath === '/daftar') {
      additionalSchema = {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name:
          seo.canonicalPath === '/login'
            ? 'Masuk ke Workspace HRMatrix Indonesia'
            : 'Daftar Profil Perusahaan HRMatrix Indonesia',
        description: seo.description,
        url: seo.canonicalUrl,
        inLanguage: 'id-ID',
      };
    }

    const schemasToInject = additionalSchema
      ? [breadcrumbList, creatorPersonSchema, additionalSchema]
      : [breadcrumbList, creatorPersonSchema];
    const nextJsonLd = JSON.stringify(schemasToInject);
    if (structuredDataScript.textContent !== nextJsonLd) {
      structuredDataScript.textContent = nextJsonLd;
    }

    if (typeof window !== 'undefined' && typeof (window as any).gtag === 'function') {
      (window as any).gtag('config', 'G-HS3VBZ330E', {
        page_title: seo.title,
        page_path: seo.canonicalPath + location.search,
        page_location: seo.canonicalUrl,
      });
    }
  }, [location.pathname, location.search]);

  return null;
};
