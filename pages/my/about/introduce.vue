<template>
	<view class='box'>
		<bc-title title="关于我们" :border="false"></bc-title>
		<view class="content">
			<view class="top">
				<view class="img">
					<image src="/static/app-logo.png" mode=""></image>
				</view>
				<view class="name">
					{{userData.appName}}
				</view>
				<view class="name">
					{{userData.appVersion}}
				</view>
			</view>
			<view class="cell">
				<view class="left">
					平台运营
				</view>
				<view class="right">
					广州市广农数链信息科技有限公司
				</view>
			</view>
			<view class="cell">
				<view class="left">
					联系邮箱
				</view>
				<view class="right">
					service@suzi.com.cn
				</view>
			</view>
			<view class="cell">
				<view class="left">
					联系电话
				</view>
				<view class="right">
					020-82258374
				</view>
			</view>
			<view class="cell" @click="toAgreement(2)">
				<view class="left">
					用户协议
				</view>
				<view class="right">
					<u-icon name="arrow-right" color="#666" size="30rpx"></u-icon>
				</view>
			</view>
			<view class="cell" @click="toAgreement(3)">
				<view class="left">
					隐私政策
				</view>
				<view class="right">
					<u-icon name="arrow-right" color="#666" size="30rpx"></u-icon>
				</view>
			</view>
			<view class="cell" @click="toAgreement(4)">
				<view class="left">
					平台规则
				</view>
				<view class="right">
					<u-icon name="arrow-right" color="#666" size="30rpx"></u-icon>
				</view>
			</view>
			<view class="cell" @click="toAgreement(5)">
				<view class="left">
					商家入驻协议
				</view>
				<view class="right">
					<u-icon name="arrow-right" color="#666" size="30rpx"></u-icon>
				</view>
			</view>
		</view>
	</view>
</template>

<script setup>
	const userData = ref(null)

	onLoad(() => {
		uni.getSystemInfo({
		    success: (res) =>{
				userData.value = res
		    }
		});
	})
	
	// 跳转协议页面
	const toAgreement = ((code) =>{
		uni.navigateTo({
			url: "/pages/login/agreement?code=" + code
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
			padding: 20rpx;
			.top{
				padding: 50rpx 0rpx;
				display: flex;
				flex-direction: column;
				align-items: center;
				justify-content: center;
				.img{
					margin-bottom: 20rpx;
					image{
						width: 130rpx;
						height: 130rpx;
					}
				}
				.name{
					font-size: 38rpx;
				}
			}
			.cell{
				padding: 25rpx 0rpx;
				display: flex;
				align-items: center;
				justify-content: space-between;
				border-bottom: 1rpx solid #f3f4f5;
				.left{
					font-size: 28rpx;
				}
				.right{
					font-size: 26rpx;
					color: #666;
				}
			}
		}
	}
</style>