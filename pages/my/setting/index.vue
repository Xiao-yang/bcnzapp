<template>
    <view class='box'>
        <bc-title title="设置"></bc-title>
		<view class="content">
			<view class="cell" @click="handleGo(1)">
				<view class="title">
					版本介绍
				</view>
				<view class="text">
					<u-icon name="arrow-right" color="#666" size="30rpx"></u-icon>
				</view>
			</view>
			<view class="cell" @click="handleGo(2)">
				<view class="title">
					关于我们
				</view>
				<view class="text">
					<u-icon name="arrow-right" color="#666" size="30rpx"></u-icon>
				</view>
			</view>
			<view class="cell" style="margin-top: 20rpx;" v-if="loginInfo.isLogin" @click="handleGo(3)">
				<view class="title">
					注销账号
				</view>
				<view class="text">
					<text>注销后无法恢复，请谨慎操作</text>
					<u-icon name="arrow-right" color="#666" size="30rpx"></u-icon>
				</view>
			</view>
		</view>
		<view class="btn" v-if="loginInfo.isLogin">
			<view class="" @click="handleLogout">
				退出当前账号
			</view>
		</view>
		<up-popup :show="show">
		    <view class="pop">
				<view class="time">
					<view>{{time > 0 ? time : '注销后无法恢复'}}</view>
					<view>注销后无法恢复，请谨慎操作</view>
				</view>
		        <view class="btns">
		        	<view class="" :style="{backgroundColor: time === 0 ? '#fa675c' : '#ccc'}" @click="handleLogoOff">
		        		确认注销
		        	</view>
					<view class="" @click="show = false">
						我再想想
					</view>
		        </view> 
		    </view>
		</up-popup>
    </view>
</template>

<script setup>
	import { mqttDisconnect } from '@/utils/mqtt.js'
	import { loginStore } from '@/store/login.js'
	import { chatStore } from '@/store/chat.js'
	import { logout, logoff } from '@/api/user.js'
	const loginInfo = loginStore()
	const chatInfo = chatStore()
	
	const show = ref(false)
	const time = ref(10)
	const timer = ref(null)
	
	onUnload(() =>{
		clearInterval(timer.value)
	})
	
	// 退出登录
	const handleLogout = (() => {
		uni.showModal({
			title: '提示',
			content: '确定要退出登录吗',
			success: (res) => {
				if (res.confirm) {
					logout().then(res => {
						// 当有手动切换环境时，退出登录需要重启app
						if(uni.getStorageSync('storageConfig')){
							uni.removeStorageSync('storageConfig')
							// #ifdef APP
							 plus.runtime.restart();
							// #endif
							// #ifdef H5
							 location.reload()
							// #endif
						}
						// 退出登录断开mqtt
						mqttDisconnect()
						// 重置pinia数据
						loginInfo.$reset()
						chatInfo.$reset()
						// 清除所有本地数据
						uni.clearStorageSync()
						// 刷新所有页面
						uni.reLaunch({
							url: "/pages/my/index"
						})
					}).catch(err => {
						uni.$u.toast(err.msg);
					})
				}
			}
		});
	})
	
	const handleGo = ((index) =>{
		if(index === 1){
			uni.navigateTo({
				url: "/pages/my/about/versions"
			})
		}else if(index === 2){
			uni.navigateTo({
				url: "/pages/my/about/introduce"
			})
		}else if(index === 3){
			uni.showModal({
				title: '提示',
				content: '注销后无法恢复，请谨慎操作',
				success: (res) => {
					if (res.confirm) {
						show.value = true
						time.value = 10
						setTime()
					}
				}
			});
		}
	})
	
	const handleLogoOff = (() =>{
		if(time.value <= 0){
			logoff().then(res => {
				show.value = false
				uni.$u.toast('注销成功');
				// 当有手动切换环境时，退出登录需要重启app
				if(uni.getStorageSync('storageConfig')){
					uni.removeStorageSync('storageConfig')
					// #ifdef APP
					 plus.runtime.restart();
					// #endif
					// #ifdef H5
					 location.reload()
					// #endif
				}
				// 退出登录断开mqtt
				mqttDisconnect()
				// 重置pinia数据
				loginInfo.$reset()
				chatInfo.$reset()
				// 清除所有本地数据
				uni.clearStorageSync()
				// 刷新所有页面
				uni.reLaunch({
					url: "/pages/my/index"
				})
			}).catch(err => {
				uni.$u.toast(err.msg);
			})
		}
	})
	
	const setTime = (() =>{
		clearInterval(timer.value)
		timer.value = setInterval(() =>{
			if(time.value === 0){
				clearInterval(timer.value)
			}else{
				time.value = time.value - 1
			}
		},1000)
	})
</script>

<style>
	page{
		background-color: #f3f4f6;
	}
</style>
<style lang='scss' scoped>
    .box {
    	width: 100%;
    
    	.content {
    		width: 100%;
    
    		.cell {
    			padding: 25rpx 20rpx;
    			display: flex;
    			align-items: center;
    			justify-content: space-between;
    			background-color: #fff;
    			border-bottom: 1rpx solid #f3f4f6;
    
    			.title {
    				font-size: 28rpx;
    				color: #666;
    			}
    
    			.text {
    				display: flex;
    				align-items: center;
    				justify-content: flex-end;
    				font-size: 26rpx;
    				color: #666;
    
    				image {
    					width: 50rpx;
    					height: 50rpx;
    				}
    			}
    		}
    	}
		.btn{
			display: flex;
			align-items: center;
			justify-content: center;
			position: fixed;
			left: 0;
			bottom: 0;
			width: 100%;
			height: 100rpx;
			background-color: #fff;
			border-top: 1rpx solid #f3f4f6;
			view{
				display: flex;
				align-items: center;
				justify-content: center;
				width: 90%;
				height: 75rpx;
				background-color: #fa675c;
				color: #fff;
				font-size: 28rpx;
				border-radius: 5rpx;
			}
		}
        .pop{
			padding: 20rpx;
			.time{
				padding: 150rpx 0rpx;
				text-align: center;
				view:nth-child(1){
					margin-bottom: 20rpx;
					font-size: 80rpx;
					color: red;
				}
				view:nth-child(2){
					font-size: 28rpx;
					color: red;
				}
			}
			.btns{
				display: flex;
				align-items: center;
				justify-content: space-between;
				view{
					width: 48.5%;
					height: 80rpx;
					color: #fff;
					text-align: center;
					line-height: 80rpx;
				}
				view:nth-child(1){
					background-color: #ccc;
				}
				view:nth-child(2){
					background-color: $theme-color;
				}
			}
		}
	}
</style>