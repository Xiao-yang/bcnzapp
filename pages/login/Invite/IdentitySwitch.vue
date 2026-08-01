<template>
	<view class='box'>
		<view class="header" :style="{paddingTop: statusBarHeight + 'px', height: `calc(90rpx + ${statusBarHeight+'px'})`}">
			<view class="info">
				<view class="text" @click="handleSearch">
					选择您要进入的公司
				</view>
				<view class="btn">
					<!-- <up-icon name="search" color="#666" size="55rpx"></up-icon> -->
					<up-icon name="scan" color="#666" size="55rpx" @click="handleScan"></up-icon>
				</view>
			</view>
		</view>
		<!-- 占位 -->
		<view :style="{width: '100%',height: `calc(100rpx + ${statusBarHeight+'px'})`}"></view>
		<!-- 内容 -->
		<view class="content">
			<!-- 聊天列表 -->
			<scroll-view scroll-y="true" :style="{ 'height': `calc(100vh - ${statusBarHeight}px - 240rpx)`}"
			    @scrolltolower="handleLoad">
				<view v-if="companyLisy.length > 0" :class="['chat_item', index === Index ? 'active' : '']" v-for="(item, index) in companyLisy" :key="item.id" @click="handleCheck(item, index)">
					<view class="img">
						<bc-image :src="item.image" width="85" height="85" radius="10" errorImage="/static/status/np-friend.png"></bc-image>
					</view>
					<view class="info">
						<view class="name">
							{{item.company_name}}
						</view>
					</view>
				</view>
				<bc-loadmore status="noCompany" bgColor="#f0f3f8" v-else></bc-loadmore>
			</scroll-view>
		</view>
		<view class="btns">
			<view @click="handleGoList">
				申请记录
			</view>
			<view @click="handleJoin">
				进入
			</view>
		</view>
		<bc-permission-tip :show="showTip" title="摄像头权限申请说明" content="我们将获取系统摄像头功能，用于扫码添加好友"></bc-permission-tip>
	</view>
</template>

<script setup>
	import { requestAndroidPermission, gotoAppPermissionSetting } from '@/utils/permission.js'
	import { getUrlParam } from '@/utils/tools.js'
	import { loginStore } from '@/store/login.js'
	const loginInfo = loginStore()
	import {
		customerInfo,
		customerSwitch
	} from '@/api/customer.js'
	import { createChitChatRoomByPool } from '@/api/chat.js'
	const statusBarHeight = ref(0)
	const companyLisy = ref([])
	const Index = ref('')
	const showTip = ref(false)
	
	onLoad((options) =>{
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight']
	})
	
	onShow(() =>{
		getCustomerInfo()
	})
	
	const goBack = (() =>{
		uni.navigateBack()
	})
	
	const handleJoin = (() =>{
		if(companyLisy.value.length <= 0 || Index.value === ''){
			uni.$u.toast('请点击右上角扫一扫加入新公司');
			return
		}
		customerSwitch({company_id: companyLisy.value[Index.value].company}).then(res =>{
			createRoom(companyLisy.value[Index.value])
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	// 客户选择公司后，默认去创建一个聊天室
	const createRoom = ((item) =>{
		createChitChatRoomByPool({company: item.company}).then(res =>{
			loginInfo.getUserInfo(item)
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	
	const handleGoList = (() =>{
		uni.navigateTo({
			url: "/pages/login/Invite/applyList"
		})
	})
	
	const handleScan = (() =>{
		//#ifdef APP-PLUS
		const systemInfo = uni.getSystemInfoSync();
		if(systemInfo.platform === 'android'){
			showTip.value = true
			requestAndroidPermission('camera').then(res =>{
				if(res.data === 1){ //已有权限
					scanQr()
				}
			}).catch(err =>{
				uni.$u.toast(err.data);
			}).finally(() =>{
				showTip.value = false
			})
		}else{
			scanQr()
		}
		//#endif
		
		//#ifdef H5
		scanQr()
		//#endif
	})
	
	const scanQr = (() =>{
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
	
	const handleCheck = ((item, index) =>{
		if(index === Index.value){
			return
		}
		Index.value = index
	})
	
	const getCustomerInfo = (() =>{
		customerInfo({phone: loginInfo.userMobile}).then(res =>{
			if(res.company_list && res.company_list.length > 0){
				companyLisy.value = res.company_list
				Index.value = 0
			}
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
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
			height: 90rpx;
			background-color: #fff;
			z-index: 9;

			.info {
				padding: 20rpx;
				display: flex;
				align-items: center;
				justify-content: space-between;
				width: 100%;
				height: 90rpx;

				.text {
					margin: 0rpx 10rpx;
					font-size: 32rpx;
					color: #333;
					font-weight: bold;
					height: 60rpx;
					line-height: 60rpx;
					flex: 1;
				}

				.btn {
					display: flex;
					align-items: center;
					height: 100%;
				}
			}
		}
		.content{
			padding: 20rpx;
			padding-bottom: 110rpx;
			.chat_item{
				margin-bottom: 20rpx;
				padding: 20rpx;
				display: flex;
				align-items: center;
				justify-content: space-between;
				border-bottom: 1rpx solid #f0f3f8;
				background-color: #fff;
				border-radius: 10rpx;
				.img{
					image{
						width: 85rpx;
						height: 85rpx;
						background-color: #777;
						border-radius: 10rpx;
						vertical-align: bottom;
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
				}
			}
			.active{
				border: 1rpx solid $theme-color;
			}
		}
		.btns{
			padding: 15rpx 20rpx;
			position: fixed;
			left: 0;
			bottom: 0;
			display: flex;
			align-items: center;
			justify-content: space-between;
			width: 100%;
			background-color: #fff;
			view{
				width: 49%;
				height: 80rpx;
				background-color: $theme-color;
				text-align: center;
				line-height: 80rpx;
				color: #fff;
				font-size: 26rpx;
			}
			view:nth-child(1){
				background-color: #fff;
				border: 1rpx solid $theme-color;
				color: $theme-color;
			}
		}
	}
</style>