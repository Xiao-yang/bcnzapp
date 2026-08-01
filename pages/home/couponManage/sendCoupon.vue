<template>
	<view class="box" @click="isShow = false">
		<bc-title title="发放优惠券"></bc-title>
		<view class="content">
			<view class="coupon">
				<view class="price">
					<view class="text" v-if="couponDeatil.coupon_type === 2">
						<text></text>{{couponDeatil.coupon_discount}}%
					</view>
					<view class="text" v-else>
						<text>￥</text>{{couponDeatil.coupon_amount}}
					</view>

					<view class="tip" v-if="couponDeatil.coupon_type === 4">
						每满{{couponDeatil.coupon_limit_amount}}元可用
					</view>
					<view class="tip" v-if="couponDeatil.coupon_limit_amount > 0 && couponDeatil.coupon_type !== 4">
						满{{couponDeatil.coupon_limit_amount}}元可用
					</view>
					<view class="tip" v-if="couponDeatil.coupon_max_amount > 0">
						最高可优惠{{couponDeatil.coupon_max_amount}}元
					</view>
				</view>
				<view class="info">
					<view class="name">
						{{couponDeatil.name}}
					</view>
					<view class="time" v-if="couponDeatil.coupon_start_time">
						{{editTime(couponDeatil.coupon_start_time)}} - {{editTime(couponDeatil.coupon_end_time)}}
					</view>
				</view>
			</view>
			
			<view class="cell" v-if="couponDeatil.coupon_usage === 2">
				<view class="">
					剩余可发放数量
				</view>
				<view class="text" style="color: #f56c6c;">
					{{usableQuantity.surplusCount}}张
				</view>
			</view>
			
			<view class="cell" v-if="couponDeatil.coupon_usage === 2">
				<view class="">
					已发放数量
				</view>
				<view class="text" style="color: #f56c6c;">
					{{usableQuantity.giveCount}}张
				</view>
			</view>

			<view class="title bc-musts">
				已选客户
			</view>
			<view class="customer">
				<view class="add" @click="showCustomer = true">
					<view class="">
						<up-icon name="plus" color="#666" size="28"></up-icon>
					</view>
				</view>
				<view class="item" v-for="(item,index) in customerList" :key="item.id">
					<view class="img">
						<bc-image :src="item.image" width="60" height="60" radius="10"
							errorImage="/static/status/np-friend.png"></bc-image>
					</view>
					<view class="info">
						<view>{{item.name}}</view>
						<text>({{item.phone}})</text>
					</view>
					<view class="btns">
						<view style="background-color: #f56c6c;color: #fff;border: 1rpx solid #f56c6c;"
							@click="handleDelCustomr(index)">
							移除
						</view>
					</view>
				</view>
			</view>
		</view>
		<view class="btn">
			<view class="" @click="handleCommit">
				确认发送
			</view>
		</view>
		<selectMoreCustomerVue :customerList="customerList" :showCustomer="showCustomer" @close="showCustomer = false"
			@commit="handleCommitCustomer"></selectMoreCustomerVue>
	</view>
</template>

<script setup>
	import {
		editTime
	} from "@/utils/tools.js"
	import selectMoreCustomerVue from '../components/select-more-customer.vue';
	import {
		merchantCouponUserCreateBath,
		merchantCouponDetail
	} from "@/api/activity.js"
	import { loginStore } from '@/store/login.js'
	const loginInfo = loginStore()
	const { userInfo } = storeToRefs(loginInfo)

	const couponDeatil = ref({})
	const couponId = ref('')
	const customerList = ref([])
	const showCustomer = ref(false)

	onLoad((options) => {
		couponId.value = options.id
		getDetail()
	})
	
	const usableQuantity = computed(() => {
		if(couponDeatil.value.coupon_usage && couponDeatil.value.coupon_usage === 2){
			let data = couponDeatil.value.employee_coupon_list.find(item => item.user == userInfo.value.user_id)
			if(data){
				return {
					surplusCount: data.coupon_surplus_count,
					giveCount: data.coupon_give_count
				}
			}
		}
	});

	const handleCommitCustomer = ((e) => {
		showCustomer.value = false
	})

	const handleDelCustomr = ((index) => {
		customerList.value.splice(index, 1)
	})

	const handleCommit = async () => {
	    if (customerList.value.length <= 0) {
	        uni.$u.toast('请选择客户');
	        return;
	    }
		if (couponDeatil.value.coupon_usage === 2 && usableQuantity.value.surplusCount === 0) {
		    uni.$u.toast('剩余可发放数量不足，请联系管理员');
		    return;
		}
		if (couponDeatil.value.coupon_usage === 2 && customerList.value.length > usableQuantity.value.surplusCount) {
		    uni.$u.toast('剩余可发放数量不足，请减少发放客户');
		    return;
		}
		
	    uni.showLoading({
	        title: '赠送中'
	    });
		let arr = customerList.value.map(item => item.user)
		
		merchantCouponUserCreateBath({
		    coupon_id: couponId.value,
			user_list: arr
		}).then(() => {
			getDetail()
			customerList.value = []
			uni.$u.toast('赠送完成');
		}).catch((err) => {
		    uni.$u.toast(err.msg);
		}).finally(() =>{
			uni.hideLoading();
		})
	};

	const getDetail = (() => {
		merchantCouponDetail({
			coupon_id: couponId.value
		}).then(res => {
			couponDeatil.value = res
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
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

			.coupon {
				margin-bottom: 20rpx;
				padding: 30rpx 20rpx;
				display: flex;
				align-items: center;
				justify-content: space-between;
				background-color: #fff;
				border-radius: 20rpx;
				border: 1rpx solid #ededed;
				border-left: 15rpx solid #ff7f7e;

				.price {
					width: 30%;
					text-align: center;
					border-right: 1rpx dashed #ff7f7e;

					.text {
						font-size: 50rpx;
						font-weight: bold;
						color: #fd7d7d;

						text {
							font-size: 26rpx;
						}
					}

					.tip {
						font-size: 26rpx;
						color: #fd7d7d;
					}
				}

				.info {
					padding: 0rpx 10rpx 0rpx 20rpx;
					flex: 1;

					.name {
						margin-bottom: 20rpx;
						font-size: 28rpx;
						color: #000;
						font-weight: 500rpx;
					}

					.time {
						font-size: 26rpx;
					}
				}

				.btn {
					view {
						padding: 10rpx 15rpx;
						font-size: 26rpx;
						background-color: #fd7d7d;
						color: #fff;
						border-radius: 5rpx;
					}
				}
			}
			
			.cell{
				padding: 0rpx 10rpx 20rpx;
				display: flex;
				justify-content: space-between;
				align-items: center;
				font-size: 28rpx;
				.text{
					font-size: 28rpx;
				}
			}

			.title {
				padding: 10rpx 0rpx;
				position: relative;
				font-size: 30rpx;
				box-sizing: border-box;

				.all_del {
					padding: 5rpx 25rpx;
					position: absolute;
					right: 5rpx;
					top: 50%;
					transform: translate(0, -50%);
					font-size: 26rpx;
					background-color: #f56c6c;
					color: #fff;
					border-radius: 5rpx;
				}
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
			}

			.customer {
				margin-bottom: 20rpx;

				.add {
					padding: 15rpx;
					background-color: #fff;
					border-radius: 10rpx;

					view {
						display: flex;
						align-items: center;
						justify-content: center;
						width: 100%;
						height: 100rpx;
						border: 1rpx dashed #999;
						border-radius: 10rpx;
					}
				}

				.item {
					margin-top: 20rpx;
					padding: 20rpx;
					display: flex;
					background-color: #fff;

					.img {
						margin-right: 20rpx;
					}

					.info {
						flex: 1;

						view {
							font-size: 28rpx;
							color: #333;
						}

						text {
							font-size: 26rpx;
							color: #666;
						}
					}

					.btns {
						margin-top: 10rpx;
						display: flex;
						align-items: center;
						justify-content: flex-end;

						view {
							margin-left: 20rpx;
							padding: 6rpx 20rpx;
							font-size: 26rpx;
							color: #484848;
							border-radius: 5rpx;
							border: 1px solid #bbbbbb;
						}
					}
				}
			}
		}

		.btn {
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
	}
</style>