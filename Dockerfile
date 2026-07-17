FROM node:22-alpine AS dependencies
WORKDIR /app
COPY package*.json ./
RUN npm install

FROM dependencies AS verify
COPY . .
RUN npm run lint
RUN npm test
RUN npm run build

FROM nginx:1.27-alpine AS production
COPY --from=verify /app/dist /usr/share/nginx/html
EXPOSE 80
