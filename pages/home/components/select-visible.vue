<template>
	<view class='box'>
		<up-popup zIndex="999" :show="showVisible" mode="bottom" @close="close" @open="open">
			<view class="pops">
				<view class="pops_tabs">
					<view class="" @click="close">
						取消
					</view>
					<view class="">
						可见采购商
					</view>
					<view class="" @click="commit">
						确认
					</view>
				</view>
				<view class="pops_list">
					<radio-group @change="radioChange">
						<label class="radio" v-for="(item, index) in radioList" :key="item.id">
							<view class="radio_item">
								<view>
									<text>{{item.name}}</text>
									<text>{{item.label}}</text>
								</view>
								<view>
									<radio activeBackgroundColor="#00a0ac" :value="item.id" :checked="item.id === selectId" />
								</view>
							</view>
							<view class="customer_list" v-if="(selectId == item.id) && (item.id === 3 || item.id === 4)">
								<!-- <checkbox-group @change="checkboxChange">
									<label class="customer_check" v-for="item in customerData" :key="item.id">
										<view>
											<checkbox activeBorderColor="#00A0AC" activeBackgroundColor="#00a0ac" iconColor="#fff" :value="item.id" :checked="item.checked" />
										</view>
										<view class="label">{{item.name}}</view>
									</label>
								</checkbox-group> -->
								<view class="customer_btn">
									<view class="" @click="handleShowPop">
										添加客户
									</view>
									<view class="" @click="handleDelAll" v-if="selectCustomer.length > 1">
										删除所有
									</view>
								</view>
								<view class="customer_content">
									<view class="customer_item" v-for="(it, i) in selectCustomer" :key="it.id">
										<view class="text">
											{{it.name}}
										</view>
										<view class="del" @click.stop="handleDel(i, it.id)">
											<i class="t-icon t-icon-xingzhuangjiehe"></i>
										</view>
									</view>
								</view>
							</view>
						</label>
					</radio-group>
				</view>
			</view>
		</up-popup>
		<up-popup zIndex="999" :show="showPop" mode="right" @close="handleClose">
			<view class="customer_pop" style="width: 70vw;">
				<view class="customer_pop_search" :style="{'paddingTop': statusBarHeight + 'px'}">
					<up-search bgColor="#fff" style="margin-bottom: 10rpx;" placeholder="请输入客户名称" :showAction="false" v-model="params.keyword" height="70rpx" shape="square" @search="handleSearch" @custom="handleSearch" @clear="handleSearch"></up-search>
				    <view class="search_btn">
				    	<view class="address">
				    		<up-icon name="map" color="#909399" size="19"></up-icon>
				    		<text class="bc-line-1" :style="{color: (params.address ? '#606266' : '#909399')}" @click="handleSearchClick">{{params.address ? params.address : '请选择省市区'}}</text>
				    		<up-icon v-if="params.address" name="close-circle-fill" color="#c6c7cb" size="19" @click="handleSearchDel"></up-icon>
				    	</view>
				    	<view class="all_btn" @click="handleCheckAll">
				    		{{ isAll ? '反选' : '全选'}}
				    	</view>
				    </view>
				</view>
				<view class="customer_pop_content">
					<scroll-view
					    @scrolltolower="handleLoad"
					    scroll-y="true"
						class="list"
					    :style="{height: `calc(100vh - ${statusBarHeight}px - 150rpx)`}">
						<view :class="['item', item.isCheck ? 'active' : '']" v-for="(item, index) in customerData" :key="item.id" @click="handleAdd(item)">
							<view class="bc-line-1">
								姓名：{{item.name}}
							</view>
							<view class="">
								电话：{{item.login_phone}}
							</view>
						</view>
						<bc-loadmore :status="loadStatus" iconColor="#f56c6c" bgColor=""></bc-loadmore>
					</scroll-view>
				</view>
			</view>
		</up-popup>
		<bc-area :show="show" @confirm="confirm" @close="show = false"></bc-area>
	</view>
</template>

<script setup>
    import {
		merchantMyCustomerList
	} from "@/api/customer.js"
	const emit = defineEmits(['close', 'commit']);
	const props = defineProps({
		showVisible: {
			type: Boolean,
			default: true
		},
		visibleId: {
			type: Number,
			default: 0
		},
		visibleList: {
			type: Array,
			default: []
		}
	});
	const statusBarHeight = ref('')
	statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight']
	const loadStatus = ref('loading')
	const goodsList = ref([])
	const params = reactive({
		desc: "yes",
		order_by: "id",
		page: 1,
		size: 20,
		keyword: "",
		export: 0,
		role_template : 7,
		province: "",
		city: "",
		district: "",
		address: ""
	})
	const customerData = ref([])
	const selectCustomer = ref([])
	const radioList = ref([
		{name: '全部可见', label: '所有采购商可见', id: 1},
		// {name: '全部不可见', label: '所有采购商不可见', id: 2},
		{name: '部分可见', label: '选中的采购商可见', id: 3},
		{name: '部分不可见', label: '选中的采购商不可见', id: 4}
	])
	const selectId = ref(0)
	const checkValue = ref([])
	const showPop = ref(false)
	const show = ref(false)
	const isOne = ref(true)
	
	const isAll = computed(() =>{
		return customerData.value.every(item => item.isCheck === true)
	})
	
	const handleShowPop = (() =>{
		showPop.value = true
		if(customerData.value.length <= 0){
			getCustomerList()
		}
	})
	
	const handleClose = (() =>{
		showPop.value = false
	})
	
	const handleDelAll = (() =>{
		uni.showModal({
			title: '提示',
			content: '是否删除所有已选客户',
			success: (res) => {
				if (res.confirm) {
					selectCustomer.value = []
					customerData.value.forEach(item => item.isCheck = false)
				}
			}
		});
	})
	
	const handleCheckAll = (() =>{
		if(isAll.value){
			customerData.value.forEach(item => item.isCheck = false)
			selectCustomer.value = selectCustomer.value.filter(itemA => {
			  return !customerData.value.some(itemB => itemB.id === itemA.id);
			});
		}else{
			customerData.value.forEach(item => item.isCheck = true)
			const newItems = customerData.value.filter(itemB => {
			  return !selectCustomer.value.some(itemA => itemA.id === itemB.id);
			});
			selectCustomer.value = [...newItems, ...selectCustomer.value];
		}
	})
	
	const handleAdd = ((item) =>{
		if(selectCustomer.value.length > 0){
			let Index = selectCustomer.value.findIndex(it => it.id === item.id)
			if(Index !== -1){
				selectCustomer.value.splice(Index, 1)
				item.isCheck = false
			}else{
				selectCustomer.value.unshift(item)
				item.isCheck = true
			}
		}else{
			selectCustomer.value.unshift(item)
			item.isCheck = true
		}
	})
	
	const handleDel = ((i, id) =>{
		selectCustomer.value.splice(i, 1)
		let Index = customerData.value.findIndex(item => item.id === id)
		if(Index !== -1){
			customerData.value[Index].isCheck = false
		}
	})

    const close = (() =>{
		emit('close')
	})
	
	const open = (() =>{
		selectId.value = props.visibleId
		if(isOne.value){
			selectCustomer.value = props.visibleList
			isOne.value = false
		}
	})
	
	const commit = (() =>{
		if(selectId.value === 3 || selectId.value === 4){
			if(selectCustomer.value.length > 0){
				let arr = selectCustomer.value.map(item => item.id)
				emit('commit', selectId.value, arr)
			}else{
				uni.$u.toast(`请选择${selectId.value === 3 ? '部分可见客户' : '部分不可见客户'}`);
			}
		}else{
			emit('commit', selectId.value)
		}
	})
	
	const radioChange = ((e) =>{
		selectId.value = e.detail.value
	})
	
	const handleSearch = (() =>{
		customerData.value = []
		params.page = 1
		getCustomerList()
	})
	
	const handleSearchClick = (() =>{
		show.value = true
	})
	
	const handleSearchDel = (() =>{
		params.province = ''
		params.city = ''
		params.district = ''
		params.address = ''
		handleSearch()
	})
	
	const confirm = ((res) =>{
		params.province = res[0].name
		params.city = res[1].name
		params.district = res[2].name
		params.address = params.province + params.city + params.district
		show.value = false
		handleSearch()
	})
	
	const getCustomerList = (() => {
		loadStatus.value = 'loading';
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
			if(selectCustomer.value.length > 0){
				let idArr = new Set(selectCustomer.value.map(item => item.id));  
				customerData.value.forEach(item => {  
				    item.isCheck = idArr.has(item.id);  
				}); 
			}
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	
	const handleLoad = (() => {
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
			.pops_tabs{
				padding: 20rpx;
				display: flex;
				align-items: center;
				justify-content: space-between;
				border-bottom: 1rpx solid #f7f7f7;
				color: $theme-color;
				font-size: 30rpx;
				view:nth-child(2){
					color: #333;
					font-size: 30rpx;
				}
			}
			.pops_list{
				padding: 0rpx 20rpx;
				.radio{
					.radio_item{
						padding: 20rpx 0rpx;
						display: flex;
						align-items: center;
						justify-content: space-between;
						border-bottom: 1rpx solid #f7f7f7;
						view:nth-child(1){
							display: flex;
							flex-direction: column;
							text:nth-child(2){
								font-size: 26rpx;
								color: #666;
							}
						}
					}
					
					.customer_list{
						.customer_check{
							padding: 20rpx;
							display: flex;
							align-items: center;
							border-bottom: 1rpx solid #f7f7f7;
							.label{
								font-size: 28rpx;
							}
						}
						.customer_btn{
							padding: 10rpx 0rpx;
							display: flex;
							align-items: center;
							view{
								margin-right: 20rpx;
								padding: 10rpx 20rpx;
								background-color: #00a0ac;
								color: #fff;
								font-size: 30rpx;
							}
							view:nth-child(2){
								background-color: #f56460;
							}
						}
						.customer_content{
							padding-top: 20rpx;
							max-height: 40vh;
							overflow-y: scroll;
							display: flex;
							flex-wrap: wrap;
							.customer_item{
								position: relative;
								margin-bottom: 30rpx;
								margin-right: 30rpx;
								display: flex;
								border-radius: 4rpx;
								.text{
									padding: 5rpx 15rpx;
									font-size: 28rpx;
									color: #00a0ac;
									border: 1rpx solid #00a0ac;
								}
								.del{
									position: absolute;
									top: -10rpx;
									right: -10rpx;
									margin-left: 5rpx;
									background-color: #fff;
									width: 35rpx;
									height: 35rpx;
									border-radius: 50%;
									i{
										width: 35rpx;
										height: 35rpx;
									}
								}
							}
						}
					}
				}
			}
		}
		.customer_pop{
			.customer_pop_search{
				padding: 10rpx;
				background-color: #00a0ac;
				.search_btn{
					display: flex;
					align-items: center;
					.address{
						padding: 0rpx 12px;
						display: flex;
						align-items: center;
						width: 100%;
						height: 70rpx;
						background-color: #fff;
						border-radius: 4px;
						flex: 1;
						text{
							padding: 0rpx 13rpx;
							font-size: 14px;
							color: #909399;
							flex: 1;
						}
					}
					.all_btn{
						padding: 10rpx 10rpx 10rpx 20rpx;
						color: #fff;
						font-size: 14px;
					}
				}
			}
			.customer_pop_content{
				padding: 10rpx;
				.item{
					margin-bottom: 10rpx;
					padding: 10rpx 20rpx;
					font-size: 28rpx;
					border: 1rpx solid #7f7f7f;
				}
				.active{
					border: 1rpx solid #00a0ac;
					color: #00a0ac;
				}
			}
		}
	}
</style>