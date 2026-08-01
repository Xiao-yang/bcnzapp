<template>
	<view class="box" @click="isShow = false">
		<bc-title :title="allotId ? '编辑进货调拨商品' : '新增进货调拨商品'" :showBack="true"></bc-title>
		<view class="content">
			<view class="title bc-musts">
				从&emsp;仓&emsp;库
			</view>
			<view class="input" @click="showpicker = true, pickerType = 1">
				<input disabled placeholder="请选择接受调拨仓库" border="bottom"
					style="background-color: #fff;pointer-events: none;" v-model="params.outbound_warehouse_name" />
			</view>
			<view class="title bc-musts">
				调拨到仓库
			</view>
			<view class="input" @click="showpicker1 = true, pickerType = 2">
				<input disabled placeholder="请选择申请调拨仓库" border="bottom"
					style="background-color: #fff;pointer-events: none;" v-model="params.entry_warehouse_name" />
			</view>

			<view class="title bc-musts">
				选择商品
			</view>
			<view class="product">
				<view class="add" @click="handleShow">
					<view class="">
						<u-icon name="plus" color="#666" size="28"></u-icon>
					</view>
				</view>
				<view class="list" v-if="goodsList.length > 0">
					<view class="item" v-for="(item, index) in goodsList" :key="item.goods.goods_id">
						<view class="img">
							<bc-image :src="item.goods.goods_image" width="120" height="120" radius="10"></bc-image>
						</view>
						<view class="info">
							<view class="top">
								<view class="text">
									<view class="name bc-line-2">
										{{item.goods.goods_name}}
									</view>
									<view class="name" style="color: #666;margin: 5rpx 0rpx;">
										{{item.goods.goods_unit ? (item.goods.goods_unit + (item.goods.goods_unit_name && item.goods.goods_unit_name.length > 2 ? item.goods.goods_unit_name.slice(0,item.goods.goods_unit_name.indexOf('/')) : '') + ' x ' + (item.goods.goods_unit_scale + item.goods.goods_spec)) : ''}}
									</view>
									<view class="name">
										<u-number-box inputWidth="120rpx" integer v-model="item.goods_count"></u-number-box>
									</view>
								</view>
							</view>
							<view class="btns">
								<view style="background-color: #f56c6c;color: #fff;border: 1rpx solid #f56c6c;"
									@click="handleDel(index)">
									移除
								</view>
							</view>
						</view>
					</view>
				</view>
			</view>
		</view>
		<view class="btn">
			<view class="" @click="handleCommit">
				确认
			</view>
		</view>

		<bc-picker :defaultIndex="defaultIndex" keyName="warehouse_name" @cancel="showpicker = false"
			@commit="handleConfirm" :show="showpicker" :columns="warehouseData" :closeOnClickOverlay="true"
			@close="showpicker = false"></bc-picker>
			
		<bc-picker :defaultIndex="defaultIndex1" keyName="warehouse_name" @cancel="showpicker1 = false"
			@commit="handleConfirm1" :show="showpicker1" :columns="warehouseData1" :closeOnClickOverlay="true"
			@close="showpicker1 = false"></bc-picker>

		<view class="pop" v-show="showProduct" @click="showProduct = false">
			<view class="pop_content" @click.stop>
				<view class="pop_search">
					<u-search shape="square" placeholder="请输入商品名称/条码" v-model="goodsParams.goods_keyword" height="60rpx"
						:clearabled="true" @search="handleSearch" @custom="handleSearch"></u-search>
				</view>
				<view class="pop_goods">
					<scroll-view scroll-y="true" :style="{ 'height': `calc(70vh - 90rpx)`}"
						@scrolltolower="handleLoad">
						<view :class="['item', item.isCheck ? 'active' : '']" v-for="item in goodsData"
							:key="item.goods.goods_id" @click="handleSelect(item)">
							<view class="img">
								<bc-image :src="item.goods.goods_image" width="120" height="120" radius="10"></bc-image>
							</view>
							<view class="info">
								<view class="bc-line-2">
									{{item.goods.goods_brand}} - {{item.goods.goods_name}}
								</view>
								<view class="">
									{{item.goods.goods_unit ? (item.goods.goods_unit + (item.goods.goods_unit_name && item.goods.goods_unit_name.length > 2 ? item.goods.goods_unit_name.slice(0,item.goods.goods_unit_name.indexOf('/')) : '') + ' x ' + (item.goods.goods_unit_scale + item.goods.goods_spec)) : ''}}
								</view>
							</view>
						</view>
						<bc-loadmore :status="loadStatus" bgColor="#f8f8f8"></bc-loadmore>
					</scroll-view>
				</view>
			</view>
		</view>
	</view>
</template>

<script setup>
	import {
		warehouseList,
		merchantWarehouseByManager,
		merchantWarehouseAllocationCreate,
		merchantWarehouseAllocationUpdate,
		merchantWarehouseAllocationDetail,
		merchantWarehouseGoodsList
	} from '@/api/warehouse.js'

	const defaultIndex = ref([0])
	const defaultIndex1 = ref([0])
	const showpicker = ref(false)
	const showpicker1 = ref(false)
	const pickerType = ref(1)
	const showProduct = ref(false)
	const params = reactive({
    	goods_list: [],
    	entry_warehouse_id: '',
    	outbound_warehouse_id: '',
    	entry_warehouse_name: '',
    	outbound_warehouse_name: '',
    })
	const goodsList = ref([])
	const warehouseData = ref([])
	const warehouseData1 = ref([])
	const goodsParams = reactive({
    	warehouse_id: "",
    	desc: "123",
    	order_by: "",
    	goods_keyword: "",
    	page: 1,
    	size: 20
    })
	const loadStatus = ref('loading')
	const goodsData = ref([])
	const allotId = ref('')
	
	onLoad((options) =>{
		if(options.id){ // 编辑
			allotId.value= options.id
			getDetail()
		}
		getWarehouseList()
	})
	
	const handleSelect = ((e) =>{
		if (goodsList.value.length > 0) {
			let index = goodsList.value.findIndex(item => item.goods.goods_id === e.goods.goods_id)
			if (index !== -1) {
				uni.$u.toast('该商品已选择');
			} else {
				goodsList.value.push(e)
			}
		} else {
			goodsList.value.push(e)
		}
		if (goodsList.value.length > 0) {
			let goodsIdArr = new Set(goodsList.value.map(item => item.goods.goods_id));
			goodsData.value.forEach(item => {
				item.isCheck = goodsIdArr.has(item.goods.goods_id);
			});
		} else {
			goodsData.value.forEach(item => {
				item.isCheck = false
			});
		}
	})
	
	const handleDel = ((index) =>{
		goodsList.value.splice(index, 1);
	})
	
	const handleCommit = (() =>{
		if (params.entry_warehouse_id == '') {
			uni.$u.toast('请选择申请调拨仓库');
			return
		}
		if (params.outbound_warehouse_id == '') {
			uni.$u.toast('请选择接受调拨仓库');
			return
		}
		if (params.outbound_warehouse_id == params.entry_warehouse_id) {
			uni.$u.toast('申请调拨仓库与接受调拨仓库不能相同');
			return
		}
		if (goodsList.value.length <= 0) {
			uni.$u.toast('请选择商品');
			return
		}
		
		params.goods_list = goodsList.value.map(item => {
			return {
				goods_id: item.goods.goods_id,
				goods_count: item.goods_count ? item.goods_count : 1,
			}
		})
		
		if(allotId.value){
			params.allocation_id = allotId.value
			params.status = 1
			merchantWarehouseAllocationUpdate(params).then(res => {
				uni.$u.toast('修改成功');
				setTimeout(() => {
					uni.navigateBack({
						delta:1,
						success: () => {
							uni.$emit('editAllot')
						}
					})
				}, 500)
			}).catch(err => {
				uni.$u.toast(err.msg);
			})
		}else{
			merchantWarehouseAllocationCreate(params).then(res => {
				uni.$u.toast('新增成功');
				setTimeout(() => {
					uni.navigateBack({
						delta:1,
						success: () => {
							uni.$emit('editAllot')
						}
					})
				}, 500)
			}).catch(err => {
				uni.$u.toast(err.msg);
			})
		}
	})
	
	const handleConfirm = ((e, index) =>{
		defaultIndex.value= [index]
		if(params.outbound_warehouse_id === e.warehouse_id) return
		goodsList.value= []
		params.outbound_warehouse_id =  e.warehouse_id
		params.outbound_warehouse_name = e.warehouse_name
		showpicker.value = false
		goodsParams.warehouse_id = params.outbound_warehouse_id
		goodsParams.page == 1
		goodsData.value= []
		getGoodsList()
	})
	
	const handleConfirm1 = ((e, index) =>{
		defaultIndex1.value= [index]
		params.entry_warehouse_id =  e.warehouse_id
		params.entry_warehouse_name = e.warehouse_name
		showpicker1.value = false
	})
	
	const handleSearch = (() =>{
		goodsParams.page == 1
		goodsData.value= []
		getGoodsList()
	})
	
	const handleShow = (() =>{
		showProduct.value= true
		if (goodsList.value.length > 0) {
			let goodsIdArr = new Set(goodsList.value.map(item => item.goods.goods_id));
			goodsData.value.forEach(item => {
				item.isCheck = goodsIdArr.has(item.goods.goods_id);
			});
		} else {
			goodsData.value.forEach(item => {
				item.isCheck = false
			});
		}
	})
	
	const getGoodsList = (() =>{
		loadStatus.value= 'loading';
		merchantWarehouseGoodsList(goodsParams).then(res => {
			if (goodsParams.page == 1) {
				goodsData.value= res.list
			} else {
				goodsData.value= [...goodsData.value, ...res.list]
			}
			if (goodsData.value.length === 0) {
				loadStatus.value= 'empty';
			} else if (res.list.length < goodsParams.size) {
				loadStatus.value= 'nomore';
			} else if (res.count === goodsData.value.length) {
				loadStatus.value= 'nomore';
			} else {
				loadStatus.value= 'loadmore';
			}
		
			if (goodsList.value.length > 0) {
				let goodsIdArr = new Set(goodsList.value.map(item => item.goods.goods_id));
				goodsData.value.forEach(item => {
					item.isCheck = goodsIdArr.has(item.goods.goods_id);
				});
			} else {
				goodsData.value.forEach(item => {
					item.isCheck = false
				});
			}
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	
	const handleLoad = (() =>{
		if (loadStatus.value!= 'loadmore') {
			return false
		}
		loadStatus.value= 'loading'
		goodsParams.page += 1
		setTimeout(() => {
			getGoodsList()
		}, 100);
	})
	
	const getWarehouseList = (() =>{
		warehouseList().then(res => {
			warehouseData.value= res.list
			warehouseData1.value = res.list
			if(!allotId.value){ // 新增时调用
				params.outbound_warehouse_id = warehouseData.value[0].warehouse_id
				params.outbound_warehouse_name = warehouseData.value[0].warehouse_name
				
				goodsParams.warehouse_id = params.outbound_warehouse_id
				getGoodsList()
			}
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	
	const getDetail = (() =>{
		merchantWarehouseAllocationDetail({allocation_id: allotId.value}).then(res => {
			params.entry_warehouse_id = res.entry_warehouse
			params.entry_warehouse_name = res.entry_warehouse_name
			params.outbound_warehouse_id =  res.outbound_warehouse
			params.outbound_warehouse_name = res.outbound_warehouse_name
			
			goodsList.value= res.goods_list.map(item => {
				return {
					goods: item.goods_snap,
					goods_count: item.goods_count
				}
			})
			
			goodsParams.warehouse_id = params.outbound_warehouse_id
			getGoodsList()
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
			padding: 20rpx 30rpx 120rpx 30rpx;
			color: #333;
			font-size: 28rpx;
			box-sizing: border-box;

			.title {
				padding: 10rpx 0rpx;
				font-size: 28rpx;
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
			}

			.product {
				border-radius: 10rpx;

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

				.list {
					margin-top: 20rpx;
					width: 100%;
					height: calc(100vh - 480rpx);
					overflow-y: scroll;

					.item {
						margin-bottom: 20rpx;
						padding: 10rpx 20rpx;
						display: flex;
						justify-content: space-between;
						background-color: #fff;
						border-radius: 10rpx;

						.img {
							margin-right: 20rpx;

							image {
								width: 100rpx;
								height: 100rpx;
							}
						}

						.info {
							flex: 1;

							.top {
								display: flex;
								align-items: center;
								justify-content: space-between;
								// height: 80rpx;

								.text {
									flex: 1;

									.name {
										color: #333;
										font-size: 28rpx;
									}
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
									font-size: 24rpx;
									color: #484848;
									border-radius: 5rpx;
									border: 1px solid #bbbbbb;
								}
							}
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
				background-color: #00a0ac;
				color: #fff;
				font-size: 28rpx;
			}
		}

		.pop {
			position: fixed;
			left: 0;
			top: 0;
			width: 100vw;
			height: 100vh;
			background-color: rgba(0, 0, 0, .4);
			z-index: 999;

			.pop_content {
				padding: 20rpx;
				position: absolute;
				left: 0;
				bottom: 0;
				width: 100%;
				height: 70vh;
				background-color: #fff;
				font-size: 28rpx;

				.pop_search {
					margin-bottom: 10rpx;
					display: flex;
					align-items: center;
					height: 70rpx;
				}

				.pop_goods {
					padding: 0rpx 10rpx;

					.item {
						margin-bottom: 10rpx;
						padding: 10rpx;
						display: flex;
						align-items: center;
						border-bottom: 1rpx solid #f8f8f8;

						.img {
							margin-right: 20rpx;

							image {
								width: 120rpx;
								height: 120rpx;
							}
						}

						.info {
							flex: 1;
						}
					}

					.active {
						background-color: #dafbf2;
						border: 1rpx solid $theme-color;
					}
				}
			}
		}
	}
</style>