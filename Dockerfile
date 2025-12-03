# Multi-stage build for Spring Boot application
FROM gradle:8.5-jdk17 AS build
WORKDIR /app

# Copy Gradle wrapper files
COPY gradle ./gradle
COPY gradlew ./
COPY gradlew.bat ./

# Copy Gradle configuration files
COPY build.gradle settings.gradle gradle.properties ./

# Make gradlew executable
RUN chmod +x ./gradlew

# Copy source code
COPY src ./src

# Build the application using gradle wrapper (skip tests for faster build)
RUN ./gradlew build -x test --no-daemon || ./gradlew build --no-daemon

# Runtime stage
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app

# Install wget for healthcheck
RUN apk add --no-cache wget

# Copy the built JAR
COPY --from=build /app/build/libs/*.jar app.jar

# Expose port
EXPOSE 8080

# Run the application
ENTRYPOINT ["java", "-jar", "app.jar", "--spring.profiles.active=docker"]

