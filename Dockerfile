# Static landing page served by nginx. No build step: the site is plain
# HTML, CSS, JS, and JSON, copied straight in.
FROM nginx:alpine

# What Alpine fixed since the base was built.
RUN apk upgrade --no-cache

COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html styles.css app.js architecture.svg favicon.svg favicon.ico \
     apple-touch-icon.png icon-192.png icon-512.png og-image.png \
     manifest.webmanifest robots.txt sitemap.xml /usr/share/nginx/html/
COPY i18n/ /usr/share/nginx/html/i18n/
COPY img/ /usr/share/nginx/html/img/

EXPOSE 80
