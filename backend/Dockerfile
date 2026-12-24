FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY AttendanceSystem/AttendanceSystem.csproj AttendanceSystem/
RUN dotnet restore AttendanceSystem/AttendanceSystem.csproj
COPY AttendanceSystem/ AttendanceSystem/
RUN dotnet publish AttendanceSystem/AttendanceSystem.csproj -c Release -o /app/publish /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app/publish .
ENV ASPNETCORE_ENVIRONMENT=Production
EXPOSE 10000
ENTRYPOINT ["dotnet", "AttendanceSystem.dll"]
