import mqtt from 'mqtt/dist/mqtt.js' //引入mqtt依赖
import { chatStore } from '@/store/chat.js'
import config from '@/config/config.js'

// 处理 wx.connectSocket promisify 兼容问题，强制返回 SocketTask
uni.connectSocket = (function(connectSocket) {
	return function(options) {
		options.success = options.success || function() {}
		return connectSocket.call(this, options)
	}
})(uni.connectSocket)

let client                          
let mqttConnected = false  //mqtt连接状态，这个可以不要，直接查询client.connected即
let options = {
	port: 443,
	// host: getHost(config.appUrl),
	host: 'erp.tevv.com.cn',
	protocol: 'wxs',
	path: '/mqtt',
	clientId: '',
	username: '',
	password: '',
	connectTimeout: 15000,
	clean: false,
	rejectUnauthorized: false,
}

//创建客户端连接
export function mqttConnect(token, userInfo) {
	options.clientId = token
	options.username = userInfo.mobile
	options.password = userInfo.user_id.toString()
	console.log('连接资料', JSON.stringify(options));
	// #ifdef H5
	options.protocol = 'wss'
	client = mqtt.connect(options)
	// #endif
	// #ifdef MP-WEIXIN||APP-PLUS
	options.protocol = 'wxs'
	client = mqtt.connect(options)
	// #endif

	client.on('connect', (res) => {
	    console.log('连接成功')
		mqttConnected = true
		
		// 进行订阅
		client.subscribe(`notify/${userInfo.user_id}`, (res) =>{
			console.log('订阅成功');
		})
	}).on('reconnect', (error) => {
	    console.log('正在重连...', error)
		mqttConnected = false
	}).on('error', (error) => {
	    console.log('连接失败...', error)
		mqttConnected = false
	}).on('end', () => {
	    console.log('连接断开')
		mqttConnected = false
	}).on('close',(err) => {
		console.log('连接关闭',err)
		mqttConnected = false
	}).on('offline',(err) => {
		console.log('客户端下线', err)
	}).on('message', (topic, message) => {
		console.log('消息监听:', JSON.parse(message.toString()));
		const chatInfo = chatStore()
		let msgData = JSON.parse(message.toString())
		
		// 当未读消息数量大于0
		if(msgData.message.notify_type === 'unread_message_count' && msgData.message.notify_count > 0){
			chatInfo.updateNotifyCount(msgData.message.notify_count)
			// 处理聊天室的新消息
			chatInfo.updateNotifyList(msgData.message.notify_data)
		}
		
		// 新增好友数量
		if(msgData.message.notify_type === 'friend_request' && msgData.message.notify_count > 0){
			chatInfo.updateNewFriendCount(msgData.message.notify_count)
		}
		
		// 客户下单退货等通知
		if(msgData.message.notify_type == 3){
			//#ifdef APP-PLUS
			// 创建消息通知
			let content = msgData.message.notify_content;
			let options = { cover: true, sound: 'system', title: msgData.message.notify_title };
			let body = { type: 'notify' }
			let payload = JSON.stringify(body);
			plus.push.createMessage(content, payload, options);
			//#endif
			// 通知首页刷新
			uni.$emit('notifyUpdate')
		}
	});
}
//发布消息
export function mqttPublish(msg){
	if(mqttConnected){
		client.publish(publishTopic,msg,{qos:1,retain:false});//hello mqtt +
		console.log('发布了一条消息',msg)
	}else{
		uni.showToast({
			title: 'MQTT服务器未连接',
			icon: 'none'
		});
	}
}

//断开连接
export function mqttDisconnect(){
	if(mqttConnected){
		console.log('断开mqtt连接');
		client.end(true)
		mqttConnected = false
	}
}

// 解析url拿到host
function getHost(url) {
    const match = url.match(/^(?:https?:\/\/)?(?:www\.)?([^\/]+)/i);
    return match ? match[1] : null;
}