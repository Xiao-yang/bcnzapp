<template>
	<view class="box">
		<bc-title title="扫码认证"></bc-title>
		<view class="content">
			<view class="bg">
				<view class="scan">
					<view class="img">
						<view class="border_1"></view>
						<view class="border_2"></view>
						<view class="border_3"></view>
						<view class="border_4"></view>
						<view class="img_item">
							<uqrcode ref="uqrcodes" canvas-id="qrcode" :value="qrUrl" :options="{ margin: 10 }"></uqrcode>
						</view>
					</view>
					<view class="tip">
						请截图保存使用支付宝扫码申请认证
					</view>
					<view class="btn" @click="handleSave">
						<up-icon name="download" color="#343537" size="40rpx"></up-icon>
						<text>保存到手机</text>
					</view>
				</view>
			</view>
		</view>
		<bc-permission-tip :show="showTip" :title="titleTip" :content="contentTip"></bc-permission-tip>
	</view>
</template>

<script setup>
	import { requestAndroidPermission, gotoAppPermissionSetting } from '@/utils/permission.js'
	import config from '@/config/config.js'
	import {
		wsMiniMerchantLoginAndRegisterView
	} from '@/api/pay.js'
	
	import {
		loginStore
	} from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		userInfo
	} = storeToRefs(loginInfo)
	
	const titleTip = ref('')
	const contentTip = ref('')
	const showTip = ref(false)
	const uqrcodes = ref()
	const qrUrl = ref('')
	
	onLoad((option) => {
		getPayQr()
	})
	
	const getPayQr = (() =>{
		wsMiniMerchantLoginAndRegisterView({
			environment: '', // dev:测试 prod:生产
			company_id: userInfo.value.user_company_id,
			user_id: ''
		}).then(async res => {
			qrUrl.value = res
			handleOpen()
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	
	// 显示弹窗是生成二维码
	const handleOpen = (() => {
		uqrcodes.value.make({
			success: () => {
				console.log('生成成功');
			},
			fail: err => {
				console.log(err)
			}
		})
	})
	
	// 保存二维码
	const handleSave = (() => {
		//#ifdef APP-PLUS
		titleTip.value = '存储读取权限申请说明'
		contentTip.value = '我们将获取系统存储读取功能，用于保存图片到相册'
		const systemInfo = uni.getSystemInfoSync();
		if(systemInfo.platform === 'android'){
			showTip.value = true
			requestAndroidPermission('storage').then(res =>{
				if(res.data === 1){ //已有权限
					saveQrImg()
				}
			}).catch(err =>{
				uni.$u.toast(err.data);
			}).finally(() =>{
				showTip.value = false
			})
		}else{
			saveQrImg()
		}
		//#endif
		
		//#ifdef H5
		saveQrImg()
		//#endif
	})
	
	const saveQrImg = (() =>{
		uqrcodes.value.save({
			success: () => {
				uni.showToast({
					icon: 'success',
					title: '保存成功'
				});
			}
		});
	})
</script>

<style>
	page {
		background-color: #f6f7f9;
	}
</style>
<style lang="scss" scoped>
	.box {
		width: 100%;

		.content {
			width: 100%;
			.bg{
				position: relative;
				width: 100%;
				height: 800rpx;
				background-image: url('https://bcmarket.obs.cn-south-1.myhuaweicloud.com/files/d98ebec965c640028fc49f06a7df99a0.png');
				background-size: 100% 100%;
				.scan{
					display: flex;
					align-items: center;
					flex-direction: column;
					position: absolute;
					left: 50%;
					top: 100rpx;
					transform: translate(-50%, 5%);
					width: 82%;
					background-color: #fff;
					border-radius: 40rpx;
					.img{
						position: relative;
						margin: 100rpx 0rpx 0rpx;
						width: 380rpx;
						height: 360rpx;
						background-color: #fff;
						.img_item{
							position: absolute;
							left: 50%;
							top: 50%;
							transform: translate(-50%,-50%);
							display: flex;
							align-items: center;
							justify-content: center;
							width: 300rpx;
							height: 300rpx;
						}
						
						.border_1{
							position: absolute;
							left: -50rpx;
							top: -50rpx;
							width: 50rpx;
							height: 50rpx;
							border-top: 10rpx solid #00a0ac;
							border-left: 10rpx solid #00a0ac;
							border-radius: 20rpx 0rpx 0rpx;
						}
						.border_2{
							position: absolute;
							right: -50rpx;
							top: -50rpx;
							width: 50rpx;
							height: 50rpx;
							border-top: 10rpx solid #00a0ac;
							border-right: 10rpx solid #00a0ac;
							border-radius: 0rpx 20rpx 0rpx 0rpx;
						}
						.border_3{
							position: absolute;
							right: -50rpx;
							bottom: -50rpx;
							width: 50rpx;
							height: 50rpx;
							border-bottom: 10rpx solid #00a0ac;
							border-right: 10rpx solid #00a0ac;
							border-radius: 0rpx 0rpx 20rpx 0rpx;
						}
						.border_4{
							position: absolute;
							left: -50rpx;
							bottom: -50rpx;
							width: 50rpx;
							height: 50rpx;
							border-bottom: 10rpx solid #00a0ac;
							border-left: 10rpx solid #00a0ac;
							border-radius: 0rpx 0rpx 0rpx 20rpx;
						}
					}
					.tip{
						margin: 100rpx 0rpx 20rpx;
						font-size: 30rpx;
						font-weight: bold;
						color: #10a6b1;
					}
					.btn{
						padding: 10rpx 20rpx;
						display: flex;
						align-items: center;
						justify-content: center;
						width: 50%;
						text-align: center;
						text{
							font-size: 28rpx;
						}
					}
				}
			}
		}
	}
</style>
