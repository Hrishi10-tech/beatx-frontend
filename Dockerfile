# Builder stage
FROM node:18-alpine as builder
RUN apk update
WORKDIR /usr/src/app

COPY . .
COPY .build.env .env.production
COPY .build.env .env

RUN npm install
RUN npm run build

# Package stage
FROM node:18-alpine

WORKDIR /usr/src/app

COPY package*.json .

COPY --from=builder /usr/src/app/build ./build/
COPY --from=builder /usr/src/app/public ./public/
COPY --from=builder /usr/src/app/index.html ./index.html
COPY --from=builder /usr/src/app/.env ./.env
RUN ls build/assets | grep '.css'
RUN npm install --only=production
RUN npm install vite@5.4.10
RUN npm install serve

EXPOSE 3060
CMD ["npx", "serve", "-s", "build", "-l", "3060"]