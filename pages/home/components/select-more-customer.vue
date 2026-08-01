<template>
	<view class='box'>
		<up-popup :show="showCustomer" mode="bottom" @close="close" @open="open">
			<view class="pops">
				<view class="pops_tabs">
					<view class="search">
						<up-search placeholder="客户名称" v-model="params.keyword" height="60rpx" shape="square" @search="handleSearch" @custom="handleSearch"></up-search>
					</view>
				</view>
				<view class="pops_list">
					<scroll-view scroll-y="true" :style="{ 'height': `calc(55vh)`}"
						@scrolltolower="handleLoad">
						<view :class="['item', item.isCheck ? 'active' : '']" v-for="(item,index) in customerData" :key="index" @click="handleSelect(item, index)">
							<view class="img">
								<bc-image :src="item.goods_image" width="80" height="80" radius="10"></bc-image>
							</view>
							<view class="info">
								<view class="name">
									{{item.name}}
								</view>
								<view class="text">
									{{item.phone}}
								</view>
							</view>
						</view>
						<bc-loadmore :status="loadStatus" iconColor="#f56c6c"></bc-loadmore>
					</scroll-view>
				</view>
				<view class="pops_btn" @click="handleCommit">
					<view class="">
						确定
					</view>
				</view>
			</view>
		</up-popup>
	</view>
</template>

<script setup>
	import {
		merchantMyCustomerList
	} from '@/api/customer.js'
	const emit = defineEmits(['close', 'commit']);
	const props = defineProps({
		showCustomer: {
			type: Boolean,
			default: true
		},
		customerList: {
			type: Array,
			default: []
		}
	});
	
	const loadStatus = ref('loading')
	const params = reactive({
		desc: "yes",
		order_by: "id",
		page: 1,
		size: 20,
		keyword: "",
		warehouse_id: "",
		show_in_shop: 0,
		status: 1,
		role_template : 7
	})
	const customerData = ref([])
	const option = ref([])
	const levelData = ref([])

    const close = (() =>{
		emit('close')
	})
	
	const open = (() =>{
		if(props.customerList.length <= 0){
			getCustomer()
		}else{
			if(props.customerList.length > 0){
				// 使用Set来存储props.customerList中的id
				let goodsIdArr = new Set(props.customerList.map(item => item.id));  
				  
				// 遍历customerData.value，更新isCheck属性  
				customerData.value.forEach(item => {  
				    item.isCheck = goodsIdArr.has(item.id);  
				});  
			}
		}
	})
	
	const handleCommit = (() =>{
		emit('commit')
	})
	
	const handleSelect = ((item, index) =>{
		// 勾选
		if(customerData.value[index].isCheck){
			customerData.value[index].isCheck = false
			let I = props.customerList.findIndex(it => it.id == item.id)
			props.customerList.splice(I, 1)
		}else{
			customerData.value[index].isCheck = true
			props.customerList.unshift(customerData.value[index])
		}
	})
	
	const handleChange = ((e) =>{
		params.warehouse_id = e
		params.page = 1
		getCustomer()
	})
	
	const handleSearch = (() =>{
		params.page = 1
		getCustomer()
	})
	
	const getCustomer = (() => {
		loadStatus.value = 'loading'
		merchantMyCustomerList(params).then((res) => {
			if (params.page == 1) {
				customerData.value = res.list
			} else {
				customerData.value = [...customerData.value, ...res.list]
			}
			if (customerData.value.length === 0) {
				loadStatus.value = 'empty';
			} else if (res.list.length < params.size) {
				loadStatus.value = 'nomore';
			} else if (res.count === customerData.value.length) {
				loadStatus.value = 'nomore';
			} else {
				loadStatus.value = 'loadmore';
			}
			
			if(props.customerList.length > 0){
				// 使用Set来存储props.customerList中的id
				let goodsIdArr = new Set(props.customerList.map(item => item.id));  
				  
				// 遍历customerData.value，更新isCheck属性  
				customerData.value.forEach(item => {  
				    item.isCheck = goodsIdArr.has(item.id);  
				});  
			}
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	
	const handleLoad = (() =>{
		if (loadStatus.value != 'loadmore') {
			return false
		}
		loadStatus.value = 'loading'
		params.page += 1
		setTimeout(() => {
			getCustomer()
		}, 100);
	})
</script>

<style lang='scss' scoped>
	.box {
		.pops{
			position: relative;
			padding: 20rpx 0rpx 20rpx;
			.pops_tabs{
				border-bottom: 1rpx solid #f7f7f7;
				.search{
					padding: 0rpx 20rpx;
				}
				.item{
					padding: 10rpx 0rpx;
					width: 100%;
				}
			}
			.pops_list{
				padding: 0rpx 20rpx;
				padding-bottom: 70rpx;
				.item{
					padding: 15rpx;
					margin: 15rpx 0rpx;
					display: flex;
					background-color: #f7f7f7;
					border-radius: 10rpx;
					
					.img{
						margin-right: 15rpx;
					}
					.info{
						.name{
							font-size: 28rpx;
							color: #333;
						}
						.text{
							font-size: 26rpx;
							color: #666;
						}
					}
				}
				.active{
					background-color: #dafbf2;
					border: 1rpx solid $theme-color;
				}
			}
			.pops_btn{
				display: flex;
				align-items: center;
				justify-content: center;
				position: absolute;
				left: 0;
				bottom: 0;
				background-color: #fff;
				width: 100%;
				height: 90rpx;
				border-top: 1rpx solid #f7f7f7;
				view{
					display: flex;
					align-items: center;
					justify-content: center;
					width: 90%;
					height: 70rpx;
					background-color: $theme-color;
					border-radius: 5rpx;
					color: #fff;
				}
			}
		}
	}
</style>