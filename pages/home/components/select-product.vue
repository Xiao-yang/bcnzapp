<template>
	<view class='box'>
		<up-popup :show="showProduct" mode="bottom" @close="close" @open="open">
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
					<scroll-view scroll-y="true" :style="{ 'height': `calc(55vh)`}"
						@scrolltolower="handleLoad">
						<view :class="['item', item.isCheck ? 'active' : '']" v-for="(item,index) in productData" :key="index" @click="handleSelect(item, index)">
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
		merchantGoodsList,
		merchantWarehouseList,
		merchantCustomerLevelList
	} from '@/api/customer.js'
	const emit = defineEmits(['close', 'commit']);
	const props = defineProps({
		showProduct: {
			type: Boolean,
			default: true
		},
		productList: {
			type: Array,
			default: []
		},
		type: {
			type: String,
			default: ''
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
		status: 1
	})
	const productData = ref([])
	const option = ref([{ label: '全部', value: '' }])
	const levelData = ref([])

    const close = (() =>{
		emit('close')
	})
	
	const open = (() =>{
		// props.productList有值时停止默认调用
		if(props.productList.length <= 0){
			getProduct()
		}else{
			if(props.productList.length > 0){
				// 使用Set来存储props.productList中的id
				let goodsIdArr = new Set(props.productList.map(item => item.id));  
				  
				// 遍历productData.value，更新isCheck属性  
				productData.value.forEach(item => {  
				    item.isCheck = goodsIdArr.has(item.id);  
				});  
			}
		}
		// option有值时停止默认调用
		if(option.value.length <= 1){
			getMerchantWarehouseList()
		}
		// 设置等级商品价格的时候调用
		if(levelData.value.length <= 0 && props.type === 'newEditLevelProduct'){
			getLevelList()
		}
	})
	
	const handleCommit = (() =>{
		emit('commit')
	})
	
	const handleSelect = ((item, index) =>{
		// 勾选
		if(productData.value[index].isCheck){
			productData.value[index].isCheck = false
			let I = props.productList.findIndex(it => it.id == item.id)
			props.productList.splice(I, 1)
		}else{
			productData.value[index].isCheck = true
			
			// 判断是否存在商品，将没有赋值等级的商品给默认赋值所有等级
			if(props.type === 'newEditLevelProduct'){ // 等级商品价格时才执行
				// 判断已存在等级价格的情况
				if(productData.value[index].price_list.level_price.length > 0){
					productData.value[index].price_list.level_price = levelData.value.map(item1 => {
					    const match = productData.value[index].price_list.level_price.find(item2 => item2.level_id === item1.id);
						return {
							level_name: item1.name,
							level_id: item1.id,
							level_price: match ? match.level_price : productData.value[index].goods_web_price
						}
					});
				}else{
					productData.value[index].price_list.level_price = levelData.value.map(item =>{
			        	return {
			        		level_name: item.name,
			        		level_id: item.id,
							level_price: productData.value[index].goods_web_price
			        	}
			        })
				}
			}
			props.productList.unshift(JSON.parse(JSON.stringify(productData.value[index])))
		}
	})
	
	const handleChange = ((e) =>{
		params.warehouse_id = e
		params.page = 1
		getProduct()
	})
	
	const handleSearch = (() =>{
		params.page = 1
		getProduct()
	})
	
	const getProduct = (() => {
		loadStatus.value = 'loading'
		merchantGoodsList(params).then((res) => {
			if (params.page == 1) {
				productData.value = res.list
			} else {
				productData.value = [...productData.value, ...res.list]
			}
			if (productData.value.length === 0) {
				loadStatus.value = 'empty';
			} else if (res.list.length < params.size) {
				loadStatus.value = 'nomore';
			} else if (res.count === productData.value.length) {
				loadStatus.value = 'nomore';
			} else {
				loadStatus.value = 'loadmore';
			}
			
			if(props.productList.length > 0){
				// 使用Set来存储props.productList中的id
				let goodsIdArr = new Set(props.productList.map(item => item.id));  
				  
				// 遍历productData.value，更新isCheck属性  
				productData.value.forEach(item => {  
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
			getProduct()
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
	
	const getLevelList = (() => {
		merchantCustomerLevelList(params).then((res) => {
			levelData.value = res.list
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