<template>
    <view :class="['box', isMy ? 'my_item' : 'no_my_item']">
		<view class="loading_left" v-if="data.is_send && isMy">
			<i class="loading_icon t-icon t-icon-jiazaizhong" v-if="data.is_send === 'loading'"></i>
			<i class="t-icon t-icon-fasongshibai" v-else-if="data.is_send === 'error'" style="color: red;"></i>
		</view>
		<!-- 文本 -->
        <view :class="['text', isMy ? 'is_my' : '']" v-if="type === 1">
			<view class="">{{data.content}}</view>
		</view>
		<!-- 语音 -->
		<view :class="['record', isMy ? 'is_my' : '']" v-else-if="type === 2" @click="handlePlay">
			<view class="record_item" :style="{'justifyContent': 'flex-end', width: `calc(80rpx + ${extractParamValue(data.content, 'time') * 2 + 'rpx'})`}" v-if="isMy">
				<text>{{extractParamValue(data.content, 'time')}}"</text>
				<image :class="[data.isPlay ? 'voice_icon_right_an' : '']" src="/static/icon/chat/right_record.png" mode=""></image>
			</view>
			<view class="record_item" :style="{'justifyContent': 'flex-start', width: `calc(80rpx + ${extractParamValue(data.content, 'time') * 2 + 'rpx'})`}" v-else>
				<image :class="[data.isPlay ? 'voice_icon_left_an' : '']" src="/static/icon/chat/left_record.png" mode=""></image>
				<text>"{{extractParamValue(data.content, 'time')}}</text>
			</view>
		</view>
		<!-- 表情 -->
		<view class="face" v-else-if="type === 3">
			<image :src="'/static/icon/chat/face/'+ extractParamValue(data.content, 'file') +'.png'" mode="widthFix"></image>
		</view>
		<!-- @用户 -->
		<view class="text" v-else-if="type === 4">@用户</view>
		
		<!-- 视频 -->
		<view class="video" v-else-if="type === 5" @click="handleVideo(extractParamValue(data.content, 'file'))">
			<up-icon name="play-right-fill" color="#fff" size="50rpx"></up-icon>
		</view>
		<!-- 图片 -->
		<view class="image" v-else-if="type === 6">
			<image :src="extractParamValue(data.content, 'file')" mode="widthFix" @click="previewImage(extractParamValue(data.content, 'file'))"></image>
		</view>
		<!-- 订单 -->
		<view class="order" v-else-if="type === 7" @click="handleOrder(extractFileValue(data.content, 'file'))">
			<view class="top">
				<view class="img">
					<bc-image :src="extractFileValue(props.data.content).goodsImage" width="80" height="80" radius="10"></bc-image>
				</view>
				<view class="info">
					<view class="order_name bc-line-1">
						{{extractFileValue(props.data.content).goodsName ? extractFileValue(props.data.content).goodsName : ''}}
					</view>
					<view class="order_text bc-line-1">
						{{extractFileValue(props.data.content).orderStatusInfo}}
					</view>
				</view>
			</view>
			<view class="bottom bc-line-1">
				订单编号：{{extractFileValue(props.data.content).orderNo}}
			</view>
		</view>
		<!-- 店铺 -->
		<view class="shop" v-else-if="type === 8">店铺</view>
		<!-- 商品 -->
		<view class="goods" v-else-if="type === 9">商品</view>
    </view>
</template>

<script setup>
	import {
		loginStore
	} from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		identity
	} = storeToRefs(loginInfo)
	const emit = defineEmits(['playVioce', 'playVideo']);
	const props = defineProps({
		data: {
			type: Object,
			default: {}
		},
		isMy: {
			type: Boolean,
			default: true
		}
	});
	const type = ref(0)
	const videoPlay = ref(false)
	const orderInfo = ref(null)
	
	const regex = /^\[CQ:/;
	
	let messageType = getCQCodeType(props.data.content)
	// console.log(messageType);
	if(messageType === 'text'){ // 普通文本
		type.value = 1
	}else if(messageType === 'record'){
		type.value = 2
	}else if(messageType === 'face'){
		type.value = 3
	}else if(messageType === 'at'){
		type.value = 4
	}else if(messageType === 'video'){
		type.value = 5
	}else if(messageType === 'image'){
		type.value = 6
	}else if(messageType === 'order'){
		type.value = 7
	}else if(messageType === 'shop'){
		type.value = 8
	}else if(messageType === 'goods'){
		type.value = 9
	}
	
	// 播放语音
	const handlePlay = (() =>{
		let url = extractParamValue(props.data.content, 'file')	
		emit('playVioce', url, props.data.message_id)
	})
	// 预览图片
	const previewImage = ((url) =>{
		uni.previewImage({
		    urls: [url]
		});
	})
	// 播放视频
	const handleVideo = ((url) =>{
		emit('playVideo', url)
	})
	// 订单跳转
	const handleOrder = ((item) =>{
		if(identity.value === 0){ // 判断是客户还是业务员
			uni.navigateTo({
				url: "/pages/order/orderDetail?id=" + item.orderId
			})
		}else{
			uni.navigateTo({
				url: "/pages/order/customerOrderDetail?id=" + item.orderId
			})
		}
	})
	
	// 检验
	function getCQCodeType(str) {
	    // 使用正则表达式检查字符串是否以 [CQ: 开头并提取类型
	    const regex = /^\[CQ:(\w+),/;
	    const match = str.match(regex);
	
	    if (!match) {
	        return 'text'; // 不符合 [CQ:xxxxx, 格式
	    }
	
	    return match[1]; // 返回提取到的类型
	}
	// 根据条件提取值
	function extractParamValue(str, param) {
	    // 去除中括号
	    str = str.replace(/[\[\]]/g, '');
	    
	    // 正则表达式提取参数值
	    const regex = new RegExp(`${param}=([^,]+)`);
	    const match = str.match(regex);
	    
	    return match ? match[1] : null;
	}
	
	function extractFileValue(str) {  
	  const regex = /file=({[^}]*})/;  
	  const match = str.match(regex);  
	  if (match && match[1]) {  
	    try {  
	      return JSON.parse(match[1]);  
	    } catch (error) {  
	      console.error('解析 file= 后面的 JSON 字符串时出错:', error);  
	      return null; // 或者抛出一个错误  
	    }  
	  } else {  
	    return null;  
	  }  
	}  
</script>

<style lang='scss' scoped>
    .box{
		position: relative;
		display: inline-block;
		color: #333;
		.text{
			display: inline-block;
			padding: 20rpx;
			background-color: #fff;
			font-size: 32rpx;
			min-height: 80rpx;
			line-height: 40rpx;
			border-radius: 10rpx;
		}
		
		.record{
			display: inline-block;
			padding: 20rpx;
			background-color: #fff;
			height: 80rpx;
			border-radius: 10rpx;
			
			.record_item{
				display: flex;
				align-items: center;
				
				image{
					width: 32rpx;
					height: 32rpx;
				}
			}
		}
		.voice_icon_right_an {
			animation: voiceAn_right 1s linear alternate infinite;
		}
		.voice_icon_left_an {
			animation: voiceAn_left 1s linear alternate infinite;
		}
		@keyframes voiceAn_right {
			0% {
				opacity: 0;
			}
		
			60% {
				opacity: 1;
			}
		
			100% {
				opacity: 0;
			}
		}
		
		@keyframes voiceAn_left {
			0% {
				opacity: 0;
			}
		
			60% {
				opacity: 1;
			}
		
			100% {
				opacity: 0;
			}
		}
		
		.video{
			display: flex;
			align-items: center;
			justify-content: center;
			width: 200rpx;
			height: 300rpx;
			background-color: #000;
			border-radius: 5rpx;
		}
		
		.image{
			width: 200rpx;
			image{
				max-width: 200rpx;
			}
		}
		
		.face{
			width: 150rpx;
			image{
				width: 150rpx;
				height: 150rpx;
			}
		}
		
		.is_my{
			background-color: #93ec69;
		}
		
		.loading_left{
			margin-right: 5px;
			display: flex;
			align-items: center;
			justify-content: center;
			.loading_icon{
				animation: rotate 1s linear infinite;
			}
			@keyframes rotate {
			    from {
			        transform: rotate(0deg);
			    }
			    to {
			        transform: rotate(360deg);
			    }
			}
		}
		
		.order{
			padding: 10rpx 20rpx;
			width: 450rpx;
			background-color: #fff;
			border-radius: 5rpx;
			.top{
				padding: 6rpx 0rpx;
				display: flex;
				align-items: center;
				border-bottom: 1rpx solid #f3f4f6;
				.img{
					margin-right: 10rpx;
				}
				.info{
					flex: 1;
					.order_name{
						color: #333;
						font-size: 26rpx;
					}
					.order_text{
						color: #666;
						font-size: 26rpx;
					}
				}
			}
			.bottom{
				margin-top: 5rpx;
				font-size: 26rpx;
				color: #999;
			}
		}
	}
	
	.my_item{
		display: flex;
		justify-content: flex-end;
	}
	.no_my_item{
		display: flex;
		justify-content: flex-start;
	}
</style>