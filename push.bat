@echo off
cd c:\Users\HP\OneDrive\Desktop\hackathon\DAU
if exist frontend\app.py del /Q frontend\app.py
if exist frontend\.streamlit rmdir /S /Q frontend\.streamlit
git init
git remote remove origin 2>nul
git remote add origin https://github.com/Vraj-Priyadarshi/resume_DAU.git
git add .
git commit -m "Migrate to React frontend, secure API keys"
git branch -M main
git push -u origin main
