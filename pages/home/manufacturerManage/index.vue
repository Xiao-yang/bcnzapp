<template>
    <view class='box'>
		<bc-title title="厂商列表" :border="false"></bc-title>
		<view class="search">
			<view class="item">
				<up-search placeholder="厂商名称" v-model="params.key_word" height="60rpx" shape="square" @search="handleSearch" @custom="handleSearch"></up-search>
			</view>
		</view>
		<view class="content">
			<scroll-view
			    @scrolltolower="handleLoad"
			    scroll-y="true"
				class="list"
			    :style="{height: `calc(100vh - ${statusBarHeight + 44}px - 160rpx)`}">
				<view class="item" v-for="(item, index) in entryList" :key="item.id">
					<view class="title">
						<text class="bc-line-2">{{item.company_name}}</text>
					</view>
					<view class="info">
						<view class="info_content">
							<view class="info_item">
								<view>统一社会代码：</view>
								<view>{{item.company_code}}</view>
							</view>
							<view class="info_item">
								<view>农药经营许可：</view>
								<view>{{item.license_code}}</view>
							</view>
							<view class="info_item">
								<view>联系人名称：</view>
								<view>{{item.contact_person_name}}</view>
							</view>
							<view class="info_item">
								<view>联系人电话：</view>
								<view>{{item.contact_person_phone}}</view>
							</view>
						</view>
					</view>
				</view>
				<bc-loadmore :status="loadStatus" iconColor="#f56c6c" bgColor=""></bc-loadmore>
			</scroll-view>
		</view>
		<view class="btns">
			<view class="" @click="handleInvitation">
				邀请厂商
			</view>
		</view>
		<up-popup :show="showPop" mode="center" @close="showPop = false" @open="handleOpen">
			<view class="pop">
				<view class="center">
					<uqrcode ref="uqrcodes" canvas-id="qrcode" :value="qrUrl" :options="{ margin: 10 }"></uqrcode>
				</view>
				<view class="tip">
					邀请厂商扫一扫上面的二维码。
				</view>
				<view class="btn">
					<view class="btn_item" @click="handleShare">
						<up-icon name="weixin-fill" color="#3ebb07" size="35rpx"></up-icon>
						<text>分享至微信</text>
					</view>
					<view class="btn_item" @click="handleSave">
						<up-icon name="download" color="#343537" size="35rpx"></up-icon>
						<text>保存到手机</text>
					</view>
				</view>
			</view>
		</up-popup>
		<bc-permission-tip :show="showTip" :title="titleTip" :content="contentTip"></bc-permission-tip>
    </view>
</template>

<script setup>
	import { requestAndroidPermission, gotoAppPermissionSetting } from '@/utils/permission.js'
	import {
		loginStore
	} from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		userInfo
	} = storeToRefs(loginInfo)
	import {
		factoryEntryList
	} from '@/api/home.js' 
	
    const statusBarHeight = ref('')
	const loadStatus = ref('loading')
	const params = reactive({
		page: 1,
		size: 20,
		desc: "123",
		order_by: "id",
		key_word: "",
		user_id : ""
	})
	const entryList = ref([])
	const uqrcodes = ref()
	const qrUrl = ref('')
	const showPop = ref(false)
	const titleTip = ref('')
	const contentTip = ref('')
	const showTip = ref(false)
	
	onLoad(() =>{
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight']
		params.user_id = userInfo.value.user_id
		qrUrl.value = `https://erp.tevv.com.cn/inventManufacturer/?companyName=${userInfo.value.user_company_name}&userId=${userInfo.value.user_id}`
		getEntryList()
	})
	
	const handleInvitation = (() =>{
		showPop.value = true
	})
	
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
	
	const handleShare = (() =>{
		const link = `https://erp.tevv.com.cn/inventManufacturer/?companyName=${userInfo.value.user_company_name}&userId=${userInfo.value.user_id}`
		// #ifdef APP-PLUS
		uni.share({
			provider: "weixin",
			title: '邀请入驻',
			scene: "WXSceneSession",
			type: 0,
			summary: userInfo.value.user_company_name + '邀您入驻宝秤宝乡通',
			href: link,
			imageUrl: '/static/logo.png',
			success: (res) => {
				console.log("success:" + JSON.stringify(res));
			},
			fail: (err) => {
				console.log("fail:" + JSON.stringify(err));
			}
		});
		// #endif
		
		// #ifdef H5
		uni.$u.toast('请在APP上操作')
		// #endif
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
	
	const handleSearch = (() =>{
		entryList.value = []
		params.page = 1
		getEntryList()
	})
	
	const getEntryList = (() => {
		loadStatus.value = 'loading'
		factoryEntryList(params).then(res => {
			if (params.page == 1) {
				entryList.value = res.list
			} else {
				entryList.value = [...entryList.value, ...res.list]
			}
			if (entryList.value.length === 0) {
				loadStatus.value = 'empty';
			} else if (res.list.length < params.size) {
				loadStatus.value = 'nomore';
			} else if (res.count === entryList.value.length) {
				loadStatus.value = 'nomore';
			} else {
				loadStatus.value = 'loadmore';
			}
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	
	const handleLoad = (() => {
		if (loadStatus.value != 'loadmore') {
			return false
		}
		loadStatus.value = 'loading'
		params.page += 1
		setTimeout(() => {
			getEntryList()
		}, 100);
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
		.search{
			padding: 0rpx 20rpx;
			display: flex;
			align-items: center;
			width: 100%;
			height: 90rpx;
			background-color: #fff;
			.item{
				flex: 1;
			}
		}
		.content{
			width: 100%;
			.list{
				padding: 0rpx 20rpx;
				padding-bottom: 110rpx;
				box-sizing: border-box;
				.item {
					margin-top: 15rpx;
					padding: 20rpx;
					color: #333;
					background-color: #fff;
					border-radius: 20rpx;
					.title{
						display: flex;
						justify-content: space-between;
						align-items: center;
						margin-bottom: 15rpx;
						font-size: 30rpx;
						padding-bottom: 10rpx;
						border-bottom: 1rpx solid #f8f8f8;
						text{
							flex: 1;
						}
					}
								
					.info {
						padding: 0rpx 10rpx;
						display: flex;
						
						width: 100%;
						font-size: 28rpx;
						color: #92959b;
						
						.info_content{
							flex: 1;
							.info_item{
								margin-bottom: 5rpx;
								display: flex;
								width: 100%;
								view:nth-child(1){
								}
								view:nth-child(2){
									flex: 1;
									color: #333;
								}
							}
						}
					}
					.btns{
						display: flex;
						align-items: center;
						justify-content: flex-end;
						width: 100%;
						view{
							margin-left: 20rpx;
							padding: 10rpx 25rpx;
							font-size: 26rpx;
							color: #fff;
							border-radius: 5rpx;
							background-color: #00a0ac;
						}
					}
				}
			}
		}
		.btns {
			position: fixed;
			left: 0;
			bottom: 0;
			width: 100%;
			height: 110rpx;
			background-color: #fff;
			border-top: 1rpx solid #f8f8f8;
		
			view {
				margin: 0 auto;
				display: flex;
				align-items: center;
				justify-content: center;
				margin-top: 15rpx;
				width: 90%;
				height: 80rpx;
				background-color: #fd7d7d;
				color: #fff;
				font-size: 28rpx;
			}
		}
		.pop {
			padding: 60rpx 60rpx 20rpx;
			width: 80vw;
			background-color: #fff;
			.center {
				margin: 60rpx auto 10rpx;
				display: flex;
				align-items: center;
				justify-content: center;
				width: 50vw;
				height: 50vw;
			}
		
			.tip {
				margin-top: 30rpx;
				font-size: 24rpx;
				color: #b8b8b8;
				text-align: center;
			}
		
			.btn {
				margin: 70rpx 0rpx 20rpx;
				width: 100%;
				display: flex;
				align-items: center;
		
				.btn_item {
					padding: 10rpx 20rpx;
					display: flex;
					align-items: center;
					justify-content: center;
					width: 50%;
					text-align: center;
		
					text {
						flex: 1;
						font-size: 28rpx;
					}
				}
			}
		}
	}
</style>