#!/bin/bash

# 安装依赖并运行WebSocket测试工具

echo "正在安装项目依赖..."
npm install

echo "依赖安装完成！"

echo "请编辑 test_game_ws.js 文件，将其中的服务器地址替换为你的游戏服务器地址："
echo "  serverUrl = 'ws://your-game-server.com/ws'  # 请替换为实际的服务器地址"
echo "  token = 'your-auth-token'  # 如果需要认证token的话"

echo ""
echo "编辑完成后，运行测试："
echo "  node test_game_ws.js"

echo ""
echo "或者，你也可以直接运行以下命令来启动测试（需要先配置服务器地址）："
echo "  chmod +x run_test.sh && ./run_test.sh"