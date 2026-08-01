<template>
    <view class='box'>
        <bc-title 
		    :title="roomName" 
			bgColor="#f3f4f6" 
			backColor="#191919" 
			titleColor="#161616" 
			borderColor="#e3e3e3">
		</bc-title>
		<view class="content" @touchmove.stop.prevent>
			<scroll-view 
			    :style="{height: `calc(100vh - ${statusBarHeight}px - 44px - 90rpx)`, paddingBottom: `${showFeature ? '500rpx' : '0rpx'}`}"
			    @touchstart="hideKeyboard" 
				@scroll="handleScroll" 
				@scrolltoupper="handleToupper"
				@scrolltolower="handleTolower"
				:scroll-top="scrollTop" 
				scroll-anchoring 
				scroll-y
				:scroll-with-animation='true' 
				class="list"
				id="scrollView">
				<up-loadmore :status="loadStatus" size="36rpx" loading-text="拉取中" loadmore-text="" nomore-text="" />
				<block v-for="(item,index) in messageList" :key="item.message_id">
					<!-- 右边 -->
					<view class="item right" v-if="item.is_myself" style="margin-left: 100rpx;" :id="`message${item.message_id}`">
						<view class="info">
							<messageItemVue
							    :data="item" 
								:isMy="true"
								@playVioce="playAudio"
								@playVideo="handlePlayVideo">
							</messageItemVue>
						</view>
						<view class="img" style="margin-left: 20rpx;" @longpress="handleLongpress(item)">
							<bc-image :src="loginInfo.userInfo.avatar" width="80" height="80" radius="10" errorImage="/static/status/np-friend.png"></bc-image>
						</view>
					</view>
					<!-- 左边 -->
					<view class="item left" style="margin-right: 100rpx;" v-else :id="`message${item.message_id}`">
						<view class="img" style="margin-right: 20rpx;" @longpress="handleLongpress(item)">
							<bc-image :src="handleImgUrl(item.avatar)" width="80" height="80" radius="10" errorImage="/static/status/noimg.png"></bc-image>
						</view>
						<view class="info">
							<messageItemVue 
							    :data="item" 
								:isMy="false"
								@playVioce="playAudio"
								@playVideo="handlePlayVideo">
							</messageItemVue>
						</view>
					</view>
				</block>
				<view id="bottoms" style="width: 100%;height: 1rpx;"></view>
			</scroll-view>
		</view>
		<view class="message">
			<view class="message_input">
				<view class="left">
					<image v-if="chatType === 'voice'" src="/static/icon/chat/voice.png" @click="handleChangeType('keyboard')"></image>
					<image v-if="chatType === 'keyboard'" src="/static/icon/chat/keyword.png" @click="handleChangeType('voice')"></image>
				</view>
				<view class="center">
					<view class="textarea" v-if="chatType === 'voice'" >
						<textarea
						    v-model.trim="formData.content"
							:autoHeight="true" 
							@focus="handleFocus"
							@blur="handleBlur"
							cols="30" 
							rows="10"></textarea>
					</view>
					<view 
						v-else
					    class="voice_btn" 
						@touchstart.stop.prevent="handleStartVoice"
						@touchmove.stop.prevent="handleMoveVoice" 
						@touchend.stop="handleEndVoice" 
						@touchcancel.stop="handleCancelVoice">
						{{ voiceTitle }}
					</view>
				</view>
				<view class="right">
					<image src="/static/icon/chat/emo.png" @click="handleFace"></image>
					<button v-if="formData.content" type="primary" size="mini" @touchend.prevent="handleSendText">发送</button>
					<image v-else src="/static/icon/chat/keyAdd.png" @click="handleMore"></image>
				</view>
			</view>
			<view class="message_content" v-show="showFeature">
				<view class="card" v-if="cardType === 'card'">
					<view class="item" v-for="item in utilList" :key="item.name" @click="handleClickMore(item)">
						<view class="img">
							<image :src="item.url" mode="widthFix"></image>
						</view>
						<view class="text">
							{{item.name}}
						</view>
					</view>
				</view>
				<view class="face" v-else-if="cardType === 'face'">
					<face @clickIcon="handleClickIcon" @clickText="handleClickText"></face>
				</view>
			</view>
			<view class="new_info" v-if="haveNewInfo > 0" @click="handleGetNewInfo">
			    <up-icon name="arrow-downward" color="#22c220" size="30rpx"></up-icon>
				<text>{{haveNewInfo}}条新消息</text>
			</view>
		</view>
        <!-- //语音动画 -->
        <view class="voice_an" v-if="recording">
        	<view class="voice_an_icon">
        		<view id="one" class="wave"></view>
        		<view id="two" class="wave"></view>
        		<view id="three" class="wave"></view>
        		<view id="four" class="wave"></view>
        		<view id="five" class="wave"></view>
        		<view id="six" class="wave"></view>
        		<view id="seven" class="wave"></view>
        	</view>
        	<view class="text">{{voiceIconText}}</view>
        </view>
		<!-- 视频播放 -->
		<view class="myVideos" @click="handleCloseVideo" v-show="videoUrl"> 
			<video id="my-video" :src="videoUrl" :autoplay="true"></video>
		</view>
		<!-- 订单 -->
		<orderItemVue :customerId="customerId" :showMore="showMore" @close="showMore = false" @commit="handleCommitOrder"></orderItemVue>
	    <bc-permission-tip :show="showTip" :title="titleTip" :content="contentTip"></bc-permission-tip>
		<bc-selectfile-type :show="showSelectFile" @close="showSelectFile = false" @camera="handleCamera" @album="handleAlbum"></bc-selectfile-type>
	</view>
</template>

<script setup>
	import { requestAndroidPermission, gotoAppPermissionSetting } from '@/utils/permission.js'
	import { aliVerify } from '@/api/utils.js'
	import { handleImgUrl } from '@/utils/tools.js'
	import config from "@/config/config.js"
	import { nextTick } from 'vue';
    import messageItemVue from './components/message-item.vue';
	import orderItemVue from './components/order-item.vue';
    import face from './components/face.vue';
	import { chatStore } from '@/store/chat.js'
	import { loginStore } from '@/store/login.js'
	const chatInfo = chatStore()
	const loginInfo = loginStore()
	import {
		chitChatSendMessage,
		chitChatReadMessage,
		chitChatRoomDetail
	} from '@/api/chat.js'
	
	const titleTip = ref('')
	const contentTip = ref('')
	const statusBarHeight = ref(0)
	const showTip = ref(false)
	const showSelectFile = ref(false)
	const selectFileType = ref('')
	const loadStatus = ref('loading')
	const chatType = ref('voice') // 图标类型 'voice'语音 'keyboard'键盘
	const voiceTitle = ref('按住 说话')
	const voiceIconText = ref('正在录音...')
	const recording = ref(false)
	const isPlayVoice = ref(false)
	const isStopVoice = ref(false) 
	const voiceInterval = ref(null)
	const AudioExam = ref(null)
	const voiceTime = ref(0)
	const PointY = ref(0)
	const canSend = ref(true)
	const Recorder = ref(null)
	const Audio = ref(null)
	const formData = ref({
		content: ''
	})
	const utilList = ref([
		{name: '照片', url: '/static/icon/chat/tp.png'},
		// {name: '视频', url: '/static/icon/chat/ps.png'},
		{name: '订单', url: '/static/icon/chat/dd.png'},
		{name: '商品', url: '/static/icon/chat/sp.png'},
		{name: '店铺', url: '/static/icon/chat/dp.png'},
	])
	const keyboardHeight = ref(0) // 高度
	const isFocus = ref(false)
	const showFeature = ref(false)
	const scrollTop = ref(0)
	const oldScrollTop = ref(0)
	const messageList = ref([])
	const params = reactive({
		desc: "1111",
		order_by: "",
		page: 1,
		size: 20,
		room_id: '',
		message_id: ""
	})
	const roomId = ref('')
	const roomData = ref({})
	// const unreadCount = ref(0)
	const cardType = ref('card')
	const videoUrl = ref('')
	const videoContext = ref(null)
	const haveNewInfo = ref(0)
	const timer = ref(null)
	const currentPlayId = ref('')
	const showMore = ref(false)
	const roomName = ref('')
	const customerId = ref('')
	
	onLoad((options) =>{
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight'];
		roomId.value = options.id
		// unreadCount.value = options.unread_count
		params.room_id = options.id
		roomName.value = options.name
		customerId.value = options.otherUserId
		
		getRoomDetail()
		Recorder.value = uni.getRecorderManager()
		Audio.value = uni.createInnerAudioContext()
		// 监听键盘高度变化
		// uni.onKeyboardHeightChange((res) => {
		//     if (res.height) {
		//         keyboardHeight.value = res.height; // 获取键盘高度
		//     }
		// });
		
		//录音开始事件
		Recorder.value.onStart(e => {
			beginVoice();
		});
		//录音结束事件
		Recorder.value.onStop(res => {
			clearInterval(voiceInterval.value);
			handleRecorder(res);
		});
		
		//音频停止事件
		Audio.value.onStop(e => {
			Audio.value.src = '';
			closeAnmition();
		});
		
		//音频播放结束事件
		Audio.value.onEnded(e => {
			Audio.value.src = '';
			closeAnmition();
		});
	})
	
	onReady(() =>{
		videoContext.value = uni.createVideoContext('my-video');
	})
	
	onUnload(() =>{
		// 页面销毁时移除监听
		uni.offKeyboardHeightChange();
	})
	
	// 监听未读消息列表
	watch(() => chatInfo.notifyList, (nVal, oVal) => {
		let arr = nVal.find(item => item.room_id == roomId.value)
		console.log(arr, '什么东西');
		// 判断该房间是否存在未读消息
		if(arr){
			// 判断最新的消息是否在视图显示，并且是否滚动了一个屏幕高度
			let id = '#message'+ messageList.value[messageList.value.length - 1].message_id
			const query = uni.createSelectorQuery().in(this);
			query.select(id).boundingClientRect(data => {
				if(data.top > (uni.getSystemInfoSync().screenHeight * 2)){
					haveNewInfo.value = arr.count
				}else{
					params.page = 1
					getReadMessage()
				}
			}).exec();
			
			// 更新tabbar的未读消息数量
			chatInfo.updateNotifyCount(chatInfo.totalCount - arr.count)
		}
	});
	
	// 获取新消息
	const handleGetNewInfo = (() =>{
		haveNewInfo.value = 0
		params.page = 1
		getReadMessage()
	})
	
	// 消息发送
	const handleSendText = (() =>{
		aliVerify({
			user_id: 0,
			text: formData.value.content,
			img_url: "",
			requests_type: 0
		}).then(res =>{
			let content = formData.value.content
			formData.value.content = ''
			sendNoUploadMsg('text', content)
		}).catch(err =>{
			uni.$u.toast(err.msg);
		})
	})
	
	const handleChangeType = ((type) =>{
		chatType.value = type;
		if(chatType.value === 'keyboard'){
			showFeature.value = false
		}
	})
	
	const handleMore = (() =>{
		cardType.value = 'card'
		showFeature.value = true
		chatType.value = 'voice';
		scrollBottom()
	})
	
	const handleFace = (() =>{
		cardType.value = 'face'
		showFeature.value = true
		chatType.value = 'voice';
		scrollBottom()
	})
	
	// 滚动时隐藏键盘菜单等
	const hideKeyboard = (() =>{
		uni.hideKeyboard();
		isFocus.value = false
		showFeature.value = false
	})
	
	// 聊天内容滚动
	const handleScroll = ((e) =>{
		isFocus.value = false
		oldScrollTop.value = e.detail.scrollTop
	})
	
	// 触底加载更多历史信息
	const handleToupper = (() =>{
		if (loadStatus.value != 'loadmore') {
			return false
		}
		loadStatus.value = 'loading'
		params.page += 1
		setTimeout(() => {
			getReadMessage()
		}, 100);
	})
	
	// 触底并且有新消息时触发
	const handleTolower = (() =>{
		if(haveNewInfo.value > 0){
			handleGetNewInfo()
		}
	})
	
	// 输入框聚焦
	const handleFocus = (() =>{
		showFeature.value = false
		isFocus.value = true
		nextTick(() =>{
			scrollBottom()
		})
	})
	
	// 输入框失焦
	const handleBlur = (() =>{
		isFocus.value = false
	})
	
	// 滚动到底部的方法
	const scrollBottom = (() =>{
		scrollTop.value = oldScrollTop.value
		nextTick(() => {
			scrollTop.value = 9999999
		});
	})
	
	// 发送订单
	const handleCommitOrder = ((item) =>{
		showMore.value = false
		let obj = {
			orderId: item.order_id,
			orderNo: item.order_no,
			sellerCompanyName: item.seller_company_name,
			orderStatusInfo: item.order_status_info,
			cTime: item.c_time,
			goodsImage: item.order_goods_list ? item.order_goods_list[0].goods_image : '',
			goodsName: item.order_goods_list ? item.order_goods_list[0].goods_name : '',
		}
		sendNoUploadMsg('order', JSON.stringify(obj))
	})
	
	// 长按头像@用户
	const handleLongpress = ((item) =>{
		if(!item.is_myself && formData.value.content.indexOf('@'+item.username) === -1){
			formData.value.content += '@' + item.username + ' '
		}
	})
	
	//准备开始录音
	const handleStartVoice = ((e) =>{
		// 判断是否为安卓移动端
		//#ifdef APP-PLUS
		titleTip.value = '麦克风权限申请说明'
		contentTip.value = '我们将获取系统麦克风录音功能,用于发送语音聊天'
		const systemInfo = uni.getSystemInfoSync();
		if(systemInfo.platform === 'android'){
			showTip.value = true
			requestAndroidPermission('record').then(res =>{
				if(res.data === 1){ //已有权限
					startVoive(e)
				}
			}).catch(err =>{
				uni.$u.toast(err.data);
			}).finally(() =>{
				showTip.value = false
			})
		}else{
			startVoive(e)
		}
		//#endif
		
		//#ifdef H5
		startVoive(e)
		//#endif
	})
	
    const startVoive = ((e) =>{
		if (!Audio.value.paused) { //如果音频正在播放 先暂停。
			stopAudio()
		}
		voiceTime.value = 0
		recording.value = true;
		isStopVoice.value = false;
		canSend.value = true;
		voiceIconText.value = "正在录音..."
		PointY.value = e.touches[0].clientY;
		Recorder.value.start({
			format: 'wav'
		});
	})
	
	//move 正在录音中
	const handleMoveVoice = ((e) =>{
		const PointYs = e.touches[0].clientY
		const slideY = PointY.value - PointYs;
		if (slideY > uni.upx2px(120)) {
			canSend.value = false;
			voiceIconText.value = '松开手指 取消发送 '
		} else if (slideY > uni.upx2px(60)) {
			canSend.value = true;
			voiceIconText.value = '手指上滑 取消发送 '
		} else {
			voiceIconText.value = '正在录音... '
		}
	})
	//结束录音
	const handleEndVoice = ((e) =>{
		isStopVoice.value = true; //加锁 确保已经结束录音并不会录制
		Recorder.value.stop();
		voiceTitle.value = '按住 说话'
		
		// 当录制时间小于1时，取消录音事件
		if(voiceTime.value <= 1){
			voiceIconText.value = "说话时间过短";
			clearInterval(voiceInterval.value);
			setTimeout(() => {
				recording.value = false;
			}, 500)
		}
	})
	//录音被打断
	const handleCancelVoice = ((e) =>{
		voiceTime.value = 0;
		voiceTitle.value = '按住 说话';
		canSend.value = false;
		Recorder.value.stop();
	})
	//录音已经开始
	const beginVoice = ((e) =>{
		if (isStopVoice.value) {
			Recorder.value.stop();
			return;
		}
		voiceTitle.value = '松开 结束'
		voiceInterval.value = setInterval(() => {
			voiceTime.value++;
		}, 1000)
	})
	//处理录音文件
	const handleRecorder = ((res) =>{
		let contentDuration;
		
		contentDuration = voiceTime.value;
		voiceTime.value = 0;
		if (contentDuration <= 1) {
			voiceIconText.value = "说话时间过短";
			setTimeout(() => {
				recording.value = false;
			}, 500)
			return;
		};
		
		recording.value = false;
		const params = {
			contentType: 2,
			content: res.tempFilePath,
			contentDuration: Math.ceil(contentDuration)
		};
		canSend.value && handelSendVoice(params,);
	})
	// 上传录音
	const handelSendVoice = ((file) =>{
		scrollBottom()
		// 消息发送先占位
		let newObj = {
			message_id: Date.now(),
			room_id: roomId.value,
			user_id: "",
			room_name: "",
			room_image: "",
			username: "",
			avatar: "",
			content: `[CQ:record,time=${file.contentDuration},file=${file.content}]`,
			c_time: "",
			is_myself: true,
			is_send: 'loading'
		}
		messageList.value.push(newObj)
		
		uni.uploadFile({
			url: config.appUrl + '/api/upload_file/', // 仅为示例，非真实的接口地址
			filePath: file.content,
			name: "file",
			header: {
				Token: loginInfo.token
			},
			success: (res) => {
				const data = JSON.parse(res.data);
				sendUploadMsg('voice', data.data.image_url, file.contentDuration, newObj.message_id)
			},
			fail: (err) => {
				uni.$u.toast('语音发送失败，请重试')
				let index = messageList.value.findIndex(item => item.message_id === newObj.message_id)
				if(index !== -1){
					messageList.value.splice(index, 1)
				}
			}
		});
	})
	//播放停止音频
	const playAudio = ((url, id) =>{
		closeAnmition()
		currentPlayId.value = id
		if(Audio.value.src){ // 存在
			if(Audio.value.src === url){ // 相同的
				Audio.value.src = '';
				Audio.value.stop();
				closeAnmition()
			}else{
				Audio.value.src = url;
				Audio.value.play();
				openAnmition()
			}
		}else{
			Audio.value.src = url;
			Audio.value.play();
			openAnmition()
		}
	})
	const stopAudio = (() =>{
		Audio.value.src = '';
		Audio.value.stop();
		closeAnmition()
	})
	
	//打开动画
	const openAnmition = (() =>{
		const item = messageList.value.find(it => it.message_id == currentPlayId.value);
		if(item){
			item.isPlay = true;
		}
	})
	//关闭动画
	const closeAnmition = (() =>{
		const item = messageList.value.find(it => it.message_id == currentPlayId.value);
		if(item){
			item.isPlay = false;
		}
	})
	
	// 播放视频
	const handlePlayVideo = ((url) =>{
		videoUrl.value = url;
		videoContext.value.play()
	})
	// 关闭视频
	const handleCloseVideo = (() =>{
		videoUrl.value = '';
		videoContext.value.pause()
		videoContext.value.url = ''
	})
	
	// 点击发送表情包
	const handleClickIcon = ((icon) =>{
		sendNoUploadMsg('face', icon)
	})
	
	const handleClickText = ((text) =>{
		formData.value.content += text
	})
	
	// 点击更多里面的模块
	const handleClickMore = ((item) =>{
		if(item.name === '照片'){
			showSelectFile.value = true
			selectFileType.value = '照片'
		}else if(item.name === '视频'){
			showSelectFile.value = true
			selectFileType.value = '视频'
		}else if(item.name === '订单'){
			showMore.value = true
		}else if(item.name === '商品'){
			uni.$u.toast('暂未开放')
		}else if(item.name === '店铺'){
			uni.$u.toast('暂未开放')
		}
	})
	
	const handleCamera = (() =>{
		showSelectFile.value = false
		
		//#ifdef APP-PLUS
		titleTip.value = '摄像头权限申请说明'
		contentTip.value = '我们将获取系统摄像头功能，用于拍摄图片视频等发送给好友'
		const systemInfo = uni.getSystemInfoSync();
		if(systemInfo.platform === 'android'){
			showTip.value = true
			requestAndroidPermission('camera').then(res =>{
				if(res.data === 1){ //已有权限
					if(selectFileType.value === '照片'){ // 上传照片
						selectAlbum('camera')
					}else{
						selectShoot('camera')
					}
				}
			}).catch(err =>{
				uni.$u.toast(err.data);
			}).finally(() =>{
				showTip.value = false
			})
		}else{
			if(selectFileType.value === '照片'){ // 上传照片
				selectAlbum('camera')
			}else{
				selectShoot('camera')
			}
		}
		//#endif
		
		//#ifdef H5
		if(selectFileType.value === '照片'){ // 上传照片
			selectAlbum('camera')
		}else{
			selectShoot('camera')
		}
		//#endif
	})
	
	const handleAlbum = (() =>{
		showSelectFile.value = false
		
		//#ifdef APP-PLUS
		titleTip.value = '存储读取权限申请说明'
		contentTip.value = '我们将获取系统存储读取功能，用于选择本地图片视频等发送给好友'
		const systemInfo = uni.getSystemInfoSync();
		if(systemInfo.platform === 'android'){
			showTip.value = true
			requestAndroidPermission('storage').then(res =>{
				if(res.data === 1){ //已有权限
				    if(selectFileType.value === '照片'){ // 上传照片
				    	selectAlbum('album')
				    }else{
						selectShoot('album')
					}
				}
			}).catch(err =>{
				uni.$u.toast(err.data);
			}).finally(() =>{
				showTip.value = false
			})
		}else{
			if(selectFileType.value === '照片'){ // 上传照片
				selectAlbum('album')
			}else{
				selectShoot('album')
			}
		}
		//#endif
		
		//#ifdef H5
		if(selectFileType.value === '照片'){ // 上传照片
			selectAlbum('album')
		}else{
			selectShoot('album')
		}
		//#endif
	})
	
	// 选择图片
	const selectAlbum = ((type) =>{
		uni.chooseImage({
			sourceType: [type],
		    count: 9, // 默认9，设置图片的选择数量
		    sizeType: ['original', 'compressed'], // 可以指定是原图还是压缩图，默认二者都有
		    success: (res) => {
				let tooLargeImages = [];  
				let urlArr = res.tempFilePaths
				// 判断大小
				for (let i = res.tempFiles.length - 1; i >= 0; i--) {  
				    if(res.tempFiles[i].size > 1024*1024*10){ // 图片大小需要小于10M
						tooLargeImages.push(i)
						urlArr.splice(i, 1)
					}
				}
				if(tooLargeImages.length > 0){
					uni.$u.toast('部分图片大于10M，已自动移除')
				}
				
				urlArr.forEach(item =>{
					scrollBottom()
					// 消息发送先占位
					let newObj = {
						message_id: Date.now(),
						room_id: roomId.value,
						user_id: "",
						room_name: "",
						room_image: "",
						username: "",
						avatar: "",
						content: `[CQ:image,file=${item}]`,
						c_time: "",
						is_myself: true,
						is_send: 'loading'
					}
					messageList.value.push(newObj)
					
					uni.uploadFile({
						url: config.appUrl + '/api/upload_file/', // 仅为示例，非真实的接口地址
						filePath: item,
						name: "file",
						header: {
							Token: loginInfo.token
						},
						success: (res) => {
							const data = JSON.parse(res.data);
							aliVerify({
								user_id: 0,
								text: "",
								img_url: data.data.image_url,
								requests_type: 1
							}).then(res =>{
								sendUploadMsg('image', data.data.image_url, 0, newObj.message_id)
							}).catch(err =>{
								uni.$u.toast(err.msg);
								let index = messageList.value.findIndex(item => item.message_id === newObj.message_id)
								if(index !== -1){
									messageList.value.splice(index, 1)
								}
							})
						},
						fail: (err) => {
							uni.$u.toast('图片上传失败，请重新上传')
							let index = messageList.value.findIndex(item => item.message_id === newObj.message_id)
							if(index !== -1){
								messageList.value.splice(index, 1)
							}
						}
					});
				})
		    },
		    fail: (err) => {
		        // 选择失败的回调
		        console.error(err);
		    }
		});
	})
	// 选择视频
	const selectShoot = ((type) =>{
		uni.chooseVideo({
		    sourceType: [type], // 可以指定来源是相册还是相机
		    maxDuration: 60, // 视频最大的时长（秒）
		    camera: 'back', // 可以指定使用前置或者后置摄像头，默认为后置
			compressed: false,
		    success: (res) => {
				if(res.size > 1024*1024*50){ // 图片大小需要小于10M
					uni.$u.toast('视频大于50M，请更换视频')
					return
				}
				scrollBottom()
				// 消息发送先占位
				let newObj = {
					message_id: Date.now(),
					room_id: roomId.value,
					user_id: "",
					room_name: "",
					room_image: "",
					username: "",
					avatar: "",
					content: `[CQ:video,file=${res.tempFilePath}]`,
					c_time: "",
					is_myself: true,
					is_send: 'loading'
				}
				messageList.value.push(newObj)
				
				uni.uploadFile({
					url: config.appUrl + '/api/upload_file/', // 仅为示例，非真实的接口地址
					filePath: res.tempFilePath,
					name: "file",
					header: {
						Token: loginInfo.token
					},
					success: (res) => {
						const data = JSON.parse(res.data);
						sendUploadMsg('video', data.data.image_url, 0, newObj.message_id)
					},
					fail: (err) => {
						uni.$u.toast('视频上传失败，请重新上传')
						let index = messageList.value.findIndex(item => item.message_id === newObj.message_id)
						if(index !== -1){
							messageList.value.splice(index, 1)
						}
					}
				});
		    },
		    fail: (err) => {
		        console.error(err);
		    }
		});
	})
	
	// 不需要上传文件的消息 // messageList.value.length > 0 ? messageList.value[messageList.value.length - 1].message_id + 1 : 1
	const sendNoUploadMsg = ((type, data, time) =>{
		scrollBottom()
		let content = ''
		if(type === 'text'){
			content = data
		}else if(type === 'face'){
			content = `[CQ:face,file=${data}]`
		}else if(type === 'order'){
			content = `[CQ:order,file=${data}]`
		}
		// 消息发送先占位
		let newObj = {
			message_id: Date.now(),
			room_id: roomId.value,
			user_id: "",
			room_name: "",
			room_image: "",
			username: "",
			avatar: "",
			content: content,
			c_time: "",
			is_myself: true,
			is_send: 'loading'
		}
		messageList.value.push(newObj)
		
		// 调用接口发送消息
		chitChatSendMessage({
		    room_id: roomId.value,
		    content: content
		}).then((res) => {
			let index = messageList.value.findIndex(item => item.message_id === newObj.message_id)
			if(index !== -1){
				messageList.value[index].is_send = ''
			}
		}).catch(err => {
			uni.$u.toast(err.msg);
			let index = messageList.value.findIndex(item => item.message_id === newObj.message_id)
			if(index !== -1){
				messageList.value[index].is_send = 'error'
			}
		})
	})
	// 需要上传文件的消息
	const sendUploadMsg = ((type, data, time, id) =>{
		let content = ''
		if(type === 'voice'){
			content = `[CQ:record,time=${time},file=${data}]`
		}else if(type === 'video'){
			content = `[CQ:video,file=${data}]`
		}else if(type === 'image'){
			content = `[CQ:image,file=${data}]`
		}
		chitChatSendMessage({
		    room_id: roomId.value,
		    content: content
		}).then((res) => {
			let index = messageList.value.findIndex(item => item.message_id === id)
			if(index !== -1){
				messageList.value[index].is_send = ''
			}
		}).catch(err => {
			uni.$u.toast(err.msg);
			let index = messageList.value.findIndex(item => item.message_id === id)
			if(index !== -1){
				messageList.value[index].is_send = 'error'
			}
		})
	})
	
	// 读取信息
	const getReadMessage = (() =>{
		chitChatReadMessage(params).then((res) => {
			// 消息标记已读
			if(res.unread_count > 0){
				let num = chatInfo.notifyCount - res.unread_count
				chatInfo.updateNotifyCount(num)
			}
			let newArr = [...res.list].reverse();
			if (params.page == 1) {
				if(messageList.value.length > 0){
					// 使用 Map 来去重合并
					const mergedArray = [...messageList.value, ...newArr].reduce((acc, current) => {
					    if (!current.hasOwnProperty('is_send') || current.is_send !== "") {
					        acc.set(current.message_id, current);
					    }
					    return acc;
					}, new Map());
					messageList.value = Array.from(mergedArray.values());
				}else{
					messageList.value = newArr
				}
				scrollBottom() // 滚到底部
			} else {
				messageList.value = [...newArr, ...messageList.value]
			}
			if (messageList.value.length === 0) {
				loadStatus.value = 'empty';
			} else if (newArr.length < params.size) {
				loadStatus.value = 'nomore';
			} else if (res.count === messageList.value.length) {
				loadStatus.value = 'nomore';
			} else {
				loadStatus.value = 'loadmore';
			}
			messageList.value.forEach(item => item.isPlay = false)
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	
	// 获取房间信息
	const getRoomDetail = (() =>{
		chitChatRoomDetail({room_id: roomId.value}).then((res) => {
			roomData.value = res
			getReadMessage()
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
</script>

<style>
	page{
		background-color: #f3f4f6;
	}
</style>
<style lang='scss' scoped>
    .box{
		width: 100%;
		.content{
			width: 100%;
			.list{
				position: fixed;
				padding: 0rpx 20rpx 20rpx;
				box-sizing: border-box;
				width: 100%;
				/* background-color: #05c160; */
				.item{
					margin-bottom: 30rpx;
					display: flex;
					width: calc(100vw - 80rpx - 60rpx);
					.info{
						flex: 1;
					}
				}
				.rigth{
					display: flex;
					.info{
						display: flex;
						justify-content: flex-end;
					}
				}
				.left{
					display: flex;
				}
			}
		}
		
		.message{
			position: fixed;
			left: 0;
			bottom: 0;
			width: 100%;
			background-color: #f7f7f7;
			.message_input{
				padding: 20rpx;
				display: flex;
				align-items: flex-end;
				justify-content: space-between;
				width: 100%;
				/* border-bottom: 1rpx solid #d4d4d4; */
				border-top: 1rpx solid #dcdcdc;
				.left{
					display: flex;
					align-items: center;
					height: 70rpx;
				}
				.center{
					margin-left: 15rpx;
					flex-grow: 1;
					font-size: 32rpx;
					.textarea{
						display: flex;
						align-items: center;
						min-height: 70rpx;
						background-color: #fff;
						border-radius: 12rpx;
						border-top: 10rpx solid #fff;
						border-bottom: 15rpx solid #fff;
						textarea{
							padding: 0rpx 20rpx;
							box-sizing: border-box;
							width: 100%;
							max-height: 300rpx;
							min-height: 40rpx;
							line-height: 40rpx;
							overflow-y: scroll;
						}
					}
					
					.voice_btn{
						display: flex;
						align-items: center;
						justify-content: center;
						background-color: #fff;
						height: 70rpx;
						border-radius: 12rpx;
					}
				}
				.right{
					display: flex;
					align-items: center;
					height: 70rpx;
					button{
						margin-left: 15rpx;
						background-color: #05c160;
					}
					image{
						margin-left: 15rpx;
					}
				}
				image{
					width: 56rpx;
					height: 56rpx;
				}
			}
		    .message_content{
				.card{
					padding: 40rpx 30rpx;
					display: flex;
					align-items: center;
					flex-wrap: wrap;
					height: 500rpx;
					.item{
						padding: 30rpx 0rpx;
						display: flex;
						flex-direction: column;
						align-items: center;
						justify-content: center;
						width: 25%;
						.img{
							display: flex;
							align-items: center;
							justify-content: center;
							width: 110rpx;
							height: 110rpx;
							background-color: #fff;
							border-radius: 25rpx;
							image{
								width:55rpx;
							}
						}
						.text{
							margin-top: 8rpx;
							font-size: 24rpx;
							line-height: 32rpx;
							color: #737373;
						}
					}
				}
				.face{
					width: 100vw;
					height: 500rpx;
				}
			}
			.new_info{
				display: flex;
				align-items: center;
				justify-content: center;
				padding: 0rpx 20rpx;
				position: absolute;
				left: 50rpx;
				top: -60rpx;
				height: 50rpx;
				font-size: 28rpx;
				text-align: center;
				background-color: #fff;
				color: #22c220;
				border-radius: 25rpx;
				box-shadow: 6rpx 6rpx 5rpx rgba(0, 0, 0, 0.1);
				text{
					margin-left: 10rpx;
				}
			}
		}
	
	    .voice_an{
	    	width: 300rpx;
	    	height: 300rpx;
	    	position: fixed;
	    	top: 50%;
	    	left: 50%;
	    	transform: translate(-50%,-55%);
	    	background-color: rgba(41,41,41,0.7);
	    	color: white;
	    	display: flex;
	    	flex-direction: column;
	    	align-items: center;
	    	text-align: center;
	    	border-radius: 10rpx;
	    	font-size: 25rpx;
	    	.text{
	    		padding-top: 30rpx;
	    	}
	    	@keyframes runVoice{
	    		0%{
	    			height: 10%;
	    		}
	    		20%{
	    			height: 50%;
	    		}
	    		50%{
	    			height: 100%;
	    		}
	    		80%{
	    			height: 50%;
	    		}
	    		100%{
	    			height: 0%;
	    		}
	    	}	
	    	.wave{
	    		width:6rpx;
	    		height: 100%;
	    		margin-left: 10rpx;
	    		border-radius: 50rpx;
	    		background-color: #999;
	    		vertical-align: middle;
	    		display: inline-block;
	    	}
	    	.voice_an_icon{
	    		width: 200rpx;
	    		height: 100rpx;
	    		line-height: 50rpx;
	    		margin: 50rpx 0;
	    	}
	    	.voice_an_icon #one{
	    		animation:runVoice 0.6s infinite 0.1s;
	    	}
	    	.voice_an_icon #two{
	    		animation:runVoice 0.6s infinite 0.3s;
	    	}
	    	.voice_an_icon #three{
	    		animation:runVoice 0.6s infinite 0.6s;
	    	}
	    	.voice_an_icon #four{
	    		animation:runVoice 0.6s infinite 0.1s;
	    	}
	    	.voice_an_icon #five{
	    		animation:runVoice 0.6s infinite 0.3s;
	    	}
	    	.voice_an_icon #six{
	    		animation:runVoice 0.6s infinite 0.6s;
	    	}
	    	.voice_an_icon #seven{
	    		animation:runVoice 0.6s infinite 0.1s;
	    	}
	    }
		
		.myVideos{
			display: flex;
			align-items: center;
			position: fixed;
			left: 0;
			top: 0;
			width: 100vw;
			height: 100vh;
			background-color: rgba(0, 0, 0, 0.5);
			z-index: 9999;
			video{
				width: 100vw;
			}
		}
	}
</style>