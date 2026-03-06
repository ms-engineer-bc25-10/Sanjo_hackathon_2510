# フロントエンド: Next.js + TypeScript
# Mac / Windows (Docker) 共通
FROM node:20-alpine

WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm install

COPY . .

EXPOSE 3000

# 開発用: ホットリロード（Windows のファイル変更を検知するため polling は .env で WATCHPACK_POLLING=true を指定）
CMD ["npm", "run", "dev"]
