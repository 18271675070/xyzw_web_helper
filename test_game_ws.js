const WebSocket = require('ws');

class GameWebSocketClient {
    constructor(serverUrl, token = null) {
        this.serverUrl = serverUrl;
        this.token = token;
        this.ws = null;
        this.heartbeatInterval = null;
        this.reconnectTimeout = null;
        this.maxReconnectAttempts = 5;
        this.reconnectAttempts = 0;
    }

    connect() {
        console.log(`正在连接到服务器: ${this.serverUrl}`);
        
        this.ws = new WebSocket(this.serverUrl, {
            headers: {
                'Authorization': this.token ? `Bearer ${this.token}` : '',
                'User-Agent': 'GameClient/1.0'
            }
        });

        this.ws.on('open', () => {
            console.log('WebSocket连接已建立');
            this.reconnectAttempts = 0; // 重置重连计数
            this.startHeartbeat();
            this.requestCharacterInfo(); // 请求角色信息
        });

        this.ws.on('message', (data) => {
            try {
                const message = JSON.parse(data.toString());
                this.handleMessage(message);
            } catch (error) {
                console.log('收到原始消息:', data.toString());
            }
        });

        this.ws.on('close', (code, reason) => {
            console.log(`WebSocket连接已关闭: 代码=${code}, 原因=${reason}`);
            this.stopHeartbeat();
            this.attemptReconnect();
        });

        this.ws.on('error', (error) => {
            console.error('WebSocket错误:', error);
        });
    }

    handleMessage(message) {
        console.log('收到服务器消息:', message);
        
        // 根据消息类型处理不同响应
        switch (message.type) {
            case 'auth_success':
                console.log('认证成功');
                break;
            case 'character_info':
                console.log('角色信息:', message.data);
                break;
            case 'heartbeat_response':
                console.log('心跳响应正常');
                break;
            case 'server_time':
                console.log('服务器时间:', message.time);
                break;
            case 'error':
                console.error('服务器错误:', message.message);
                break;
            default:
                console.log('未知消息类型:', message);
        }
    }

    // 请求角色信息
    requestCharacterInfo() {
        const message = {
            type: 'get_character_info',
            timestamp: Date.now()
        };
        this.sendMessage(message);
    }

    // 发送心跳包
    sendHeartbeat() {
        const message = {
            type: 'heartbeat',
            timestamp: Date.now()
        };
        this.sendMessage(message);
    }

    // 开始心跳
    startHeartbeat() {
        if (this.heartbeatInterval) {
            clearInterval(this.heartbeatInterval);
        }
        
        this.heartbeatInterval = setInterval(() => {
            this.sendHeartbeat();
        }, 30000); // 每30秒发送一次心跳
    }

    // 停止心跳
    stopHeartbeat() {
        if (this.heartbeatInterval) {
            clearInterval(this.heartbeatInterval);
            this.heartbeatInterval = null;
        }
    }

    // 发送消息
    sendMessage(message) {
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify(message));
            console.log('发送消息:', message);
        } else {
            console.log('WebSocket未连接，无法发送消息');
        }
    }

    // 尝试重连
    attemptReconnect() {
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++;
            console.log(`尝试重连 (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);
            
            this.reconnectTimeout = setTimeout(() => {
                this.connect();
            }, 5000 * this.reconnectAttempts); // 递增延迟重连
        } else {
            console.log('达到最大重连次数，停止重连');
        }
    }

    // 断开连接
    disconnect() {
        console.log('断开WebSocket连接');
        this.stopHeartbeat();
        
        if (this.reconnectTimeout) {
            clearTimeout(this.reconnectTimeout);
        }
        
        if (this.ws) {
            this.ws.close();
        }
    }
}

// 使用示例
async function testGameConnection() {
    // 请替换为你的游戏服务器WebSocket地址
    // 示例格式：ws:// 或 wss://
    // 例如：'ws://game.example.com/ws' 或 'wss://secure-game.example.com/ws'
    const serverUrl = 'ws://your-game-server.com/ws'; // 请替换为实际的服务器地址
    const token = 'your-auth-token'; // 如果需要认证token的话，否则设为null

    const client = new GameWebSocketClient(serverUrl, token);
    
    // 连接服务器
    client.connect();

    // 30秒后自动断开连接进行测试
    setTimeout(() => {
        client.disconnect();
        console.log('测试完成');
    }, 30000);
}

// 从命令行参数获取服务器地址和token（可选）
function runFromCommandLine() {
    const args = process.argv.slice(2);
    
    if (args.length === 0) {
        console.log('使用方法:');
        console.log('  node test_game_ws.js <websocket_url> [auth_token]');
        console.log('');
        console.log('示例:');
        console.log('  node test_game_ws.js ws://game.example.com/ws');
        console.log('  node test_game_ws.js ws://game.example.com/ws your-auth-token');
        console.log('');
        console.log('或者直接编辑代码中的 serverUrl 和 token 变量');
        return;
    }
    
    const serverUrl = args[0];
    const token = args[1] || null;
    
    const client = new GameWebSocketClient(serverUrl, token);
    client.connect();
    
    // 30秒后自动断开连接
    setTimeout(() => {
        client.disconnect();
        console.log('测试完成');
    }, 30000);
}

// 如果直接运行此文件，则执行测试
if (require.main === module) {
    runFromCommandLine();
}

module.exports = GameWebSocketClient;