FROM node:22-alpine AS build
WORKDIR /web
RUN npm install react@19.2.4 react-dom@19.2.4 esbuild@0.25.12
COPY app.jsx .
RUN ./node_modules/.bin/esbuild app.jsx --bundle --minify --outfile=app.js
FROM nginx:alpine
COPY default.conf /etc/nginx/conf.d/default.conf
COPY index.html /usr/share/nginx/html/
COPY --from=build /web/app.js /usr/share/nginx/html/
