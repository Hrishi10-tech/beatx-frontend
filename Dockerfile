# Builder stage
FROM node:18-alpine as builder
RUN apk update
WORKDIR /usr/src/app

COPY . .
COPY .build.env .env.production
COPY .build.env .env

# RUN npm cache clean --force
RUN npm install --save --legacy-peer-deps
RUN npm run build

# Package stage
# FROM node:18-alpine

# WORKDIR /usr/src/app

# COPY package*.json .
# RUN npm install --only=production

# COPY --from=builder /usr/src/app .

EXPOSE 3060
CMD ["npm", "start"]
