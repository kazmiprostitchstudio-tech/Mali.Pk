import React from 'react';

const pages = [
  { name: 'Home', url: '/' },
  { name: 'About', url: '/about' },
  { name: 'Services', url: '/services' },
  { name: 'Marketplace', url: '/marketplace' },
  { name: 'Community', url: '/community' },
  { name: 'Plant Doctors', url: '/plant-doctors' },
  { name: 'Find a Gardener', url: '/find-a-gardener' },
  { name: 'Contact', url: '/contact' },
  { name: 'Login', url: '/login' },
  { name: 'Signup', url: '/signup' },
];

const Sitemap = () => (
  <html xmlns="http://www.w3.org/1999/xhtml" lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>Mali.pk - Sitemap</title>
    </head>
    <body>
      <ul>
        {pages.map((page) => (
          <li key={page.name}>
            <a href={page.url} style={{ fontSize: '1.2rem', lineHeight: '2' }}>
              {page.name}
            </a>
          </li>
        ))}
      </ul>
    </body>
  </html>
);

export default Sitemap;
