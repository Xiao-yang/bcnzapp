<template>
	<view class="box">
		<bc-title title="调拨单列表" :showBack="true" rightBtn="申请调拨"
			@rightClick="handleRightClick"></bc-title>
		<view class="top">
			<view class="item">
				<view class="">
					从&emsp;仓&emsp;库:
				</view>
				<view class="" @click="handleCheck(2)">
					<input type="text" placeholder="选择接受调拨仓库" v-model="warehouseValue2"/>
					<image src="/static/images/fail.png" mode="" style="height: 38rpx;width: 38rpx;padding: 0rpx 20rpx;" @click.stop="handleDelVal(2)" v-if="warehouseValue2"></image>
				</view>
			</view>
			<view class="item">
				<view class="">
					调拨到仓库:
				</view>
				<view class="" @click="handleCheck(1)">
					<input type="text" placeholder="选择申请调拨仓库" v-model="warehouseValue1"/>
					<image src="/static/images/fail.png" mode="" style="height: 38rpx;width: 38rpx;padding: 0rpx 20rpx;" @click.stop="handleDelVal(1)" v-if="warehouseValue1"></image>
				</view>
			</view>
		</view>
		<view class="content">
			<scroll-view scroll-y="true"
				:style="{ 'height': `calc(100vh - ${statusBarHeight + 44}px - 160rpx)`}"
				@scrolltolower="handleLoad">
				<view class="item" v-for="item in orderList" :key="item.order_id" @click="handleDetail(item.id)">
					<view class="name">
						从&emsp;仓&emsp;库：{{item.outbound_warehouse_name}}
					</view>
					<view class="time">
						调拨到仓库：{{item.entry_warehouse_name}}
					</view>
					<view class="name">
						申请时间：{{item.c_time}}
					</view>
					<view class="time">
						申请状态：{{item.entry_status_info}}
					</view>
					<view class="time">
						调拨状态：{{item.outbound_status_info}}
					</view>
					<view class="time">
						备&emsp;&emsp;注：{{item.note}}
					</view>
					<view class="btn">
						<view style="background-color: #f56c6c;" @click.stop="handleDel(item.id)" v-if="item.entry_status === 0 && item.outbound_status === 0">
							删除
						</view>
						<view style="background-color: #e6a23c;" @click.stop="handleEdit(item.id)" v-if="item.entry_status === 0 && item.outbound_status === 0">
							编辑
						</view>
						<view style="background-color: #fca61d;" @click.stop="handleStorage(item.id, 1)" v-if="item.entry_status !== 2 && item.status === 1">
							入库
						</view>
						<view class="" @click.stop="handleStorage(item.id, 2)" v-if="item.outbound_status !== 2 && item.status === 1">
							出库
						</view>
					</view>
				</view>
				<bc-loadmore :status="loadStatus" bgColor="#f8f8f8"></bc-loadmore>
			</scroll-view>
		</view>
		<view class="pop" v-show="storageShow">
			<view class="pop_content">
				<view class="title">
					订单商品：
				</view>
				<view class="goods" v-if="storageData">
					<checkbox-group @change="checkboxChange">
						<view class="goods_item" v-for="(item, index) in storageData.goods_list" :key="item.goods_snap.goods_id">
							<view class="cell_item_top">
								<view class="img">
									<bc-image :src="item.goods_snap.goods_image" width="120" height="120" radius="10"></bc-image>
								</view>
								<view class="info">
									<view class="name bc-line-2">
										{{item.goods_snap.goods_name}}
									</view>
									<view class="num">
										<u-number-box inputWidth="120rpx" integer v-model="item.goods_count"></u-number-box>
									</view>
									<view class="time">
										生产批次：
										<view class="" @click="handleAddTime(index)">
											添加生产批次
										</view>
									</view>
								</view>
								<view class="checked">
									<checkbox :disabled="type === 2 && item.outbound_goods_count >= item.count" :name="item.goods_snap.goods_id" :value="item.goods_snap.goods_id">
									</checkbox>
								</view>
							</view>
							<view class="cell_item_bottom" v-if="item.warehouse_info.length > 0">
								<view class="time_item" v-for="(it, i) in item.warehouse_info" :key="i">
									<view class="time_input" @click="handleSelectTime(index, i)">
										<text class="bc-musts">生产日期：</text>
										<input placeholder="请选择生产日期" style="pointer-events: none;" disabled type="text" v-model="it.manufacture_date" />
									</view>
									<view class="time_input">
										<text class="bc-musts">质保期限(月)：</text>
										<input placeholder="请填写质保期限" type="number" v-model="it.warranty"/>
									</view>
									<view class="time_input">
										<text class="bc-musts">商品数量({{item.goods_snap.goods_spec.split('/')[0]}})：</text>
										<input placeholder="请填写商品数量" type="number" v-model="it.count"/>
										<text v-if="it.unshipped_count">(剩余{{it.unshipped_count}}{{item.goods_snap.goods_spec.split('/')[0]}})</text>
									</view>
									<view class="del" @click="handleDelTime(index, i)">
										<image src="/static/images/fail.png" mode=""></image>
									</view>
								</view>
							</view>
						</view>
					</checkbox-group>
				</view>
				<view class="cell">
					<view class="must">
						备&emsp;&emsp;注：
					</view>
					<input type="text" placeholder="请输入备注" v-model="note" />
				</view>
				<view class="title">
					相关照片：
				</view>
				<view class="img">
					<bc-upload-image :multiple="true" :maxCount="3" :imgList="fileList3" @success="uploadSuccess" @delete="uploadDelete"></bc-upload-image>
				</view>
				<view class="btn">
					<view class="" @click="handleClose">
						取消{{type === 1 ? '入库' : '出库'}}
					</view>
					<view :class="[isCommit ? 'active' : '']" @click="handleCommit">
						确定{{type === 1 ? '入库' : '出库'}}
					</view>
				</view>
			</view>
		</view>
	
	    <bc-picker :defaultIndex="defaultIndex" keyName="warehouse_name" @cancel="showpicker = false" @commit="handleConfirm" :show="showpicker"
	    	:columns="warehouseData" :closeOnClickOverlay="true" @close="showpicker = false"></bc-picker>
		
		<bc-picker :defaultIndex="defaultIndex1" keyName="warehouse_name" @cancel="showpicker1 = false" @commit="handleConfirm1" :show="showpicker1"
			:columns="warehouseData1" :closeOnClickOverlay="true" @close="showpicker1 = false"></bc-picker>
	    <u-datetime-picker closeOnClickOverlay @cancel="showTime3 = false" @confirm="handleConfirm4" :show="showTime3"
	    	v-model="value3" mode="date"></u-datetime-picker>
	</view>
</template>

<script setup>
	import { getTimes } from '@/utils/tools.js'
	import {
		merchantWarehouseAllocationList,
		merchantWarehouseAllocationOutbound,
		merchantWarehouseAllocationEntry,
		merchantWarehouseAllocationDetail,
		merchantWarehouseAllocationUpdate,
		warehouseList
	} from '@/api/warehouse.js'
	
	const statusBarHeight = ref(0)
	const loadStatus = ref('loading')
	const params = reactive({
    	desc: "yes",
    	order_by: "id",
    	page: 1,
    	size: 20, 
    	entry_warehouse_id: "",
    	outbound_warehouse_id: ""
    })
	const orderList = ref([])
	const total = ref('')
	const storageData = ref({})
	const storageShow = ref(false)
	const fileList3 = ref([])
	const goodsIdList = ref([])
	const type = ref(1)
	const defaultIndex = ref([0])
	const defaultIndex1 = ref([0])
	const showpicker = ref(false)
	const showpicker1 = ref(false)
	const warehouseData = ref([])
	const warehouseData1 = ref([])
	const warehouseType = ref(1)
	const warehouseValue1 = ref('')
	const warehouseValue2 = ref('')
	const isCommit = ref(false)
	const note = ref('')
	const showTime3 = ref(false)
	const value3 = ref(Date.now())
	const selectIndex = ref('')
	const selectIndex1 = ref('')
	
	onLoad(() =>{
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight'];
		getOrderList()
		getWarehouseList()
	})
	
	onShow(() =>{
		uni.$on('editAllot', (data) => {
			params.page = 1
			goodsData.value = []
			getOrderList()
		})
	})
	
	onUnload(() =>{
		uni.$off('editAllot');
	})
	
	const handleConfirm4 = ((e) =>{
		storageData.value.goods_list[selectIndex.value].warehouse_info[selectIndex1.value].manufacture_date = getTimes(e.value)
		showTime3.value = false
	})
	
	const handleSelectTime = ((index, i) =>{
		selectIndex.value= index
		selectIndex1.value= i
		showTime3.value = true
	})
	
	const handleAddTime = ((index) =>{
		storageData.value.goods_list[index].warehouse_info.unshift({
			manufacture_date: '',
			warranty: '',
			count: ''
		})
	})
	
	const handleDelTime = ((index, i) =>{
		storageData.value.goods_list[index].warehouse_info.splice(i, 1)
	})
	
	const handleCommit = (() =>{
		if(isCommit.value) return
		if(goodsIdList.value.length <= 0){
			uni.$u.toast('请选择商品');
			return
		}
		
		const arr1 = storageData.value.goods_list
			.filter(item => goodsIdList.value.includes(item.goods_snap.goods_id))
			.map(item => ({
				goods_id: item.goods_snap.goods_id,
				goods_count: item.goods_count,
				warehouse_info: item.warehouse_info.length > 0 ? item.warehouse_info.map(it => ({
					manufacture_date: it.manufacture_date,
					warranty: it.warranty,
					goods_info_count: it.count
				})) : []
			}));
		let isTrue = validateGoodsData(arr1)
		if(!isTrue.valid){
			uni.$u.toast(isTrue.error);
			return
		}
		isCommit.value= true
		uni.showLoading({
			title: '操作中'
		});
		const arr2 = fileList3.value.map(item => item.url)
		if(type.value=== 1){ // 入库
			merchantWarehouseAllocationEntry({
				allocation_id: storageData.value.id,
				goods_list: arr1,
				images_list: arr2,
				note: note.value
			}).then(res => {
				uni.$u.toast("入库成功");
				handleClose()
				params.page = 1
				orderList.value= []
				getOrderList()
			}).catch(err => {
				uni.$u.toast(err.msg);
			}).finally(() =>{
			    isCommit.value= false
			    uni.hideLoading();
		    })
		}else{ // 出库
			merchantWarehouseAllocationOutbound({
				allocation_id: storageData.value.id,
				goods_list: arr1,
				images_list: arr2,
				note: note.value
			}).then(res => {
				uni.$u.toast("出库成功");
				handleClose()
				params.page = 1
				orderList.value= []
				getOrderList()
			}).catch(err => {
				uni.$u.toast(err.msg);
			}).finally(() =>{
			    isCommit.value= false
			    uni.hideLoading();
		    })
		}
	})
	
	const validateGoodsData = ((goodsList) =>{
		for (let item of goodsList) {
		    let totalGoodsInfoCount = 0;
		    for (let warehouse of item.warehouse_info) {
		        if (!warehouse.manufacture_date) {
		            return { valid: false, error: `生产日期不能为空` };
		        }
				const warranty = parseInt(warehouse.warranty);
				if (!warehouse.warranty || isNaN(warranty) || warranty <= 0 || warranty.toString() !== warehouse.warranty.toString()) {
				    return { valid: false, error: '质保期限不能为空且需为正整数' };
				}
				const goods_count = parseInt(warehouse.goods_info_count);
				if (!warehouse.goods_info_count || isNaN(goods_count) || goods_count <= 0 || goods_count.toString() !== warehouse.goods_info_count.toString()) {
				    return { valid: false, error: '商品数量不能为空且需为正整数' };
				}
		        totalGoodsInfoCount += Number(warehouse.goods_info_count);
		    }
		    if (totalGoodsInfoCount > item.goods_count) {
		        return { valid: false, error: `生产批次累积商品数量不能大于${item.goods_count}` };
		    }
		}
		return { valid: true };
	})
	
	const checkboxChange = ((item) =>{
		goodsIdList.value= item.detail.value
	})
	
	const handleClose = (() =>{
		note.value= ''
		storageShow.value = false
		storageData.value= {}
		fileList3.value= []
		goodsIdList.value= []
	})
	
	const handleStorage = ((id, index) =>{
		storageShow.value = true
		type.value= index
		merchantWarehouseAllocationDetail({
			allocation_id: id
		}).then(res => {
			res.goods_list.forEach(item => item.count = item.goods_count)
			storageData.value= JSON.parse(JSON.stringify(res))
			if(type.value=== 1){
				storageData.value.goods_list.forEach(item => item.warehouse_info = [])
			}
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	
	const handleDel = ((id) =>{
		uni.showModal({
			title: '提示',
			content: '是否删除该调拨单？',
			success: async res => {
				if (res.confirm) {
					merchantWarehouseAllocationUpdate({
						allocation_id: id,
						entry_warehouse_id: '',
						outbound_warehouse_id: '',
						status: -1,
						goods_list: []
					}).then(res =>{
						uni.$u.toast("删除成功");
						params.page = 1
						orderList.value= []
						getOrderList()
					}).catch(err =>{
						uni.$u.toast(err);
					})
					
				}
			}
		})
	})
	
	const handleEdit = ((id) =>{
		uni.navigateTo({
			url: "/pages/warehouse/allot/editAllot?id=" + id
		})
	})
	
	const uploadSuccess = ((item) =>{
		fileList3.value.push({
			url: item
		})
	})
	
	const uploadDelete = ((item) =>{
		fileList3.value.splice(item.index, 1)
	})
	
	const handleRightClick = (() =>{
		uni.navigateTo({
			url: "/pages/warehouse/allot/editAllot"
		})
	})
	
	const handleDetail = ((id) =>{
		uni.navigateTo({
			url: "/pages/warehouse/allot/detail?id=" + id
		})
	})
	
	const getOrderList = (() =>{
		loadStatus.value= 'loading'
		if (params.end_date) {
			params.end_date = params.end_date.split(/[\t\r\f\n\s]*/g).join('');
		}
		if (params.start_date) {
			params.start_date = params.start_date.split(/[\t\r\f\n\s]*/g).join('');
		}
		merchantWarehouseAllocationList(params).then(res => {
			total.value = res.count
			if (params.page == 1) {
				orderList.value= res.list
			} else {
				orderList.value= [...orderList.value, ...res.list]
			}
			if (orderList.value.length === 0) {
				loadStatus.value= 'empty';
			} else if (res.list.length < params.size) {
				loadStatus.value= 'nomore';
			} else if (res.count === orderList.value.length) {
				loadStatus.value= 'nomore';
			} else {
				loadStatus.value= 'loadmore';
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
		params.page += 1
		setTimeout(() => {
			getOrderList()
		}, 100);
	})
	
	const handleConfirm = ((e,index) =>{
		defaultIndex.value= [index]
		warehouseValue2.value= e.warehouse_name
		params.outbound_warehouse_id = e.warehouse_id
		
		showpicker.value= false
		params.page = 1
		orderList.value= []
		getOrderList()
	})
	
	const handleConfirm1 = ((e,index) =>{
		defaultIndex1.value= [index]
		warehouseValue1.value= e.warehouse_name
		params.entry_warehouse_id = e.warehouse_id
		
		showpicker1.value= false
		params.page = 1
		orderList.value= []
		getOrderList()
	})
	
	const handleCheck = ((index) =>{
		warehouseType.value= index
		if(index === 1){
			showpicker1.value= true
		}else{
			showpicker.value= true
		}
	})
	
	const handleDelVal = ((index) =>{
		if(index === 1){
			warehouseValue1.value= ''
			params.entry_warehouse_id = ''
		}else{
			warehouseValue2.value= ''
			params.outbound_warehouse_id = ''
		}
		params.page = 1
		orderList.value= []
		getOrderList()
	})
	
	const getWarehouseList = (() =>{
		warehouseList().then(res => {
			warehouseData.value= res.list
			warehouseData1.value= res.list
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
</script>

<style>
	page {
		background-color: #f8f8f8;
	}
</style>
<style lang="scss" scoped>
	.box {
		.top {
			padding: 10rpx 20rpx;
			font-size: 28rpx;
			background-color: #fff;
			border-bottom: 1rpx solid #f8f8f8;
			
			.item{
				display: flex;
				align-items: center;
				height: 70rpx;
				view:nth-child(2){
					margin-left: 20rpx;
					display: flex;
					align-items: center;
					flex: 1;
					input{
						height: 60rpx;
						width: 100%;
						font-size: 26rpx;
						border-bottom: 1rpx solid #ddd;
						text-align: center;
						pointer-events: none;
						flex: 1;
					}
				}
			}
		}

		.content {
			padding: 0rpx 20rpx;

			.item {
				margin-top: 15rpx;
				padding: 20rpx 25rpx;
				background-color: #FFFFFF;

				.num {
					font-size: 26rpx;
					display: flex;
					justify-content: space-between;

					.list_type {
						color: $theme-color;
						font-size: 24rpx;
					}
				}

				.name,
				.count,
				.money,
				.time {
					font-size: 26rpx;
					color: #515256;
					margin-top: 10rpx;
				}

				.btn {
					margin-top: 20rpx;
					display: flex;
					align-items: center;
					justify-content: flex-end;
					width: 100%;

					view {
						margin-left: 20rpx;
						padding: 5rpx 30rpx;
						font-size: 26rpx;
						color: #484848;
						border-radius: 5rpx;
						background-color: #2e97de;
						color: #fff;
					}
				}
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
				background-color: #fff;
				font-size: 28rpx;

				.title {
					margin-bottom: 10rpx;
				}

				.goods {
					padding: 0rpx 10rpx;
					max-height: 50vh;
					overflow-y: scroll;
					background-color: #f3f4f6;

					.goods_item {
						border-bottom: 6rpx dashed #fa685d;
						.cell_item_top{
							padding: 10rpx 0rpx;
							display: flex;
							
							.img {
								image {
									width: 120rpx;
									height: 120rpx;
									vertical-align: bottom;
								}
							}
							
							.info {
								margin: 0rpx 15rpx;
								flex: 1;
							
								.name {
									margin-bottom: 10rpx;
								}
								.num{
									margin-top: 10rpx;
									display: flex;
									align-items: center;
									input{
										padding: 5rpx 10rpx;
										border-bottom: 1rpx solid #ebecee;
										font-size: 26rpx;
										flex: 1;
									}
								}
								.time{
									margin-top: 5rpx;
									display: flex;
									align-items: center;
									view{
										padding: 0rpx 15rpx;
										display: flex;
										align-items: center;
										justify-content: center;
										height: 50rpx;
										background-color: #00a0ac;
										color: #fff;
										font-size: 26rpx;
									}
								}
							}
						}
						.cell_item_bottom{
							flex: 1;
							.time_item{
								position: relative;
								margin-bottom: 10rpx;
								padding: 0rpx 5rpx;
								font-size: 26rpx;
								border-radius: 5rpx;
								background-color: #fff;
								.time_input{
									display: flex;
									align-items: center;
									input{
										padding: 8rpx;
										border-bottom: 1rpx solid #ececec;
										font-size: 26rpx;
										flex: 1;
									}
								}
								.del{
									position: absolute;
									top: 0rpx;
									right: 0rpx;
									image{
										width: 45rpx;
										height: 45rpx;
										vertical-align: bottom;
									}
								}
							}
						}
					}
				}
				
				.cell{
					display: flex;
					align-items: center;
					width: 100%;
					.must{
						margin-bottom: 10rpx;
					}
					input{
						flex: 1;
						margin-right: 10rpx;
						padding: 10rpx 20rpx;
						font-size: 26rpx;
						background-color: #fff;
						border-bottom: 1rpx solid #f8f8f8;
					}
				}
				

				.img {
					padding: 0rpx 10rpx;
				}

				.btn {
					margin-top: 10rpx;
					display: flex;
					align-items: center;
					justify-content: space-between;
					width: 100%;

					view {
						width: 48%;
						height: 80rpx;
						line-height: 80rpx;
						text-align: center;
						background-color: #6fcb28;
						color: #fff;
					}

					view:nth-child(1) {
						background-color: #fff;
						border: 1rpx solid #dddddd;
						color: #666;
					}
					
					.active{
   						background-color: #ccc;
   						color: #fff;
   					}
				}
			
			}
		}
	}
</style>