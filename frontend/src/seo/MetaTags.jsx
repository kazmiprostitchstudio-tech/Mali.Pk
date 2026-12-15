import React from 'react';

const MetaTags = ({ title, description, type = 'website', images = [] }) => (
  <head>
    <meta charSet="UTF-8" />
    <meta
      name="viewport"
      content="width=device-width, initial-scale=1.0"
    />
    <meta
      property="og:title"
      content={title}
    />
    <meta
      property="og:description"
      content={description}
    />
    <meta
      property="og:type"
      content={type}
    />
    <meta
      property="og:url"
      content={window?.location?.origin || ''}
    />
    {images.length > 0 && images.map((img, i) => (
      <meta
        key={i}
        property="og:image"
        content={img}
      />
    ))}
    <meta
      property="twitter:card"
      content="summary_large_image"
    />
    <meta
      property="twitter:title"
      content={title}
    />
    <meta
      property="twitter:description"
      content={description}
    />
    <title>{title} | Mali.pk</title>

    {/* JSON-LD Schema */}
    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "name": "Mali.pk",
      "description": "Pakistan's premier platform connecting gardeners, plant doctors, and plant enthusiasts",
      "url": "https://malipk.com",
      "logo": "https://malipk.com/logo.png"
    }
    </script>
  </head>
);

export default MetaTags;
