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
					<scroll-view scroll-y="true" :style="{ 'height': `calc(50vh)`}"
						@scrolltolower="handleLoad">
						<view :class="['item', Index === index ? 'active' : '']" v-for="(item,index) in customerData" :key="index" @click="handleSelect(item, index)">
							<view class="title">
								客户名称：{{item.name}}
							</view>
							<view class="text">
								客户号码：{{item.phone}}
							</view>
							<view class="text">
								客户单位：{{item.company_name}}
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
	} from "@/api/customer.js"
	const emit = defineEmits(['close', 'commit']);
	const props = defineProps({
		showCustomer: {
			type: Boolean,
			default: true
		},
		customerId: {
			type: Number,
			default: 0
		}
	});
	
	const loadStatus = ref('loading')
	const params = reactive({
		desc: "yes",
		order_by: "id",
		page: 1,
		size: 20,
		keyword: "",
		export: 0,
		role_template : 7
	})
	const customerData = ref([])
	const Index = ref(0)
	const Item = ref(null)

    const close = (() =>{
		emit('close')
	})
	
	const open = (() =>{
		Index.value = 0
		getCustomerList()
	})
	
	const handleCommit = (() =>{
		if(!Item.value){
			uni.$u.toast('请选择客户');
			return
		}
		emit('commit', Item.value)
	})
	
	const handleSelect = ((item, index) =>{
		Index.value = index
		Item.value = item
	})
	
	const handleSearch = (() =>{
		params.page = 1
		getCustomerList()
	})
	
	const getCustomerList = (() => {
		loadStatus.value = 'loading'
		merchantMyCustomerList(params).then((res) => {
			if (params.page == 1) {
				customerData.value = res.list
				Item.value = customerData.value[0]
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
			let I = customerData.value.findIndex(item => item.id == props.customerId)
			if(I !== -1){
				Index.value = I
			}else{
				Index.value = 0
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
			getCustomerList()
		}, 100);
	})
</script>

<style lang='scss' scoped>
	.box {
		.pops{
			position: relative;
			padding: 20rpx 20rpx 20rpx;
			.pops_tabs{
				border-bottom: 1rpx solid #f7f7f7;
				.search{
					padding: 0rpx 0rpx;
				}
				.item{
					padding: 10rpx 0rpx;
					width: 100%;
				}
			}
			.pops_list{
				padding-bottom: 70rpx;
				.item{
					padding: 15rpx;
					margin: 15rpx 0rpx;
					background-color: #f7f7f7;
					border-radius: 10rpx;
					.title{
						margin-bottom: 5rpx;
						font-size: 28rpx;
						color: #333;
					}
					.text{
						font-size: 26rpx;
						color: #666;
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