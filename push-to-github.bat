@echo off
REM =============================================
REM  一键推送到 GitHub — 迷你工具箱
REM  使用方法：双击运行，或在终端执行 push-to-github.bat
REM =============================================

echo === 初始化 Git 仓库 ===
git init

echo === 添加所有文件 ===
git add .

echo === 创建初始提交 ===
git commit -m "Initial commit: 迷你工具箱 (Mini Toolbox)"

echo === 设置远程仓库 ===
git remote add origin https://github.com/YOUR_USERNAME/mini-toolbox.git

echo === 推送到 GitHub ===
git push -u origin main

echo.
echo === 完成！===
pause
