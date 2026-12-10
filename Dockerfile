FROM node:24-alpine
WORKDIR /srv/workbench
COPY --chown=node:node . .
RUN npm install --omit=dev --ignore-scripts && node build.mjs && mkdir -p /data && chown node:node /data
USER node
ENV RENOVATION_HOST=0.0.0.0 RENOVATION_PORT=4173 RENOVATION_DB=/data/renovation.sqlite
EXPOSE 4173
CMD ["node","server.mjs"]
