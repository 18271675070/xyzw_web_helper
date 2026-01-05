#!/bin/bash

# 运行WebSocket测试工具

echo "正在运行WebSocket测试..."

# 检查是否已安装ws依赖
if ! node -e "require('ws')" >/dev/null 2>&1; then
    echo "未找到ws依赖，正在安装..."
    npm install ws
fi

node test_game_ws.js

echo "测试完成"