FROM maven:3.9-eclipse-temurin-17 AS build

WORKDIR /app

COPY . .

RUN mvn -f services/api-gateway/pom.xml clean package -DskipTests

FROM eclipse-temurin:17-jre

COPY --from=build /app/services/api-gateway/target/api-gateway-1.0.0.jar app.jar

EXPOSE 8090

ENTRYPOINT ["java","-jar","/app.jar"]