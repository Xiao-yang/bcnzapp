<template>
	<view class='box'>
		<view class="header" :style="{paddingTop: statusBarHeight + 'px'}">
			<view class="info">
				<view class="back" @click="goBack">
					<u-icon name="arrow-left" color="#92959b" size="36rpx"></u-icon>
				</view>
				<view class="btn">
					<view class="btn_item" style="font-size: 16px;">
						推广转介绍
					</view>
				</view>
				<view class="right"></view>
			</view>
			<view class="search">
				<up-search shape="square" placeholder="请输入关键字" v-model="params.key_word" @custom="handleSearch" @search="handleSearch"></up-search>
			</view>
		</view>
		<!-- 占位 -->
		<view :style="{width: '100%',height: `calc(170rpx + ${statusBarHeight+'px'})`}"></view>
		<view class="content">
			<scroll-view
			    class="swiper"
			    scroll-y="true" :style="{ 'height': `calc(100vh - ${statusBarHeight}px - 170rpx)`}"
				:scroll-top="scrollTop" 
				@scrolltolower="handleLoad" 
				refresher-background="#f0f3f8">
				<view class="item" v-for="(item,index) in referraList" :key="item.id">
					<view class="num">
						<text>推广员手机号：{{item.reference_phone}}</text>
						<text class="list_type" :style="{color: item.machine_status === -1 ? 'red' : '$theme-color'}">{{item.machine_status_info}}</text>
					</view>
					<view class="name">
						推广员名称：{{item.promotion_info.name}}
					</view>
					<view class="name">
						推广员手机：{{item.promotion_info.phone}}
					</view>
					<view class="name">
						新用户姓名：{{item.name}}
					</view>
					<view class="name">
						新用户手机：{{item.phone}}
					</view>
					<view class="name">
						新用户地址：{{item.province + item.city + item.district + item.address}}
					</view>
					<view class="name">
						注册&emsp;状态：{{item.registration_status_info}}
					</view>
					<view class="money">
						推广员赠送券状态：{{item.promotioncoupon_status_info}}
					</view>
					<view class="money">
						新用户赠送券状态：{{item.coupon_status_info}}
					</view>
					<view class="time">
						邀请&emsp;时间：{{item.c_time}}
					</view>
					<view class="time">
						注册&emsp;时间：{{item.registration_time}}
					</view>
					<view class="time">
						派机&emsp;时间：{{item.machinee_time}}
					</view>
					<view class="btn" v-if="item.machine_status === 0">
						<view style="background-color: #f56c6c;" @click.stop="handleConfig(item.id, -1)">
							派机失败
						</view>
						<view @click.stop="handleConfig(item.id, 1)">
							派机成功
						</view>
					</view>
				</view>
				<bc-loadmore :status="loadStatus" iconColor="#f56c6c" bgColor="#f3f4f6"></bc-loadmore>
			</scroll-view>
		</view>
	</view>
</template>

<script setup>
	import { loginStore } from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		userInfo
	} = storeToRefs(loginInfo)
	
	import { 
		merchantPromotionTransferListView,
		merchantPromotionTransferListMachineView
	} from "@/api/activity.js" 
	
	const statusBarHeight = ref(0)
	const scrollTop = ref(0)
	const refresher = ref(false)
	const loadStatus = ref('loading')
	const referraList = ref([])
	
	const params = reactive({
		desc: "yes",
		order_by: "id",
		page: 1,
		size: 20,
		key_word: "",
		employee_id: "",
		registration_status: 0,
		coupon_status: 0,
		employee_status: 0,
		machine_status: 0
	})

	onLoad((options) => {
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight'];
		params.employee_id = userInfo.value.user_id
		getReferraList()
	})
	
	// 返回
	const goBack = (() =>{
		uni.navigateBack()
	})
	const handleSearch = (() =>{
		params.page = 1
		getReferraList()
	})
	
	const handleConfig = ((id, i) =>{
		uni.showModal({
			title: '提示',
			content: `确定派机${i === 1 ? '成功' : '失败'}？`,
			success: (res) => {
				if (res.confirm) {
					merchantPromotionTransferListMachineView({
						id,
						machine_status: i
					}).then((res) => {
						uni.$u.toast('操作成功');
						referraList.value = []
						params.page = 1
						getReferraList()
		            }).catch(err => {
		            	uni.$u.toast(err.msg);
		            })
				}
			}
		});
	})
	
	const getReferraList = (() =>{
		loadStatus.value = 'loading'
		merchantPromotionTransferListView(params).then((res) => {
			if (params.page == 1) {
				referraList.value = res.list
			} else {
				referraList.value = [...referraList.value, ...res.list]
			}
			if (referraList.value.length === 0) {
				loadStatus.value = 'empty';
			} else if (res.list.length < params.size) {
				loadStatus.value = 'nomore';
			} else if (res.count === referraList.value.length) {
				loadStatus.value = 'nomore';
			} else {
				loadStatus.value = 'loadmore';
			}
		}).catch(err =>{
			uni.$u.toast(err.msg);
		}).finally(() =>{
			refresher.value = false;
		})
	})
	
	const handleLoad = (() =>{
		if (loadStatus.value != 'loadmore') {
			return false
		}
		loadStatus.value = 'loading'
		params.page += 1
		setTimeout(() => {
			getReferraList()
		}, 100);
	})
</script>

<style>
	page{
		background-color: #f3f4f6;
	}
</style>
<style lang='scss' scoped>
	.box {
		font-size: 28rpx;

		.header {
			position: fixed;
			left: 0;
			top: 0;
			width: 100%;
			height: 170rpx;
			background-color: #fff;
			z-index: 9;
		
			.info {
				padding: 15rpx 20rpx;
				display: flex;
				align-items: center;
				justify-content: space-between;
				width: 100%;
				height: 90rpx;
				background-color: #fff;
		
				.back {
					width: 50rpx;
					font-size: 34rpx;
					font-weight: bold;
				}
		
				.right {
					width: 50rpx;
				}
		
				.btn {
					display: flex;
					align-items: center;
					height: 60rpx;
				}
			}
			.search{
				padding: 0rpx 30rpx;
				display: flex;
				align-items: center;
				width: 100%;
				height: 80rpx;
				background-color: #fff;
			}
		}
		
		.content{
			.swiper{
				.item{
					margin-top: 15rpx;
					padding: 20rpx 25rpx;
					background-color: #FFFFFF;
					.num {
						font-size: 28rpx;
						display: flex;
						justify-content: space-between;
							
						.list_type {
							color: $theme-color;
						}
					}
					.name,
					.count,
					.money,
					.time {
						font-size: 26rpx;
						color: #515256;
						margin-top: 10rpx;
					}
					.btn{
						margin-top: 20rpx;
						display: flex;
						align-items: center;
						justify-content: flex-end;
						width: 100%;
						view{
							margin-left: 20rpx;
							padding: 10rpx 20rpx;
							font-size: 24rpx;
							color: #484848;
							border-radius: 5rpx;
							background-color: $theme-color;
							color: #fff;
						}
					}
				}
			}
		}
	
	    .pop{
	    	padding: 60rpx 40rpx 20rpx;
	    	width: 80vw;
	    	background-color: #fff;
	    	.cell{
	    		margin-bottom: 20rpx;
	    		display: flex;
	    		font-size: 28rpx;
	    		.title{
	    			color: #333;
	    		}
	    		.text{
	    			flex: 1;
	    			color: #666;
	    			textarea{
	    				padding: 2rpx 0rpx 10rpx;
	    				width: 100%;
	    				font-size: 28rpx;
	    				border-bottom: 1rpx solid #e8e8e8;
	    			}
	    		}
	    	}
	    	.btn{
	    		margin-top: 50rpx;
	    		display: flex;
	    		align-items: center;
	    		justify-content: center;
	    		width: 100%;
	    		height: 70rpx;
	    		font-size: 28rpx;
	    		color: #fff;
	    		background-color: $theme-color;
	    		border-radius: 10rpx;
	    	}
	    }
	}
</style>