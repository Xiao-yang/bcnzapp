<template>
	<view class='box'>
		<up-popup :show="showGoods" mode="bottom" @close="close" @open="open">
			<view class="pops">
				<view class="pops_tabs">
					<view class="search">
						<up-search placeholder="商品名称" v-model="params.keyword" height="60rpx" shape="square" @search="handleSearch" @custom="handleSearch"></up-search>
					</view>
					<view class="item">
						<up-dropdown active-color="#f56c6c" height="70rpx" duration="0">
							<up-dropdown-item @change="handleChange" v-model="value1" title="仓库" :options="option"></up-dropdown-item>
						</up-dropdown>
					</view>
				</view>
				<view class="pops_list">
					<scroll-view scroll-y="true" :style="{ 'height': `calc(50vh)`}"
						@scrolltolower="handleLoad">
						<view :class="['item', Index === index ? 'active' : '']" v-for="(item,index) in goodsData" :key="index" @click="handleSelect(item, index)">
							<view class="img">
								<bc-image :src="item.goods_image" width="80" height="80" radius="10"></bc-image>
							</view>
							<view class="info">
								<view class="name">
									{{item.goods_name}}
								</view>
								<view class="text">
									价格：￥{{item.goods_web_price}}
								</view>
								<view class="text">
									规格：{{item.goods_spec}}
								</view>
								<view class="text">
									单位：{{item.goods_unit ? item.goods_unit : ''}}{{item.goods_unit_name ? item.goods_unit_name : ''}}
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
		merchantMyGoodsList,
		merchantWarehouseList
	} from "@/api/customer.js"
	const emit = defineEmits(['close', 'commit']);
	const props = defineProps({
		showGoods: {
			type: Boolean,
			default: true
		},
		goodsId: {
			type: Number,
			default: 0
		}
	});
	
	const loadStatus = ref('loading')
	const params = reactive({
		desc: "yes",
		goods_status: 1,
		is_default: '',
		keyword: "",
		order_by: "id",
		page: 1,
		show_in_shop: "",
		size: 20,
		warehouse_id: ""
	})
	const goodsData = ref([])
	const Index = ref(0)
	const Item = ref(null)
	const option = ref([{label: '全部', value: ''}])

    const close = (() =>{
		emit('close')
	})
	
	const open = (() =>{
		let I = goodsData.value.findIndex(item => item.id == props.goodsId)
		if(I !== -1){
			Index.value = I
		}else{
			Index.value = 0
		}
		if(goodsData.value.length <= 0){
			getGoodsList()
		}
		if(option.value.length <= 1){
			getMerchantWarehouseList()
		}
	})
	
	const handleCommit = (() =>{
		if(!Item.value){
			uni.$u.toast('请选择商品');
			return
		}
		emit('commit', Item.value)
	})
	
	const handleSelect = ((item, index) =>{
		Index.value = index
		Item.value = item
	})
	
	const handleChange = ((e) =>{
		params.warehouse_id = e
		params.page = 1
		getGoodsList()
	})
	
	const handleSearch = (() =>{
		params.page = 1
		getGoodsList()
	})
	
	const getGoodsList = (() => {
		loadStatus.value = 'loading'
		merchantMyGoodsList(params).then((res) => {
			if (params.page == 1) {
				goodsData.value = res.list
				Item.value = goodsData.value[0]
			} else {
				goodsData.value = [...goodsData.value, ...res.list]
			}
			if (goodsData.value.length === 0) {
				loadStatus.value = 'empty';
			} else if (res.list.length < params.size) {
				loadStatus.value = 'nomore';
			} else if (res.count === goodsData.value.length) {
				loadStatus.value = 'nomore';
			} else {
				loadStatus.value = 'loadmore';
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
			getGoodsList()
		}, 100);
	})
	
	const getMerchantWarehouseList = (() =>{
		merchantWarehouseList({
			desc: "",
			order_by: "id",
			page: 1,
			size: 10000,
			keyword: "",
			status: 1
		}).then(res => {
			if(res.list && res.list.length > 0){
				let arr = res.list.map(item => {
				    return {
				  	    label: item.warehouse_name,
				  	    value: item.warehouse_id
				    }
				})
				option.value = [...option.value, ...arr]
			}
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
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