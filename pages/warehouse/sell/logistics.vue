<template>
	<view class="box">
		<bc-title title="订单物流单列表" :showBack="true"></bc-title>
		<view class="test">
			<view class="search">
				<view class="search_item">
					<up-search shape="square" placeholder="请输入物流单号" v-model="params.key_word" height="60rpx"
						:clearabled="true" @search="handleSearch" @custom="handleSearch"></up-search>
				</view>
			</view>
		</view>
		<view class="content" :style="{ 'paddingTop': '108rpx'}">
			<view style="border-bottom: 1rpx solid #f8f8f8;" v-for="(item,index) in logisticsData" :key="item.id">
				<view class="item">
					<view class="title">
						<text class="bc-line-2">物流单号 - {{item.code}}</text>
					</view>
					<view class="info">
						<view class="info_content">
							<view class="info_item">
 								<view>快递费用：</view>
 								<view>{{item.amount}}元</view>
 							</view>
							<view class="info_item">
								<view>快递公司：</view>
								<view>{{item.express_name}}</view>
							</view>
							<view class="info_item">
								<view>开单时间：</view>
								<view>{{item.c_time}}</view>
							</view>
							<view class="info_item">
								<view>开单商品：</view>
								<text>
									<view class="goods" v-for="it in item.goods_list" :key="it.goods_id">
										<view class="goods_img">
											<image :src="it.goods_image" mode=""></image>
										</view>
										<view class="goods_info">
											<view class="name">
												{{it.goods_name}}
											</view>
											<view class="unit">
												{{it.goods_unit ? (it.goods_unit + (it.goods_unit_name && it.goods_unit_name.length > 2 ? it.goods_unit_name.slice(0,it.goods_unit_name.indexOf('/')) : '') + ' x ' + (it.goods_unit_scale + it.goods_spec)) : ''}}
											</view>
										</view>
										<view class="goods_num">
											x{{it.goods_count}}件
										</view>
									</view>
								</text>
							</view>
							<view class="info_item">
								<view>快递图片：</view>
								<image @click="handlePreview(item.images_list)" :src="it" mode=""
									v-for="(it, i) in item.images_list" :key="i"></image>
							</view>
						</view>
					</view>
					<view class="btns">
						<view class="" @click="handleDel(item)">删除</view>
						<view class="" @click="handleEdit(item)">修改</view>
					</view>
				</view>
			</view>
			<bc-loadmore :status="loadStatus" bg-color="#f8f8f8"></bc-loadmore>
		</view>
		<view class="btn1">
			<view class="" @click="handleStorage">
				新增物流单
			</view>
		</view>
		<view class="pop" v-show="storageShow">
			<view class="pop_content">
				<view class="title">
					订单编号：{{storageData.order_no}}
				</view>
				<view class="title">
					订单商品：
				</view>
				<view class="goods" v-if="storageData.mall_order_goods_outbound_list">
					<checkbox-group @change="checkboxChange">
						<view class="goods_item" v-for="(item, index) in storageData.mall_order_goods_outbound_list"
							:key="item.goods_id">
							<view class="img">
								<image v-if="item.goods_image" :src="item.goods_image" mode=""></image>
								<image v-else src="/static/images/status/noimg.png" mode=""></image>
							</view>
							<view class="info">
								<view class="name bc-line-2">
									{{item.goods_name}}
								</view>
								<view class="name">
									{{item.goods_unit ? (item.goods_unit + (item.goods_unit_name && item.goods_unit_name.length > 2 ? item.goods_unit_name.slice(0,item.goods_unit_name.indexOf('/')) : '') + ' x ' + (item.goods_unit_scale + item.goods_spec)) : ''}}
								</view>
								<view class="num" style="display: flex;align-items: center;">
									<up-number-box inputWidth="120rpx" integer
										v-model="item.initialCount"></up-number-box>
									<text style="margin-left: 10rpx;">件</text>
								</view>
							</view>
							<view class="checked">
								<checkbox :checked="item.isChecked" :name="item.goods_id" :value="item.goods_id">
								</checkbox>
							</view>
						</view>
					</checkbox-group>
				</view>
				<view class="cell">
 					<view class="must">
 						快递费用：
 					</view>
 					<input type="number" placeholder="请输入快递费用" v-model="amount" />
 				</view>
				<view class="cell">
					<view class="must">
						快递单号：
					</view>
					<input @focus="isFocus = true" @blur="isFocus = false" type="text" placeholder="请输入快递单号"
						v-model="code" />
					<view style="padding: 0rpx 10rpx;" @click="handleScan">
						<up-icon name="scan" color="#00a0ac" size="60rpx"></up-icon>
					</view>
				</view>
				<view class="cell">
					<view class="must">
						快递公司：
					</view>
					<view class="" @click="expressShow = true">
						<input style="pointer-events: none;" disabled type="text" placeholder="请选择快递公司"
							v-model="expressName" />
					</view>
				</view>
				<!-- <view class="cell">
					<view class="must">
						快递公司编号：
					</view>
					<input type="text" placeholder="请输入快递公司编号" v-model="expressCoding" />
				</view> -->
				<view class="title">
					快递图片：
				</view>
				<view class="img">
					<bc-upload-image :multiple="true" :maxCount="3" :imgList="fileList3" @success="uploadSuccess" @delete="uploadDelete"></bc-upload-image>
				</view>
				<view class="btn">
					<view class="" @click="handleClose">
						取消
					</view>
					<view :class="[isCommit ? 'active' : '']" @click="handleCommit">
						{{isEdit ? '确认修改' : '确认新增'}}
					</view>
				</view>
			</view>
		</view>
		<up-popup mode="bottom" :show="expressShow" @close="expressShow = false">
			<view class="pop1">
				<view class="search">
					<up-search shape="square" placeholder="请输入快递公司名称" v-model="expressParams.key_word" height="60rpx"
						:clearabled="true" @search="handleExpressSearch" @custom="handleExpressSearch"></up-search>
				</view>
				<scroll-view class="lately" :scroll-y="true" @scrolltolower="handleLower">
					<view class="item" v-for="item in expressData" :key="item.id">
						<view class="" @click="handleClickExpress(item)">{{item.name}}</view>
					</view>
					<bc-loadmore :status="expressLoadStatus"></bc-loadmore>
				</scroll-view>
			</view>
		</up-popup>
	</view>
</template>

<script setup>
	import {
		merchantMallOrderDetail,
		expressOrderList,
		expressCodeList,
		expressOrderBathDelete,
		expressOrderCreate,
		expressOrderUpdate,
		searchGoods
	} from '@/api/warehouse.js'
	import {
		loginStore
	} from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		userInfo
	} = storeToRefs(loginInfo)

	const loadStatus = ref('loading')
	const expressLoadStatus = ref('loading')
	const statusBarHeight = ref(0)
	const params = reactive({
		desc: "yes",
		order_by: "id",
		page: 1,
		size: 20,
		key_word: "",
		order_no: "",
		order_code: "",
		offline_order_code: "",
		company_id: ""
	})
	const expressParams = reactive({
		desc: "yes",
		order_by: "priority",
		page: 1,
		size: 20,
		key_word: ""
	})
	const logisticsData = ref([])
	const expressData = ref([])
	const orderId = ref('')
	const warehouseId = ref('')
	const orderDetail = ref({})
	const storageData = ref({})
	const storageShow = ref(false)
	const fileList3 = ref([])
	const goodsIdList = ref([])
	const isCommit = ref(false)
	const code = ref('')
	const expressCoding = ref('')
	const expressName = ref('')
	const expressShow = ref(false)
	const isEdit = ref('')
	const isFocus = ref(false)
	const amount = ref('')

	onLoad((options) => {
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight'];
		orderId.value = options.id
		warehouseId.value = options.wId
		params.company_id = userInfo.value.user_company_id
		getOrderDeatil()
		getExpressCodeList()
	})

	onReachBottom(() => {
		if (loadStatus.value != 'loadmore') {
			return false
		}
		loadStatus.value = 'loading'
		params.page += 1
		setTimeout(() => {
			getList()
		}, 100);
	})
	
	const handleScan = (() =>{
		uni.scanCode({
			success: (res) => {
				if(!res.result){
					uni.$u.toast("扫码失败，请重试");
					return
				}
				code.value = res.result
			}
		});
	})

	const handleCommit = (() => {
		if (isCommit.value) return
		if (goodsIdList.value.length <= 0) {
			uni.$u.toast('请选择商品');
			return
		}
		if (!code.value || code.value === '') {
			uni.$u.toast('请填写物流单号');
			return
		}
		if (!expressName.value || expressName.value === '') {
			uni.$u.toast('请选择快递公司');
			return
		}
		
		const arr1 = storageData.value.mall_order_goods_outbound_list
			.filter(item => goodsIdList.value.includes(item.goods_id))
			.map(item => ({
				goods_id: item.goods_id,
				goods_count: item.initialCount
			}));
		const arr2 = fileList3.value.map(item => item.url)
		isCommit.value = true
		uni.showLoading({
			title: '操作中',
			mask: true
		});
		if (isEdit.value) {
			expressOrderUpdate({
				warehouse_id: warehouseId.value,
 				amount: amount.value,
				id: isEdit.value,
				code: code.value,
				express_coding: expressCoding.value,
				express_name: expressName.value,
				images_list: arr2,
				company_id: params.company_id,
				express_type: 2,
				goods_list: arr1,
			}).then(res => {
				uni.$u.toast("操作成功");
				handleClose()
				handleSearch()
			}).catch(err => {
				uni.$u.toast(err.msg);
			}).finally(() => {
				isCommit.value = false
				uni.hideLoading();
			})
		} else {
			expressOrderCreate({
				warehouse_id: warehouseId.value,
				amount: amount.value,
				order_no: params.order_no,
				order_code: "",
				offline_order_code: "",
				code: code.value,
				express_coding: expressCoding.value,
				express_name: expressName.value,
				images_list: arr2,
				company_id: params.company_id,
				express_type: 2,
				goods_list: arr1,
			}).then(res => {
				uni.$u.toast("操作成功");
				handleClose()
				handleSearch()
			}).catch(err => {
				uni.$u.toast(err.msg);
			}).finally(() => {
				isCommit.value = false
				uni.hideLoading();
			})
		}
	})
	const checkboxChange = ((item) => {
		let goodsId = findSingleDifference(item.detail.value, goodsIdList.value)
		const targetProduct = storageData.value.mall_order_goods_outbound_list.find(item => item.goods_id ==
			goodsId);
		if (item.detail.value.length > goodsIdList.value.length) { // 选中
			targetProduct.isChecked = true
		} else {
			targetProduct.isChecked = false
		}
		goodsIdList.value = item.detail.value
	})
	const findSingleDifference = ((arr1, arr2) => {
		const longer = arr1.length > arr2.length ? arr1 : arr2;
		const shorter = arr1.length > arr2.length ? arr2 : arr1;
		const shorterSet = new Set(shorter);
		return longer.find(item => !shorterSet.has(item));
	})
	const handleClose = (() => {
		isEdit.value = ''
		code.value = ''
		expressCoding.value = ''
		expressName.value = ''
		amount.value = ''
		storageShow.value = false
		storageData.value = {}
		fileList3.value = []
		goodsIdList.value = []
	})
	const handleStorage = (() => {
		storageShow.value = true
		let obj = JSON.parse(JSON.stringify(orderDetail.value))
		let newArr = obj.mall_order_goods_outbound_list.filter(item => item.warehouse == warehouseId.value)
		obj.mall_order_goods_outbound_list = newArr
		storageData.value = obj
		storageData.value.mall_order_goods_outbound_list.forEach(item => {
			item.isChecked = false
			item.initialCount = 1
		})
	})
	const handleDel = ((item) => {
		uni.showModal({
			title: '提示',
			content: '确定要删除吗',
			success: (res) => {
				if (res.confirm) {
					expressOrderBathDelete({
						ids: [item.id]
					}).then(res => {
						uni.$u.toast('删除成功!');
						handleSearch()
					}).catch(err => {
						uni.$u.toast(err.msg);
					})
				}
			}
		});
	})
	const handleEdit = ((item) => {
		code.value = item.code
		expressCoding.value = item.express_coding
		expressName.value = item.express_name
		amount.value = item.amount
		isEdit.value = item.id
		fileList3.value = item.images_list.map(it => {
			return {
				url: it
			}
		})
		let obj = JSON.parse(JSON.stringify(orderDetail.value))
		const idSet = new Set(item.goods_list.map(it => it.goods_id));
		storageData.value = obj
		storageData.value.mall_order_goods_outbound_list.forEach(it => {
			if (idSet.has(it.goods_id)) {
				it.isChecked = true
				const num = item.goods_list.find(its => its.goods_id === it.goods_id).goods_count
				it.initialCount = num
			} else {
				it.isChecked = false
				it.initialCount = 1
			}
		})
		goodsIdList.value = item.goods_list.map(it => it.goods_id)
		storageShow.value = true
	})
	const handlePreview = ((arr) => {
		uni.previewImage({
			urls: arr
		});
	})
	const uploadSuccess = ((item) =>{
		fileList3.value.push({
			url: item
		})
	})
	const uploadDelete = ((item) =>{
		fileList3.value.splice(item.index, 1)
	})
	const handleSearch = (() => {
		logisticsData.value = []
		params.page == 1
		getList()
	})
	const getList = (() => {
		loadStatus.value = 'loading';
		expressOrderList(params).then(res => {
			if (params.page == 1) {
				logisticsData.value = res.list
			} else {
				logisticsData.value = [...logisticsData.value, ...res.list]
			}
			if (logisticsData.value.length === 0) {
				loadStatus.value = 'empty';
			} else if (res.list.length < params.size) {
				loadStatus.value = 'nomore';
			} else if (res.count === logisticsData.value.length) {
				loadStatus.value = 'nomore';
			} else {
				loadStatus.value = 'loadmore';
			}
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	const getOrderDeatil = (() => {
		merchantMallOrderDetail({
			order_id: orderId.value
		}).then(res => {
			orderDetail.value = res
			params.order_no = orderDetail.value.order_no
			getList()
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	const handleClickExpress = ((item) => {
		expressCoding.value = item.code
		expressName.value = item.name
		expressShow.value = false
	})
	const getExpressCodeList = (() => {
		expressLoadStatus.value = 'loading';
		expressCodeList(expressParams).then(res => {
			if (expressParams.page == 1) {
				expressData.value = res.list
			} else {
				expressData.value = [...expressData.value, ...res.list]
			}
			if (expressData.value.length === 0) {
				expressLoadStatus.value = 'empty';
			} else if (res.list.length < expressParams.size) {
				expressLoadStatus.value = 'nomore';
			} else if (res.count === expressData.value.length) {
				expressLoadStatus.value = 'nomore';
			} else {
				expressLoadStatus.value = 'loadmore';
			}
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	const handleLower = (() => {
		if (expressLoadStatus.value != 'loadmore') {
			return false
		}
		expressLoadStatus.value = 'loading'
		expressParams.page += 1
		setTimeout(() => {
			getExpressCodeList()
		}, 100);
	})
	const handleExpressSearch = (() => {
		expressData.value = []
		expressParams.page == 1
		getExpressCodeList()
	})
</script>

<style>
	page {
		background-color: #f8f8f8;
	}
</style>
<style lang="scss" scoped>
	.box {
		width: 100%;
		background-color: #f8f8f8;

		.test {
			position: fixed;
			left: 0;
			width: 100%;
			z-index: 999;

			.search {
				padding: 10rpx 30rpx;
				display: flex;
				justify-content: space-between;
				align-items: center;
				width: 100%;
				height: 88rpx;
				color: #00a0ac;
				background-color: #fff;
				box-sizing: border-box;
				border-bottom: 1rpx solid #f8f8f8;

				.search_item {
					flex: 1;
				}

				.search_qr {
					margin: 0rpx 10rpx;
				}

				.search_calss {
					font-size: 28rpx;
				}
			}
		}

		.content {
			padding: 0rpx 20rpx;
			padding-top: 88rpx;
			padding-bottom: 120rpx;
			width: 100%;

			.item {
				margin-bottom: 20rpx;
				padding: 15rpx 20rpx;
				width: 100%;
				color: #333;
				background-color: #fff;
				border-radius: 20rpx;

				.title {
					display: flex;
					justify-content: space-between;
					align-items: center;
					margin-bottom: 15rpx;
					font-size: 28rpx;
					padding-bottom: 10rpx;
					border-bottom: 1rpx solid #f8f8f8;

					text {
						margin-right: 5rpx;
						flex: 1;
					}
				}

				.info {
					display: flex;
					width: 100%;
					font-size: 26rpx;
					color: #92959b;

					.img {
						image {
							width: 100rpx;
							height: 100rpx;
							border-radius: 10rpx;
						}
					}

					.info_content {
						flex: 1;

						.info_item {
							margin-bottom: 2rpx;
							display: flex;
							width: 100%;

							view:nth-child(1) {}

							view:nth-child(2) {
								flex: 1;
								color: #333;
							}

							image {
								margin-right: 15rpx;
								width: 80rpx;
								height: 80rpx;
							}

							text {
								flex: 1;

								.goods {
									margin-bottom: 10rpx;
									padding: 10rpx;
									display: flex;
									width: 100%;
									background-color: #f8f8f8;

									.goods_img {
										image {
											width: 80rpx;
											height: 80rpx;
										}
									}

									.goods_info {
										margin-right: 10rpx;
										flex: 1;

										.unit {
											font-size: 24rpx;
											color: #666;
										}
									}

									.goods_num {
										font-size: 24rpx;
									}
								}
							}
						}
					}
				}

				.btns {
					display: flex;
					justify-content: flex-end;
					width: 100%;

					view {
						margin-left: 20rpx;
						padding: 5rpx 25rpx;
						font-size: 22rpx;
						color: #666;
						border: 1rpx solid #c7c7c7;
						border-radius: 5rpx;
					}
				}
			}
		}

		.btn1 {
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
				background-color: #fff;
				font-size: 27rpx;

				.title {
					margin-bottom: 10rpx;
				}

				.goods {
					padding: 0rpx 10rpx;
					max-height: 50vh;
					overflow-y: scroll;

					.goods_item {
						padding: 10rpx 0rpx;
						margin-bottom: 10rpx;
						display: flex;
						// align-items: center;
						justify-content: space-between;
						border-bottom: 1rpx solid #dddddd;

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

							.ctime {
								.ctime_content {
									.ctime_item {
										position: relative;
										margin-top: 5rpx;
										padding: 0rpx 10rpx;
										border: 1rpx solid #666;
										border-radius: 5rpx;

										.ctime_time {
											margin-top: 5rpx;
										}

										.ctime_num {
											display: flex;
											align-items: center;

											input {
												flex: 1;
											}
										}

										.ctime_tip {
											position: absolute;
											right: -45rpx;
											top: 40%;
											transform: translate(0, -50%);
											color: #ccc;
											font-weight: bold;
											font-size: 32rpx;
										}

										.ctime_tip_active {
											color: #00a0ac;
										}
									}

									.ctime_no_active {
										color: #ccc;
										border: 1rpx solid #ccc;
									}

									.ctime_active {
										border: 1rpx solid #00a0ac;
										background-color: rgba(111, 203, 40, .5);
									}
								}
							}
						}
					}
				}

				.cell {
					display: flex;
					align-items: center;
					width: 100%;

					.must {
						margin-bottom: 10rpx;
					}

					input {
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
						background-color: #00a0ac;
						color: #fff;
					}

					view:nth-child(1) {
						background-color: #fff;
						border: 1rpx solid #dddddd;
						color: #666;
					}

					.active {
						background-color: #ccc;
						color: #fff;
					}
				}

			}
		}

		.pop1 {
			padding: 20rpx;
			height: 60vh;
			background-color: #fff;
			font-size: 26rpx;

			.search {}

			.lately {
				padding-top: 10rpx;
				height: calc(60vh - 100rpx);

				.item {
					padding: 15rpx;
					border-bottom: 1rpx solid #f8f8f8;
				}
			}
		}
	}
</style>