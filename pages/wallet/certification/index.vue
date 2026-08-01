<template>
	<view class="box">
		<bc-title title="收款认证"></bc-title>
		<!-- <view class="card">
			<view class="title" style="background-color: rgba(46, 151, 222, .5); color: #fff;">
				收款认证
			</view>
			<view class="content">
				<view class="item" @click="handleClick(1)" style="border-bottom: none">
					<view class="left">
						<view class="name">
							认证申请
						</view>
						<view class="info">
							准备好身份证或营业执照等资料
						</view>
					</view>
					<view class="right">
						<u-icon name="arrow-right" color="#92959b" size="36rpx"></u-icon>
					</view>
				</view>
			</view>
			<view class="btns">
				<view style="background-color: #93c8eb;" @click="handleGo(1)">我发起的认证</view>
			</view>
		</view> -->
		<view class="card">
			<view class="title" style="background-color: rgba(46, 151, 222, .5); color: #fff;">
				收款认证
			</view>
			<view class="content">
				<view class="item" @click="handleClick(2)" style="border-bottom: none">
					<view class="left">
						<view class="name">
							认证申请
						</view>
						<view class="info">
							准备好身份证或营业执照等资料
						</view>
					</view>
					<view class="right">
						<u-icon name="arrow-right" color="#92959b" size="36rpx"></u-icon>
					</view>
				</view>
			</view>
			<view class="btns">
				<view style="background-color: #93c8eb;" @click="handleGo(2)">我发起的认证</view>
			</view>
		</view>
		<view class="tip" @click="handleGuide">
			<view class="">
				<view>查看认证流程</view>
				<view>了解认证步骤以及需要提供什么资料</view>
			</view>
			<u-icon name="arrow-right" color="#92959b" size="36rpx"></u-icon>
		</view>
		<view class="" style="width: 100%;background-color: #f8f8f8;" :style="{height:safeAreaBottom + 'rpx'}"></view>
	</view>
</template>

<script setup>
	import {
		mgSaccPayeeInfo
	} from '@/api/pay.js'
	import {
		loginStore
	} from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		userInfo
	} = storeToRefs(loginInfo)
	
	const safeAreaBottom = ref(0)
	const isApply = ref(false)
	
	onLoad((option) => {
		safeAreaBottom.value = uni.getSystemInfoSync().safeAreaInsets.bottom
		getApplyInfo()
	})
	
	const handleClick = ((index) =>{
		if(index === 1){
			uni.navigateTo({
				url: "/pages/wallet/certification/apply"
			})
		}else if(index === 2){
			if(isApply.value){
				uni.$u.toast('您已申请认证,即将跳转到详情页');
				setTimeout(() =>{
					uni.navigateTo({
						url: "/pages/wallet/smfPay/applyInfo"
					})
				},500)
			}else{
				uni.navigateTo({
					url: "/pages/wallet/smfPay/apply"
				})
			}
		}
	})
	
	const handleGuide = (() =>{
		uni.navigateTo({
			url: "/pages/wallet/certification/guide"
		})
	})
	
	const handleGo = ((index) =>{
		if(index === 1){
			uni.navigateTo({
				url: "/pages/wallet/certification/applyInfo"
			})
		}else if(index === 2){
			uni.navigateTo({
				url: "/pages/wallet/smfPay/applyInfo"
			})
		}
	})
	
	const getApplyInfo = (() =>{
		mgSaccPayeeInfo({
			company_id: userInfo.value.user_company_id
		}).then(res => {
			isApply.value = res.id ? true : false
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
</script>

<style>
	page{
		background-color: #f8f8f8;
	}
</style>
<style lang="scss" scoped>
	.box{
		padding: 0rpx 20rpx;
		width: 100%;
		overflow-y: scroll;
		box-sizing: border-box;
		.card{
			margin-top: 20rpx;
			width: 100%;
			font-size: 28rpx;
			box-shadow: 2rpx 0rpx 34rpx -30rpx #333;
			.title{
				padding: 20rpx;
				width: 100%;
				background-color: #ebfff4;
				color: #6ab794;
				box-sizing: border-box;
				border-radius: 10rpx 10rpx 0rpx 0rpx;
			}
			.content{
				padding: 0rpx 30rpx;
				background-color: #fff;
				border-radius: 0rpx 0rpx 10rpx 10rpx;
				box-sizing: border-box;
				.item{
					padding: 40rpx 0rpx;
					display: flex;
					justify-content: space-between;
					align-items: center;
					border-bottom: 1rpx solid #ccc;
					box-sizing: border-box;
					.left{
						.name{
							margin-bottom: 20rpx;
							font-size: 34rpx;
							font-weight: bold;
							color: #333;
						}
						.info{
							color: #ccc;
							font-size: 26rpx;
						}
					}
					.right{
						margin-left: 20rpx;
					}
				}
			}
			.btns{
				padding: 0rpx 30rpx 20rpx;
				display: flex;
				justify-content: center;
				background-color: #fff;
				border-radius: 0rpx 0rpx 10rpx 10rpx;
				view{
					padding: 5rpx 20rpx;
					display: inline-block;
					font-size: 26rpx;
					background-color: #ebb06c;
					color: #fff;
					text-align: center;
					border-radius: 15rpx;
				}
			}
		}
		
		.tip{
			margin-top: 20rpx;
			padding: 20rpx 30rpx;
			display: flex;
			align-items: center;
			justify-content: space-between;
			
			background-color: #fff;
			border-radius: 10rpx;
			view{
				font-size: 34rpx;
				font-weight: bold;
				color: #333;
				view:nth-child(2){
					margin-top: 20rpx;
					color: #ccc;
					font-size: 26rpx;
					font-weight: normal;
				}
			}
		}
	
	    .btn{
	    	position: fixed;
	    	left: 0;
	    	bottom: 0;
	    	width: 100%;
	    	// height: 120rpx;
	    	background-color: #fff;
	    	border-top: 1rpx solid #f8f8f8;
	    	
	    	view{
	    		margin: 0 auto;
	    		margin-top: 20rpx;
	    		width: 90%;
	    		height: 80rpx;
	    		line-height: 80rpx;
	    		text-align: center;
	    		background-color: #2e97de;
	    		color: #fff;
	    		font-size: 28rpx;
	    	}
	    }
	}
</style>
