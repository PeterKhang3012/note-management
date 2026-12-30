FROM php:8.4-apache
WORKDIR /var/www
RUN mkdir data && chown www-data:www-data data && a2enmod proxy proxy_http proxy_wstunnel && \
    echo 'ProxyPass /live ws://live:8090/ retry=0' > /etc/apache2/conf-enabled/live.conf && \
    printf 'upload_max_filesize=10M\npost_max_size=12M\ndisplay_errors=Off\n' > /usr/local/etc/php/conf.d/memo.ini
COPY backend/ backend/
COPY frontend/ html/
RUN find backend html -name '*.php' -exec php -l {} +
