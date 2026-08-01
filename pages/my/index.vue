<template>
	<view class='box'>
		<view class="content" :style="{paddingTop: `calc(${statusBarHeight+'px'} + 40rpx)`}">
			<view class="info">
				<view class="img">
					<bc-image :src="userInfo.user_image"  width="120" height="120" radius="50%" errorImage="/static/icon/avatar.png"></bc-image>
				</view>
				<view class="login" @click="handleGoInfo" v-if="isLogin">
					<view class="name">
						<view>
							{{userInfo.user_company_name}}
						</view>
						<view>
							{{userInfo.user_nickname}}
						</view>
					</view>
					<view class="next">
						<text>修改资料</text>
						<i class="t-icon t-icon-youbian1"></i>
					</view>
				</view>
				<view class="no_login" @click="handleGoLogin" v-else>
					点击登录
				</view>
			</view>
		    <view class="card"></view>
			<view class="menu" v-if="isLogin && shopList.length > 0">
				<view class="menu_title">
					店铺管理
				</view>
				<view class="menu_content">
					<view class="item" v-for="(item, index) in shopList" :key="index" @click="handleMenu(item.id)">
						<i :class="['t-icon', item.icon]"></i>
						<view>{{item.name}}</view>
						<view class="tip" v-if="item.tip && item.tipCount > 0">
							<u-badge style="margin: 0rpx 10rpx 0rpx 5rpx;" max="99" :value="item.tipCount"></u-badge>
						</view>
					</view>
				</view>
			</view>
			<view class="menu" v-if="isLogin && infoList.length > 0">
				<view class="menu_title">
					信息管理
				</view>
				<view class="menu_content">
					<view class="item" v-for="(item, index) in infoList" :key="index" @click="handleMenu(item.id)">
						<i :class="['t-icon', item.icon]"></i>
						<view>{{item.name}}</view>
					</view>
				</view>
			</view>
			<view class="other">
				<view class="item" :style="{'borderBottom': index === otherList.length - 1 ? '' : '1rpx solid #eeeeee'}" 
				    v-for="(item, index) in otherList" :key="index" @click="handleOther(item.id)">
					<i :class="['t-icon','icon1', item.icon]"></i>
					<view>{{item.name}}</view>
					<i class="t-icon t-icon-youbian1 icon2"></i>
				</view>
			</view>
		</view>
		<!-- app更新组件 -->
		<!-- #ifdef APP-PLUS -->
		<bc-update-modal></bc-update-modal>
		<!-- #endif -->
	</view>
</template>

<script setup>
	import { chatStore } from '@/store/chat.js'
	import {
		wsMerchantInfoView
	} from '@/api/pay.js'
	import {
		merchantMallOrderList,
		merchantMallRefundApplyList
	} from "@/api/order.js"
	
	const chatInfo = chatStore()
	import {
		loginStore
	} from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		isLogin,
		userInfo,
		identity
	} = storeToRefs(loginInfo)

	const statusBarHeight = ref(0)
	const shopList = ref([])
	const infoList = ref([])
	const otherList = ref([
	 //    {
		// 	id: 1,
		// 	name: '收货地址',
		// 	icon: 't-icon-wode-wodeshouhuodizhi'
		// },
		{
			id: 3,
			name: '设置',
			icon: 't-icon-shezhi'
		}
	])

	onLoad(() => {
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
		// 设置消息角标
		chatInfo.setTabBadges()
		
		if(identity.value === 2){
			shopList.value = [{
					id: 4,
					name: '商品管理',
					icon: 't-icon-qita',
					tip: false,
					tipCount: 0
				},{
					id: 5,
					name: '商城订单',
					icon: 't-icon-dingdan',
					tip: true,
					tipCount: 0
				}, {
					id: 6,
					name: '小程序订单',
					icon: 't-icon-daiqianshou1',
					tip: false,
					tipCount: 0
				}, {
					id: 8,
					name: '退款订单',
					icon: 't-icon-information',
					tip: true,
					tipCount: 0
				}, {
					id: 7,
					name: '仓库管理',
					icon: 't-icon-shujucangku',
					tip: false,
					tipCount: 0
				}, {
					id: 10,
					name: '供应商管理',
					icon: 't-icon-gongyingshang',
					tip: false,
					tipCount: 0
				}
			]
			infoList.value = [{
					id: 1,
					name: '厂商认证',
					icon: 't-icon-bangzhuzhongxin'
				}, {
					id: 2,
					name: '收款认证',
					icon: 't-icon-a-ic_cashier_rec1x'
				}, {
					id: 3,
					name: '余额提现',
					icon: 't-icon-a-ic_save1x1'
				}, {
					id: 9,
					name: '操作指引',
					icon: 't-icon-caozuozhiyin1'
				}
			]
			getOrder()
			getMiniOrder()
		}
	})

	const handleMenu = ((id) => {
		if(id === 1){
			uni.navigateTo({
				url: "/pages/certification/index"
			})
		}else if(id === 2){
			uni.navigateTo({
				url: "/pages/wallet/certification/index"
			})
		}else if(id === 3){
			uni.navigateTo({
				url: "/pages/wallet/balance/index"
			})
		}else if(id === 4){
			uni.navigateTo({
				url: "/pages/my/productManage/index"
			})
			// wsMerchantInfoView({
			// 	company_id: userInfo.value.user_company_id,
			// 	user_id: ''
			// }).then(async res => {
			// 	uni.navigateTo({
			// 		url: "/pages/my/productManage/index"
			// 	})
			// }).catch(() =>{
			// 	uni.$u.toast('未收款认证, 请先认证');
			// 	uni.navigateTo({
			// 		url: "/pages/wallet/certification/index"
			// 	})
			// })
		}else if(id === 5){
			uni.navigateTo({
				url: "/pages/order/index"
			})
		}else if(id === 6){
			uni.navigateTo({
				url: "/pages/order/salesOrderList"
			})
		}else if(id === 7){
			uni.navigateTo({
				url: "/pages/warehouse/index"
			})
		}else if(id === 8){
			uni.navigateTo({
				url: "/pages/order/refundReviewOrder"
			})
		}else if(id === 9){
			uni.navigateTo({
				url: "/pages/my/guidance/index"
			})
		}else if(id === 10){
			uni.navigateTo({
				url: "/pages/my/productManage/supplierList"
			})
		}
	})
	
	const handleOther = ((id) =>{
		if(id === 1){
			uni.navigateTo({
				url: "/pages/my/address/index"
			})
		}else if(id === 3){
			uni.navigateTo({
				url: "/pages/my/setting/index"
			})
		}
	})
	
	// 去个人信息页
	const handleGoInfo = (() =>{
		uni.navigateTo({
			url: "/pages/my/userInfo"
		})
	})

	// 去登录
	const handleGoLogin = (() => {
		uni.navigateTo({
			url: "/pages/login/phoneLogin"
		})
	})
	
	const getOrder = (() =>{
		merchantMallOrderList({
			page: 1,
			size: 1,
			keyword: "",
			status: 2,
			desc: "yes",
			order_by: "id",
			customer_id: "",
			employee_id: "",
			start_date: "",
			end_date: "",
			export: 0,
			order_type: 1,
			role_template : 7
		}).then((res) => {
			const Index = shopList.value.findIndex(item => item.id === 5)
			if(Index){
				shopList.value[Index].tipCount = res.count
			}
		})
	})
	
	const getMiniOrder = (() =>{
		merchantMallRefundApplyList({
			desc: "yes",
			order_by: "id",
			page: 1,
			size: 1,
			keyword: "",
			entry_status: "",
			status: 1,
			start_date: "",
			end_date: "",
			export: 0
		}).then((res) => {
			const Index = shopList.value.findIndex(item => item.id === 8)
			if(Index){
				shopList.value[Index].tipCount = res.count
			}
		})
	})
</script>

<style>
	page {
		background-color: #fff;
	}
</style>
<style lang='scss' scoped>
	.box {
		width: 100%;
		.content{
			padding: 0rpx 25rpx 20rpx;
			width: 100%;
			.info{
				padding: 0rpx 0rpx 20rpx;
				display: flex;
				align-items: center;
				.img{
					margin-right: 20rpx;
				}
				.login{
					display: flex;
					align-items: center;
					justify-content: space-between;
					width: 100%;
					flex: 1;
					.name{
						margin-right: 15rpx;
						font-size: 32rpx;
						flex: 1;
						view:nth-child(1){
							font-weight: bold;
						}
					}
					.next{
						font-size: 28rpx;
						color: #808397;
						i{
							margin-left: 5rpx;
							width: 28rpx;
							height: 28rpx;
						}
					}
				}
				.no_login{
					font-size: 36rpx;
					color: #333;
				}
			}
		    .card{
				margin-top: 20rpx;
				width: 100%;
				height: 115px;
				background-image: url(/static/icon/my/vip-bg-5.png);
				background-size: 100% 100%;
				border-radius: 20rpx;
			}
			.menu{
				margin-top: 20rpx;
				padding: 20rpx 20rpx 0rpx;
				width: 100%;
				border: 1rpx solid #dddddd;
				border-radius: 20rpx;
				.menu_title{
					margin-bottom: 10rpx;
					font-size: 28rpx;
					font-weight: 500;
				}
				.menu_content{
					display: flex;
					flex-wrap: wrap;
					.item{
						position: relative;
						padding: 20rpx 0rpx;
						display: flex;
						flex-direction: column;
						align-items: center;
						justify-content: center;
						width: 33%;
						color: #333;
						i{
							width: 50rpx;
							height: 50rpx;
						}
						view{
							margin-top: 10rpx;
							font-size: 26rpx;
						}
						.tip{
							position: absolute;
							top: 0;
							right: 35%;
							transform: translate(50%, 0);
						}
					}
				}
			}
			.other{
				margin-top: 20rpx;
				width: 100%;
				border: 1rpx solid #dddddd;
				border-radius: 20rpx;
				.item{
					padding: 25rpx 20rpx;
					display: flex;
					align-items: center;
					width: 100%;
					color: #333;
					view{
						margin: 0rpx 15rpx;
						font-size: 30rpx;
						flex: 1;
					}
					.icon1{
						width: 40rpx;
						height: 40rpx;
					}
					.icon2{
						width: 28rpx;
						height: 28rpx;
					}
				}
			}
		}
	}
</style>