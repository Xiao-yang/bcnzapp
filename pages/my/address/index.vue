<template>
	<view class='box'>
		<bc-title title="收货地址" :showBack="true" rightBtn="添加地址" @rightClick="handleAdd"></bc-title>
		<view class="content">
			<view class="item1" v-for="(item, index) in addressList" :key="item.id">
				<view class="name">
					{{item.name}}
					<text>{{item.phone}}</text>
				</view>
				<view class="phone">
					<view class="text">
						{{item.province + item.city + item.district + item.address}}
					</view>
					<view class="btn" v-if="!isSelect">
						<u-icon name="trash" color="#00a0ac" size="45rpx" @click="handleDel(item)"></u-icon>
						<u-icon name="edit-pen-fill" color="#00a0ac" size="45rpx" @click="handleEdit(item)"></u-icon>
					</view>
					<view class="btn" v-else @click="Index = index">
						<view class="check" v-if="Index === index">
							<i class="t-icon t-icon-xuanzhong"></i>
						</view>
						<view class="check" v-else>
							<i class="t-icon t-icon-danxuanweixuanzhong"></i>
						</view>
					</view>
				</view>
			</view>
			<bc-loadmore :status="loadStatus" bgColor="#f3f4f6"></bc-loadmore>
		</view>
		<view class="btns" v-if="isSelect && addressList.length > 0">
			<view class="" @click="handleCommit">
				确认
			</view>
		</view>
	</view>
</template>

<script setup>
	import {
		userCompanyDeliverAddressList,
		userCompanyDeliverAddressUpdate
	} from "@/api/utils.js"
	const loadStatus = ref('loading')
	const addressList = ref([])
	const params = reactive({
		desc: "123",
		order_by: "priority",
		page: 1,
		size: 15,
		status: 1,
		keyword: ""
	})
	const isSelect = ref(false)
	const Index = ref(0)
	const addressId = ref('')
    
	onLoad((options) => {
		if(options.select){
			addressId.value = options.select
			isSelect.value = true
		}
		getAddressList()
		
		uni.$on('addAddress', (data) => {
			params.page = 1
			getAddressList()
		})
	})
	
	onUnload(() =>{
		uni.$off('addAddress');
	})
	
	// 新增
	const handleAdd = (() =>{
		uni.navigateTo({
			url: "/pages/my/address/addressDetail"
		})
	})
	// 编辑
	const handleEdit = ((item) =>{
		uni.navigateTo({
			url:'/pages/my/address/addressDetail',//跳转的页面
			success: (res) => {
			    res.eventChannel.emit('addressInfo', {
					data: item
				})
			}
		})
	})
	// 删除
	const handleDel = ((item) =>{
		uni.showModal({
			title: '提示',
			content: '确定要删除吗',
			success: (res) => {
				if (res.confirm) {
					item.delivery_id = item.id
					item.status = -1
					userCompanyDeliverAddressUpdate(item).then(result => {
						uni.$u.toast('删除成功!');
						params.page = 1
						getAddressList()
					}).catch(err => {
						uni.$u.toast(err.msg);
					})
				}
			}
		});
	})
	
	const handleCommit = (() =>{
		uni.navigateBack({
			delta:1,
			success: () => {
				uni.$emit('selectAddress', addressList.value[Index.value])
			}
		})
	})
	
    // 获取数据
	const getAddressList = (() => {
		loadStatus.value = 'loading'
		userCompanyDeliverAddressList(params).then(res => {
			if (params.page == 1) {
				addressList.value = res.list
			} else {
				addressList.value = [...addressList.value, ...res.list]
			}
			if (addressList.value.length === 0) {
				loadStatus.value = 'empty';
			} else if (res.list.length < params.size) {
				loadStatus.value = 'nomore';
			} else if (res.count === addressList.value.length) {
				loadStatus.value = 'nomore';
			} else {
				loadStatus.value = 'loadmore';
			}
			if(isSelect.value){
				let index = addressList.value.findIndex(item => item.id == addressId.value)
				if(index !== -1){
					Index.value = index
				}
			}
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
		width: 100%;

		.content {
			padding: 20rpx;

			.item1 {
				margin-bottom: 20rpx;
				width: 100%;

				.name {
					padding: 10rpx 20rpx;
					background-color: rgba(0, 160, 172, .5);
					font-size: 30rpx;
					color: #fff;
					border-radius: 5rpx 5rpx 0rpx 0rpx;

					text {
						margin-left: 20rpx;
						font-size: 26rpx;
					}
				}

				.phone {
					padding: 20rpx 0rpx 20rpx 20rpx;
					display: flex;
					background-color: #fff;
					border-radius: 0rpx 0rpx 10rpx 10rpx;
					font-size: 28rpx;

					.text {
						flex: 1;
					}

					.btn {
						display: flex;

						view {
							padding: 0rpx 20rpx 0rpx 0rpx;
						}

						.check {
							margin-left: 10rpx;
							display: flex;
							align-items: center;
							justify-content: center;
							i {
								font-size: 40rpx;
								color: $theme-color;
							}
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
				font-size: 26rpx;
			}
		}
	}
</style>