
# Use Node.js 22 on a lightweight Alpine Linux image.
FROM node:22-alpine

# Set the working directory inside the container.
WORKDIR /app

# Copy dependency definitions into the container.
COPY package*.json ./

# Install production dependencies only.
RUN npm ci --omit=dev

# Copy the API source code.
COPY src ./src

# Set the application environment.
ENV NODE_ENV=production

# Run the application as a non-root user.
USER node

# Document the API port.
EXPOSE 3000

# Start the API.
CMD ["npm", "start"]
