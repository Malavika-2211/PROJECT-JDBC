@echo off
title TravelEase: Output My Bookings
cls
if not defined JAVA_HOME (
    if exist "C:\Program Files\Java\jdk-25.0.3" (
        set "JAVA_HOME=C:\Program Files\Java\jdk-25.0.3"
    ) else if exist "C:\Program Files\Java\latest" (
        set "JAVA_HOME=C:\Program Files\Java\latest"
    )
)
if defined JAVA_HOME set "PATH=%JAVA_HOME%\bin;%PATH%"

cd /d "%~dp0"

echo ================================================================
echo   TravelEase: Live Bookings Output (MySQL)                      
echo ================================================================
echo.

if exist "target\classes\com\travelease\dao\BookingDAO.class" (
    java -cp "target/classes;target/dependency/*" com.travelease.dao.BookingDAO
) else (
    call .\mvnw.cmd compile exec:java -Dexec.mainClass=com.travelease.dao.BookingDAO
)

echo.
pause
