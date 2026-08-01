<template>
	<view class="box">
		<bc-title title="推广员列表" :border="false"></bc-title>
		<view class="search" :style="{top: `calc(${statusBarHeight + 44}px)`}">
			<view class="item">
				<up-search placeholder="请输入关键词" v-model="params.key_word" height="60rpx" shape="square" @search="handleSearch" @custom="handleSearch"></up-search>
			</view>
		</view>
		<view style="width: 100%;height: 90rpx;"></view>
		<view class="content">
			<view class="item" v-for="item in arrList" :key="item.id">
				<view class="title">
					<text class="bc-line-2">{{item.name}}</text>
				</view>
				<view class="info">
					<view class="info_content">
						<view class="info_item">
							<view>号码：</view>
							<view>{{item.phone}}</view>
						</view>
						<view class="info_item">
							<view>等级：</view>
							<view>{{item.level_info}}</view>
						</view>
						<view class="info_item">
							<view>推广次数：</view>
							<view>{{item.transfer_count}}</view>
						</view>
						<view class="info_item">
							<view>成功推广次数：</view>
							<view>{{item.transfer_success_count}}</view>
						</view>
						<view class="info_item">
							<view>下级推广员：</view>
							<view>{{item.next_promotion_count}}</view>
						</view>
						<view class="info_item">
							<view>总分润金额：</view>
							<view>{{item.amount}}元</view>
						</view>
						<view class="info_item">
							<view>分润订单总数：</view>
							<view>{{item.order}}</view>
						</view>
					</view>
				</view>
			</view>
			<bc-loadmore bgColor="#f3f4f6" :status="loadStatus"></bc-loadmore>
		</view>
		<view class="btns">
			<view class="" @click="handleInvitation">
				邀请推广员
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
					<view class="btn_item" @click="handleSave">
						<view style="display: flex;">
							<up-icon name="download" color="#343537" size="35rpx"></up-icon>
							<text>保存到手机分享给微信好友</text>
						</view>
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
		merchantPromotionSharingBindingListView
	} from '@/api/activity.js'
	import {
		loginStore
	} from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		userInfo
	} = storeToRefs(loginInfo)
	
	const statusBarHeight = ref('')
	const loadStatus = ref('loading')
	const params = reactive({
		desc: "yes",
		order_by: "id",
		page: 1,
		size: 20,
		key_word: "",
		search_type: 0, //  0:全部 1:一级推广员 2:二级推广员
		user_id: "",
		company_id: ""
	})
	const arrList = ref([])
	const safeAreaBottom = ref(0)
	const qrUrl = ref('')
	const uqrcodes = ref()
	const showPop = ref(false)
	const titleTip = ref('')
	const contentTip = ref('')
	const showTip = ref(false)
	
	onLoad(() => {
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight']
		safeAreaBottom.value = uni.getSystemInfoSync().safeAreaInsets.bottom
		params.user_id = userInfo.value.user_id
		qrUrl.value = `https://erp.tevv.com.cn/sp/?phone=${userInfo.value.mobile}&type=isBcnz`
		getList()
	})
	
	onReachBottom(() =>{
		if (loadStatus.value != 'loadmore') {
			return false
		}
		loadStatus.value = 'loading'
		params.page += 1
		setTimeout(() => {
			getList()
		}, 100);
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
		arrList.value = []
		params.page = 1
		getList()
	})
	
	const getList = (() =>{
		loadStatus.value = 'loading'
		merchantPromotionSharingBindingListView(params).then((res) => {
			if (params.page == 1) {
				arrList.value = res.list
			} else {
				arrList.value = [...arrList.value, ...res.list]
			}
			if (arrList.value.length === 0) {
				loadStatus.value = 'empty';
			} else if (res.list.length < params.size) {
				loadStatus.value = 'nomore';
			} else if (res.count === arrList.value.length) {
				loadStatus.value = 'nomore';
			} else {
				loadStatus.value = 'loadmore';
			}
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
<style lang="scss" scoped>
	.box {
		.search{
			position: fixed;
			top: 0;
			left: 0;
			padding: 0rpx 20rpx;
			display: flex;
			align-items: center;
			width: 100%;
			height: 90rpx;
			background-color: #fff;
			z-index: 999;
			.item{
				flex: 1;
			}
		}
		.content {
			padding: 0rpx 20rpx;
			padding-bottom: 150rpx;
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
					width: 100%;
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