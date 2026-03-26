FROM node:lts-alpine

WORKDIR /app

RUN apk add --upgrade --no-cache python3 make g++ git

# Clone Ultraviolet-App
RUN git clone --depth 1 https://github.com/titaniumnetwork-dev/Ultraviolet-App.git .

RUN npm install --global corepack@latest
RUN corepack install
RUN pnpm install

# Replace the start page with our custom one
COPY public/index.html /app/public/index.html
COPY public/index.js /app/public/index.js

EXPOSE 8080

ENTRYPOINT [ "node" ]
CMD ["src/index.js"]
