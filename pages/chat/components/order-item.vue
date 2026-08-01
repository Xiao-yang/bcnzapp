<template>
	<view class='box'>
		<up-popup :show="showMore" mode="bottom" @close="close" @open="open" :closeable="true">
			<view class="pops">
				<view class="pops_tabs">
					<up-tabs :list="tabList" lineWidth="30" lineColor="#f56c6c" @change="handleChange" :activeStyle="{
        			        color: '#303133',
        					fontSize: '30rpx'
        			    }" :inactiveStyle="{
        			        color: '#606266',
        					fontSize: '30rpx'
        			    }" itemStyle="padding-left: 15px; padding-right: 15px; height: 34px;">
					</up-tabs>
				</view>
				<view class="pops_list">
					<scroll-view scroll-y="true" :style="{ 'height': `calc(55vh)`}"
						@scrolltolower="handleLoad">
						<view :class="['item', Index === index ? 'active' : '']" v-for="(item,index) in orderData" :key="index" @click="handleSelect(item, index)">
							<view class="title">
								订单单号：{{item.order_no}}
							</view>
							<view class="text">
								{{identity === 1 ? '卖家' : '买家'}}名称：{{identity === 1 ? item.seller_company : item.buyer_name}}
							</view>
							<view class="text">
								订单状态：{{item.order_status_info}}
							</view>
							<view class="text">
								下单时间：{{item.c_time}}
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
		loginStore
	} from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		identity,
		userInfo,
		companyInfo
	} = storeToRefs(loginInfo)
    import {
		orderList,
		merchantMallOrderList
	} from "@/api/order.js"
	const emit = defineEmits(['close', 'commit']);
	const props = defineProps({
		showMore: {
			type: Boolean,
			default: true
		},
		customerId: {
			type: String,
			default: ''
		}
	});
	
	const loadStatus = ref('loading')
	const tabList = ref([{
		key: 0,
		name: '全部',
	}, {
		key: 1,
		name: '待支付',
	}, {
		key: 2,
		name: '待发货'
	}, {
		key: 3,
		name: '已完成'
	}])
	const params = reactive({
		status: "",
		page: 1,
		size: 20,
		desc: "123",
		order_by: "id",
		keyword: "",
		seller_company_id: "",
		role_template : 7
	})
	const orderData = ref([])
	const Index = ref(0)
	const Item = ref(null)

    const close = (() =>{
		emit('close')
	})
	
	const open = (() =>{
		Index.value = 0
		if(identity.value === 0){ // 业务员身份
		    params.customer_id = props.customerId
			params.employee_id = userInfo.value.user_id
			console.log('业务员身份');
		}else if(identity.value === 1){ // 客户身份
			params.seller_company_id = companyInfo.value.company
		}
		getOrder()
	})
	
	const handleCommit = (() =>{
		if(!Item.value){
			uni.$u.toast('请选择订单');
			return
		}
		emit('commit', Item.value)
	})
	
	const handleSelect = ((item, index) =>{
		Index.value = index
		Item.value = item
	})

    const handleChange = ((e) =>{
		Index.value = 0
		Item.value = null
		if(e.index === 0){
			params.status = ''
		}else if(e.index === 1){
			params.status = 1
		}else if(e.index === 2){
			params.status = 2
		}else if(e.index === 3){
			params.status = 3
		}
		
		params.page = 1
		getOrder()
	})
	
	const getOrder = (() => {
		loadStatus.value = 'loading'
		if(identity.value === 1){ // 客户身份
			orderList(params).then((res) => {
				if (params.page == 1) {
					orderData.value = res.list
					Item.value = orderData.value[0]
				} else {
					orderData.value = [...orderData.value, ...res.list]
				}
				if (orderData.value.length === 0) {
					loadStatus.value = 'empty';
				} else if (res.list.length < params.size) {
					loadStatus.value = 'nomore';
				} else if (res.count === orderData.value.length) {
					loadStatus.value = 'nomore';
				} else {
					loadStatus.value = 'loadmore';
				}
			}).catch(err => {
				uni.$u.toast(err.msg);
			})
		}else{ // 业务员身份
			merchantMallOrderList(params).then((res) => {
				if (params.page == 1) {
					orderData.value = res.list
					Item.value = orderData.value[0]
				} else {
					orderData.value = [...orderData.value, ...res.list]
				}
				if (orderData.value.length === 0) {
					loadStatus.value = 'empty';
				} else if (res.list.length < params.size) {
					loadStatus.value = 'nomore';
				} else if (res.count === orderData.value.length) {
					loadStatus.value = 'nomore';
				} else {
					loadStatus.value = 'loadmore';
				}
			}).catch(err =>{
				uni.$u.toast(err.msg);
			})
		}
	})
	
	const handleLoad = (() =>{
		if (loadStatus.value != 'loadmore') {
			return false
		}
		loadStatus.value = 'loading'
		params.page += 1
		setTimeout(() => {
			getOrder()
		}, 100);
	})
</script>

<style lang='scss' scoped>
	.box {
		.pops{
			position: relative;
			padding: 40rpx 20rpx 20rpx;
			.pops_tabs{
				border-bottom: 1rpx solid #f7f7f7;
				::v-deep .u-tabs__wrapper__nav__item{
					width: 25%;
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
						font-size: 28rpx;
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