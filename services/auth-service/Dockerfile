FROM maven:3.9-eclipse-temurin-17 AS build

WORKDIR /app

COPY . .

RUN mvn -f services/common/pom.xml clean install -DskipTests
RUN mvn -f services/auth-service/pom.xml clean package -DskipTests

FROM eclipse-temurin:17-jre

COPY --from=build /app/services/auth-service/target/auth-service-1.0.0.jar app.jar

EXPOSE 8081

ENTRYPOINT ["java","-jar","/app.jar"]