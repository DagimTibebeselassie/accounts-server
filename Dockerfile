FROM node:22-slim

WORKDIR /app

COPY --chown=node:node package.json package-lock.json ./

RUN npm ci --omit=dev

COPY --chown=node:node . .

USER node

HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
CMD node -e "fetch('http://localhost:4000/health').then(r => {if (!r.ok) process.exit(1)}).catch(() => process.exit(1))" 

EXPOSE 4000

CMD ["node", "server.js"]
