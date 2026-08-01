<template>
	<view class='box'>
		<view class="header" :style="{paddingTop: statusBarHeight + 'px'}">
			<view class="info">
				<view class="title">
					消息
				</view>
				<!-- <view class="text">
					清除消息
				</view> -->
				<view class="btn">
					<image src="/static/icon/chat/txl.png" mode="" @click="handleFriendList" v-if="identity === 0"></image>
					<image src="/static/icon/chat/add.png" mode="" @click="handleAddFriend" v-if="identity === 0"></image>
				</view>
			</view>
			<view class="tabs">
				<up-tabs :list="tabList" :current="current" @change="handleChangeTabs" lineWidth="30" lineColor="#f56c6c" :activeStyle="{
				            color: '#303133',
				            fontWeight: 'bold',
							fontSize: '30rpx'
				        }" :inactiveStyle="{
				            color: '#606266',
							fontSize: '30rpx'
				        }" itemStyle="padding-left: 15px; padding-right: 15px; height: 34px;">
				</up-tabs>
			</view>
		</view>
		<!-- 占位 -->
		<view :style="{width: '100%',height: `calc(170rpx + ${statusBarHeight+'px'})`}"></view>
		<!-- 内容 -->
		<view class="content">
			<swiper class="swiper" :current="current" @change="handleChangeSwiper" :style="{width: '100%',height: `calc(100vh - 170rpx - ${statusBarHeight+'px'})`}">
				<swiper-item :style="{overflowY: 'scroll'}">
					<!-- 聊天列表 -->
					<view class="chat">
						<view class="chat_item" @click="handleNewFriend" v-if="identity === 0">
							<view class="img">
								<image src="/static/icon/chat/friend.png" mode=""></image>
								<view class="tip" v-if="applyNum > 0">
									{{applyNum > 99 ? '···' : applyNum}}
								</view>
							</view>
							<view class="info">
								<view class="name">
									新的客户
								</view>
							</view>
						</view>
						<view class="chat_item" v-for="item in roomData" :key="item.room_id" @click="handleChatMessage(item)">
							<view class="img">
								<bc-image :src="handleImgUrl(item.room_image)" width="85" height="85" radius="10" errorImage="/static/status/np-friend.png"></bc-image>
								<view class="tip" v-if="item.unread_count > 0">
									{{item.unread_count > 99 ? '···' : item.unread_count}}
								</view>
							</view>
							<view class="info">
								<view class="name">
									{{item.room_name}}
								</view>
								<view class="text" v-if="getCQCodeType(item.content) === 'text'">
									{{item.content}}
								</view>
								<view class="text" v-else-if="getCQCodeType(item.content) === 'record'">
									[语音"]
								</view>
								<view class="text" v-else-if="getCQCodeType(item.content) === 'face'">
									[动画表情]
								</view>
								<view class="text" v-else-if="getCQCodeType(item.content) === 'video'">
									[视频]
								</view>
								<view class="text" v-else-if="getCQCodeType(item.content) === 'image'">
									[图片]
								</view>
								<view class="text" v-else-if="getCQCodeType(item.content) === 'order'">
									[订单]
								</view>
								<view class="text" v-else-if="getCQCodeType(item.content) === 'shop'">
									[店铺]
								</view>
								<view class="text" v-else-if="getCQCodeType(item.content) === 'goods'">
									[商品]
								</view>
							</view>
							<view class="time">
								{{messageTime(item.c_time)}}
							</view>
						</view>
					</view>
				</swiper-item>
				<swiper-item :style="{overflowY: 'scroll'}">
					<view class="swiper_order">
						<view class="order_box">
							<view class="order_title">
								<view class="text">
									我的订单
								</view>
								<view class="next" @click="handleGoAllOrder({name: '全部', id: 0}, 0)">
									<text>全部</text>
									<i class="t-icon t-icon-youbian1"></i>
								</view>
							</view>
							<view class="order_content">
								<view class="order_item" v-for="(item, index) in (identity === 1 ? customerTabOrder : tabOrder)" :key="item.id" @click="handleGoOrder(item, index)">
									<view class="img">
										<i :class="['t-icon', item.icon]"></i>
									</view>
									<view class="name">
										{{item.name}}
									</view>
								</view>
							</view>
						</view>
					</view>
				</swiper-item>
			</swiper>
		</view>
	</view>
</template>

<script setup>
	import { getUrlParam, handleImgUrl, pageSkipCheck } from '@/utils/tools.js'
    import { chatStore } from '@/store/chat.js'
	import { loginStore } from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		isLogin,
		userInfo,
		identity,
		companyInfo
	} = storeToRefs(loginInfo)
	const chatInfo = chatStore()
	import { messageTime } from "@/utils/tools.js"
	import {
		chitChatLatestMessageList
	} from '@/api/chat.js' 
	import {
		merchantCustomerApplyList
	} from '@/api/customer.js'
	const statusBarHeight = ref(0)
	const loadStatus = ref('loading')
	const orderLoadStatus = ref('loading')
	const tabList = ref([  
        { name: '聊天' },  
        { name: '订单' }
	])
	const tabOrder = ref([
		{ name: '待支付', id: 1, icon: 't-icon-a-ic_cashier_rec1x' },
		{ name: '待发货', id: 2, icon: 't-icon-a-ic_save1x1' },
		{ name: '待收货', id: 3, icon: 't-icon-delivery' },
		{ name: '已完成', id: 5, icon: 't-icon-a-ic_registration1x' },
		{ name: '已取消', id: 6, icon: 't-icon-information' }
	])
	const customerTabOrder = ref([
		{ name: '待支付', id: 1, icon: 't-icon-a-ic_cashier_rec1x' },
		{ name: '待发货', id: 2, icon: 't-icon-a-ic_save1x1' },
		{ name: '已完成', id: 3, icon: 't-icon-a-ic_registration1x' }
	])
	const params = reactive({
		desc: "yes",
		order_by: "id",
		page: 1,
		size: 20,
		keyword: '',
		room_type: 1,
		company: ''
	})
	const roomData = ref([])
	const orderData = ref([])
	const current = ref(0)
	const orderIndex = ref(0)
	const applyNum = ref(0)
	
	onLoad(() =>{
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight']
		
		// 判断用户身份，企业身份展示我的店页面
		uni.setTabBarItem({
		    index: 0,
			visible: (identity.value === 1 || identity.value === 2) ? false : true
		})
		uni.setTabBarItem({
		    index: 1,
			visible: identity.value === 2 ? false : true
		})
		uni.setTabBarItem({
		    index: 2,
			visible: identity.value === 2 ? false : true
		})
	})
	
	onShow(() =>{
		if(!isLogin.value){
			uni.redirectTo({
				url: "/pages/login/phoneLogin"
			})
		}else{
			// 设置消息角标
			chatInfo.setTabBadges()
			getRoomList()
			handleGetApplyNum()
		}
	})
	
	// 监听新消息角标变化，刷新聊天室列表
	watch(() => chatInfo.totalCount, (nVal, oVal) => {
		nextTick(() =>{
			getRoomList()
		})
	},{ immediate: true });
	
	onReachBottom(() =>{
		if(current.value === 0){
			if (loadStatus.value != 'loadmore') {
				return false
			}
			loadStatus.value = 'loading'
			params.page += 1
			setTimeout(() => {
				getRoomList()
			}, 100);
		}
	})
	
	const handleChatMessage = ((item) =>{
		uni.navigateTo({
			url: `/pages/chat/chatMessage?id=${item.room_id}&otherUserId=${item.other_user_id}&name=${item.room_name}&unread_count=` + item.unread_count
		})
	})
	
	const handleNewFriend = (() =>{
		uni.navigateTo({
			url: "/pages/chat/friend/newFriend"
		})
	})
	
	const handleFriendList = (() =>{
		uni.navigateTo({
			url: "/pages/home/customerManage/index"
		})
	})
	
	const handleAddFriend = (() =>{
		uni.navigateTo({
			url: "/pages/chat/friend/addFriend"
		})
	})
	
	const handleScan = (() =>{
		uni.scanCode({
			onlyFromCamera: true,
			success: (res) => {
				if(!res.result){
					uni.$u.toast("扫码失败，请重试");
					return
				}
				let employeeId = getUrlParam(res.result, 'employeeId')
				let companyId = getUrlParam(res.result, 'companyId')
				let companyName = getUrlParam(res.result, 'companyName')
				let phone = getUrlParam(res.result, 'phone')
				uni.navigateTo({
					url: `/pages/login/Invite/index?phone=${phone}&employeeId=${employeeId}&companyId=${companyId}&companyName=${companyName}`
				})
			}
		});
	})
	
	const handleChangeTabs = ((e) =>{
		current.value = e.index
	})
	
	const handleChangeSwiper = ((e) =>{
		current.value = e.detail.current
	})
	
	const handleGoAllOrder = ((item, index) =>{
		if(identity.value === 1){
			uni.navigateTo({
				url: `/pages/order/customerOrder?id=${item.id}&index=${index}`
			})
		}else{
			pageSkipCheck('查看订单', 'page', '查看订单', `/pages/order/index?id=${item.id}&index=${index}`)
		}
	})
	
	const handleGoOrder = ((item, index) =>{
		if(identity.value === 1){
			uni.navigateTo({
				url: `/pages/order/customerOrder?id=${item.id}&index=${index + 1}`
			})
		}else{
			pageSkipCheck('查看订单', 'page', '查看订单', `/pages/order/index?id=${item.id}&index=${index + 1}`)
		}
	})
	
	const getRoomList = (() =>{
		loadStatus.value = 'loading'
		if(identity.value === 1){ // 客户身份时仅能与选择的公司聊天
			params.company = companyInfo.value.company
		}
		chitChatLatestMessageList(params).then((res) => {
			if (params.page == 1) {
				roomData.value = res.list
			} else {
				roomData.value = [...roomData.value, ...res.list]
			}
			if (roomData.value.length === 0) {
				loadStatus.value = 'empty';
			} else if (res.list.length < params.size) {
				loadStatus.value = 'nomore';
			} else if (res.count === roomData.value.length) {
				loadStatus.value = 'nomore';
			} else {
				loadStatus.value = 'loadmore';
			}
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	
	// 获取客户申请数量
	const handleGetApplyNum = (() =>{
		merchantCustomerApplyList({
			desc: "yes",
			order_by: "id",
			page: 1,
			size: 1,
			keyword: "",
			employee_id: userInfo.value.user_id,
			status: 1
		}).then(res => {
			applyNum.value = res.count
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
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
</script>

<style>
	page {
		background-color: #f0f3f8;
	}
</style>
<style lang='scss' scoped>
	.box {
		width: 100%;

		.header {
			position: fixed;
			left: 0;
			top: 0;
			width: 100%;
			height: 170rpx;
			background-color: #fff;
			z-index: 9;

			.info {
				padding: 20rpx 20rpx 20rpx 30rpx;
				display: flex;
				align-items: center;
				justify-content: space-between;
				width: 100%;
				height: 100rpx;
				background-color: #fff;

				.title {
					font-size: 34rpx;
					font-weight: bold;
				}

				.text {
					margin: 0rpx 10rpx;
					font-size: 26rpx;
					color: #777;
					flex: 1;
				}

				.btn {
					display: flex;
					align-items: center;
					height: 100%;
					image {
						padding-left: 30rpx;
						width: 50rpx;
						height: 50rpx;
					}
				}
			}
			.tabs{
				height: 70rpx;
				background-color: #fff;
				border-bottom: 1rpx solid #f0f3f8;
				::v-deep .u-tabs__wrapper__nav__item{
					width: 50%;
					height: 70rpx !important;
					font-size: 30rpx !important;
				}
			}
		}
		.content{
			.swiper{
				.chat{
					padding: 0rpx 30rpx;
					background-color: #fff;
					.chat_item{
						padding: 25rpx 0rpx;
						display: flex;
						align-items: center;
						justify-content: space-between;
						border-bottom: 1rpx solid #f0f3f8;
						.img{
							position: relative;
							width: 85rpx;
							height: 85rpx;
							image{
								width: 85rpx;
								height: 85rpx;
								border-radius: 10rpx;
								vertical-align: bottom;
							}
							.tip{
								position: absolute;
								right: -5rpx;
								top: -5rpx;
								background-color: red;
								color: #fff;
								height: 33rpx;
								width: 33rpx;
								font-size: 24rpx;
								border-radius: 50%;
								text-align: center;
								line-height: 33rpx;
							}
						}
						.info{
						    margin: 0rpx 20rpx;
							flex: 1;
							.name{
								margin-bottom: 5rpx;
								font-size: 32rpx;
								color: #151515;
							}
							.text{
								font-size: 26rpx;
								color: #b2b0b1;
							}
						}
						.time{
							font-size: 24rpx;
							color: #b2b2b2;
						}
					}
				}
			    
			    .swiper_order{
					padding: 20rpx;
					.order_box{
						padding: 0rpx 20rpx;
						background-color: #fff;
						border-radius: 20rpx;
						.order_title{
							padding: 15rpx 0rpx;
							display: flex;
							align-items: center;
							justify-content: space-between;
							border-bottom: 1rpx solid #f0f3f8;
							.text{
								font-size: 28rpx;
								color: #333;
							}
							.next{
								display: flex;
								align-items: center;
								font-size: 24rpx;
								color: #666;
								i{
									margin-left: 5rpx;
									width: 20rpx;
									height: 20rpx;
								}
							}
						}
						.order_content{
							padding: 30rpx 0rpx 30rpx;
							display: flex;
							align-items: center;
							width: 100%;
							.order_item{
								display: flex;
								flex-direction: column;
								justify-content: center;
								align-items: center;
								width: 20%;
								.img{
									i{
										margin-left: 5rpx;
										width: 50rpx;
										height: 50rpx;
										color: #ccc;
									}
								}
								.name{
									margin-top: 5rpx;
									font-size: 26rpx;
									color: #333;
								}
							}
						}
					}
				}
			}
		}
	}
</style>