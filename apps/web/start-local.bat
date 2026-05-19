@echo off
cd /d "%~dp0dist"
"C:\Users\bekir\.cache\codex-runtimes\codex-primary-runtime\dependencies\python\python.exe" -m http.server 4174 --bind 127.0.0.1
