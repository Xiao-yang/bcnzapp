<template>
	<view class="box" @click="isShow = false">
		<bc-title title="信息填写"></bc-title>
		<view class="content">
			<view class="tip">
				<view class="img">
					<image src="/static/icon/gongshi.png" mode=""></image>
				</view>
				<view class="text">
					<view>{{companyName}}</view>
					<view>邀请您成为客户</view>
				</view>
			</view>
			<!-- <view class="title bc-musts">
				电话
			</view>
			<view class="input">
				<input disabled placeholder="请输入电话" border="bottom" v-model="params.phone" style="background-color: #fff;"
					type="number" />
			</view> -->
			<view class="title bc-musts">
				姓名
			</view>
			<view class="input">
				<input placeholder="请输入姓名" border="bottom" v-model="params.name" style="background-color: #fff;" />
			</view>
			<view class="title bc-musts">
				省市区
			</view>
			<view class="input" @click="show = true">
				<input disabled placeholder="请选择省市区" border="bottom" v-model="city"
					style="background-color: #fff; pointer-events: none;" />
				<view class="location" @click.stop="handleGetLocation">
					<i class="t-icon t-icon-adress"></i>
				</view>
			</view>
			<view class="title bc-musts">
				详细地址
			</view>
			<view class="input">
				<textarea :autoHeight="true" placeholder="请输入详细地址" border="bottom" v-model="params.address"
					style="background-color: #fff;"></textarea>
			</view>
		</view>
		<bc-area :show="show" @confirm="confirm" @close="show = false"></bc-area>
		<view class="btn">
			<view class="" @click="handleCommit">
				提交
			</view>
		</view>
	</view>
</template>

<script setup>
	import {
		wxLocation
	} from '@/api/utils.js'
	import { sendSmsCode } from '@/api/user.js'
	import { customerJoinCompany } from '@/api/customer.js'

	const params = reactive({
	    company_id: "",
		employee_id: "",
		name: "",
		email: "",
		province: "",
		city: "",
		district: "",
		address: ""
	})
	const show = ref(false)
	const city = ref('')
	const companyName = ref('')
	
	onLoad((options) =>{
		params.company_id = options.companyId
		params.employee_id = options.employeeId
		companyName.value = options.companyName
	})
	
	const handleGetLocation = (() =>{
		uni.showLoading({
			title: '获取中'
		});
		uni.getLocation({
			type: 'wgs84',
			highAccuracyExpireTime: 6000,
			isHighAccuracy: true,
			success: (location) => {
				wxLocation({
					latitude: location.latitude,
					longitude: location.longitude
				}).then(res => {
					uni.hideLoading();
					params.address = res.address
					params.province = res.province
					params.city = res.city
					params.district = res.area
					city.value = params.province + params.city + params.district
					params.longitude = res.longitude
					params.latitude = res.latitude
				}).catch(err => {
					console.log(err)
					uni.hideLoading();
					uni.$u.toast('获取当前定位失败！');
				})
			},
			fail(err) {
				uni.hideLoading();
				setTimeout(() => {
					uni.$u.toast('获取位置信息失败，请稍后重试')
				}, 100)
			}
		});
	})
	const handleCommit = (() =>{
		if (params.name.trim() == '') {
			uni.$u.toast('请输入姓名');
			return
		}
		if (params.province.trim() == '') {
			uni.$u.toast('请选择省市区');
			return
		}
		if (params.address.trim() == '') {
			uni.$u.toast('请输入详细地址');
			return
		}
		customerJoinCompany(params).then(res => {
			console.log(res);
			uni.$u.toast('申请成功');
			setTimeout(() =>{
				uni.navigateBack()
			},300)
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	const confirm = ((res) =>{
		params.province = res[0].name
		params.city = res[1].name
		params.district = res[2].name
		city.value = params.province + params.city + params.district
		show.value = false
	})
</script>

<style>
	page {
		background-color: #f3f4f6;
	}
</style>
<style lang="scss" scoped>
	.box {
		.content {
			min-height: calc(100vh - 250rpx);
			padding: 20rpx 40rpx 120rpx 40rpx;
			color: #333;
			font-size: 30rpx;
			box-sizing: border-box;
			.tip{
				padding: 30rpx 0rpx 40rpx;
				display: flex;
				align-items: center;
				.img{
					image{
						width: 100rpx;
						height: 100rpx;
					}
				}
				.text{
					margin-left: 20rpx;
					view:nth-child(1){
						font-size: 34rpx;
						font-weight: 500;
						color: #333;
					}
					view:nth-child(2){
						font-size: 26rpx;
						font-weight: 500;
						color: #666;
					}
				}
			}

			.title {
				padding: 10rpx 0rpx;
				font-size: 30rpx;
				box-sizing: border-box;
			}

			.input {
				display: flex;
				align-items: center;
				padding: 10rpx 0rpx 20rpx 0rpx;
				box-sizing: border-box;

				input {
					flex: 1;
					height: 75rpx;
					padding: 0rpx 20rpx;
					box-sizing: border-box;
					font-size: 26rpx;
					border-bottom: 1rpx solid #b7b7b7;
				}

				textarea {
					flex: 1;
					padding: 15rpx 20rpx;
					min-height: 100rpx;
					box-sizing: border-box;
					font-size: 26rpx;
					border-bottom: 1rpx solid #b7b7b7;
				}

				.location {
					margin-left: 10rpx;
					
					i{
						width: 55rpx;
						height: 55rpx;
					}
				}
			}
		}

		.btn {
			position: fixed;
			left: 0;
			bottom: 0;
			width: 100%;
			height: 120rpx;
			background-color: #fff;
			border-top: 1rpx solid #f8f8f8;

			view {
				margin: 0 auto;
				display: flex;
				align-items: center;
				justify-content: center;
				margin-top: 20rpx;
				width: 90%;
				height: 80rpx;
				background-color: #00a0ac;
				color: #fff;
				font-size: 28rpx;
			}
		}

		.pops {
			padding: 20rpx 0rpx 50rpx;
			width: 100vw;
			max-height: 60vh;
			font-size: 28rpx;
			overflow-y: scroll;

			.title {
				padding: 20rpx;
				text-align: center;
			}

			.pops_content {
				padding: 20rpx;

				image {
					width: 80%;
				}

				.item {
					margin-bottom: 20rpx;
					width: 100%;

					.name {
						padding: 5rpx 20rpx;
						background-color: rgba(0, 160, 172, .5);
						font-size: 28rpx;
						color: #fff;
						border-radius: 5rpx 5rpx 0rpx 0rpx;

						text {
							margin-left: 20rpx;
							font-size: 26rpx;
						}
					}

					.phone {
						padding: 20rpx;
						display: flex;
						background-color: #f8f8f8;
						border-radius: 0rpx 0rpx 10rpx 10rpx;
						font-size: 26rpx;

						.text {
							flex: 1;
						}

						.btn {
							display: flex;

							view {
								padding: 0rpx 20rpx 0rpx 0rpx;
							}

							.check {
								image {
									width: 40rpx;
									height: 40rpx;
								}
							}
						}
					}
				}
			}
		}
	}
</style>