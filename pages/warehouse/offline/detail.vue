<template>
	<view class="box">
		<bc-title title="线下销售单详情" :showBack="true"></bc-title>
		<view class="content">
			<view class="title">
				商品列表
			</view>
			<view class="goods_list">
				<view class="item" v-for="(item, index) in orderData.goods_list" :key="index">
					<view class="img">
						<view class="package bc-line-2" v-if="item.package_id">
							{{item.package_name}}
						</view>
						<bc-image :src="item.goods_image" width="120" height="120" radius="10"></bc-image>
					</view>
					<view class="info">
						<view class="name">
							{{item.goods_name}}
						</view>
						<view class="price">
							<view class="left">
								<view class="">
									数量: {{item.goods_count}}
									<text style="margin-left: 10rpx;">{{item.specification_type === 1 ? '件' : (item.goods_spec ? `${item.goods_spec.split('/')[0]}` : '')}}</text>
								</view>
							</view>
						</view>
					</view>
					<view class="icon">
					</view>
				</view>
			</view>

			<view class="cell">
				<view class="item1">
					<view class="title1">
						销售仓库:
					</view>
					<view class="text">
						{{orderData.warehouse_name}}
					</view>
					<view class="icon">
					</view>
				</view>
			</view>

			<view class="cell">
				<view class="item1">
					<view class="title1">
						客户名称:
					</view>
					<view class="text" v-if="orderData.customer_info">
						{{orderData.customer_info.name}}
					</view>
					<view class="icon">
					</view>
				</view>
				<view class="item1">
					<view class="title1">
						客户电话:
					</view>
					<view class="text" v-if="orderData.customer_info">
						{{orderData.customer_info.phone}}
					</view>
					<view class="icon">
					</view>
				</view>
			</view>

			<view class="cell">
				<view class="item1">
					<view class="title1">
						收货人名称:
					</view>
					<view class="text">
						{{orderData.buyer_name}}
					</view>
					<view class="icon">
					</view>
				</view>
				<view class="item1">
					<view class="title1">
						收货人电话:
					</view>
					<view class="text">
						{{orderData.buyer_phone}}
					</view>
					<view class="icon">
					</view>
					<!-- <view class="icon" style="padding-right: 20rpx;box-sizing: border-box;background-color: #fff;"
						@click="handlePhone(orderData.buyer_phone)">
						<u-icon name="phone-fill" color="#00a0ac" size="45rpx"></u-icon>
					</view> -->
				</view>
				<view class="item1">
					<view class="title1">
						收货省市区:
					</view>
					<view class="text">
						{{orderData.buyer_province + orderData.buyer_city + orderData.buyer_area}}
					</view>
					<view class="icon">
					</view>
				</view>
				<view class="item1">
					<view class="title1">
						详细地址:
					</view>
					<view class="text">
						{{orderData.buyer_address}}
					</view>
					<view class="icon">
					</view>
				</view>
			</view>

			<view class="cell" v-if="orderData.create_operator">
				<view class="item1">
					<view class="title1">
						操作人:
					</view>
					<view class="text">
						{{orderData.create_operator.name ? orderData.create_operator.name : ''}}
					</view>
					<view class="icon">
					</view>
				</view>
				<view class="item1">
					<view class="title1">
						操作人电话:
					</view>
					<view class="text">
						{{orderData.create_operator.phone ? orderData.create_operator.phone : ''}}
					</view>
					<view class="icon">
					</view>
				</view>
			</view>

			<view class="cell">
				<view class="item1">
					<view class="title1">
						单号:
					</view>
					<view class="text">
						{{orderData.order_code}}
					</view>
					<view class="icon">
					</view>
				</view>
				<view class="item1">
					<view class="title1">
						开单日期:
					</view>
					<view class="text">
						{{orderData.order_create_time}}
					</view>
					<view class="icon">
					</view>
				</view>
				<view class="item1">
					<view class="title1">
						备注:
					</view>
					<view class="text">
						{{orderData.order_info}}
					</view>
					<view class="icon">
					</view>
				</view>
			</view>

			<view class="order_list" v-if="orderData.warehouse_entry && orderData.warehouse_entry.length > 0">
				<view class="title">
					出库单
				</view>
				<view class="order_box">
					<view class="order_item" v-for="(item, index) in orderData.warehouse_entry" :key="index">
						<view class="order_cell">
							<view class="">
								出库单号：
							</view>
							<view class="">
								{{item.code}}
							</view>
						</view>
						<view class="order_cell">
							<view class="">
								出库时间：
							</view>
							<view class="">
								{{item.c_time}}
							</view>
						</view>
						<view class="order_cell">
							<view class="">
								仓&emsp;&emsp;库：
							</view>
							<view class="">
								{{item.warehouse_name}}
							</view>
						</view>
						<view class="order_cell">
							<view class="">
								出库商品：
							</view>
							<view class="">
								<view class="goods" v-for="it in item.goods_list" :key="it.id">
									<bc-image :src="it.goods_snap.goods_image" width="80" height="80" radius="10"></bc-image>
									<view class="info">
										<view class="bc-line-2">
											{{it.goods_snap.goods_name}}
										</view>
										<view class="">
											{{it.goods_count}}
											<text v-if="it.goods_snap.goods_unit_scale !== 0 && it.goods_snap.goods_unit_scale !== null">
												({{parseInt(Number(it.goods_count) / Number(it.goods_snap.goods_unit_scale)) ? parseInt(Number(it.goods_count) / Number(it.goods_snap.goods_unit_scale)) : 0}}{{it.goods_snap.goods_unit_scale || it.goods_snap.goods_unit_scale == '0' ? '件' : ''}}{{(it.goods_count % it.goods_snap.goods_unit_scale) ? (it.goods_count % it.goods_snap.goods_unit_scale + (it.goods_snap.goods_unit_name ? it.goods_snap.goods_unit_name.slice(it.goods_snap.goods_unit_name.indexOf('/')+1) : '')) : ''}})
											</text>
										</view>
									</view>
								</view>
							</view>
						</view>
						<view class="order_cell">
							<view class="">
								备&emsp;&emsp;注：
							</view>
							<view class="">
								{{item.note}}
							</view>
						</view>
						<view class="order_cell">
							<view class="">
								相关图片：
							</view>
							<view class="">
								<view class="imgs" @click="handlePreview(item.images_list)">
									<image :src="it" v-for="(it, i) in item.images_list" :key="i"></image>
								</view>
							</view>
						</view>
					</view>
				</view>
			</view>

			<view class="order_list" v-if="orderData.express_list && orderData.express_list.length > 0">
				<view class="title">
					出库物流单
				</view>
				<view class="order_box">
					<view class="order_item" v-for="(item, index) in orderData.express_list" :key="index">
						<view class="order_cell">
							<view class="">
								操作人：
							</view>
							<view class="">
								{{item.operator_info.name}}
							</view>
						</view>
						<view class="order_cell">
							<view class="">
								出库物流单号：
							</view>
							<view class="">
								{{item.code}}
							</view>
						</view>
						<view class="order_cell">
							<view class="">
								创建时间：
							</view>
							<view class="">
								{{item.c_time}}
							</view>
						</view>
						<view class="order_cell">
							<view class="">
								物流费用：
							</view>
							<view class="">
								{{item.amount}}元
							</view>
						</view>
						<view class="order_cell">
							<view class="">
								物流费用承受方：
							</view>
							<view class="">
								{{item.bear_info}}
							</view>
						</view>
						<view class="order_cell">
							<view class="">
								物流公司：
							</view>
							<view class="">
								{{item.express_name}}
							</view>
						</view>
						<view class="order_cell">
							<view class="">
								司机车牌号：
							</view>
							<view class="">
								{{item.car_number}}
							</view>
						</view>
						<view class="order_cell">
							<view class="">
								司机手机号：
							</view>
							<view class="">
								{{item.driver_phone}}
							</view>
						</view>
						<view class="order_cell">
							<view class="">
								司机名称：
							</view>
							<view class="">
								{{item.driver_name}}
							</view>
						</view>
						<view class="order_cell">
							<view class="">
								相关图片：
							</view>
							<view class="">
								<view class="imgs" @click="handlePreview(item.images_list)">
									<image :src="it" v-for="(it, i) in item.images_list" :key="i"></image>
								</view>
							</view>
						</view>
					</view>
				</view>
			</view>
		</view>
		<view class="btns">
			<view class="" @click="handleLogistics">
				物流单
			</view>
			<view class="" @click="handleStorage" v-if="orderData.order_goods_status !== 3 && orderData.status === 1">
				出库
			</view>
		</view>
		<view class="pop" v-show="storageShow">
			<view class="pop_content">
				<view class="title">
					订单编号：{{storageData.order_code}}
				</view>
				<view class="title">
					订单商品：
				</view>
				<view class="goods" v-if="storageData">
					<checkbox-group @change="checkboxChange">
						<view class="goods_item" v-for="(item, index) in storageData.goods_list" :key="item.goods_id">
							<view class="img">
								<bc-image :src="item.goods_image" width="120" height="120" radius="10"></bc-image>
							</view>
							<view class="info">
								<view class="name bc-line-2">
									{{item.goods_name}}
								</view>
								<view class="num">
									<text class="">商品规格：</text>
									{{item.goods_unit ? (item.goods_unit + (item.goods_unit_name && item.goods_unit_name.length > 2 ? item.goods_unit_name.slice(0,item.goods_unit_name.indexOf('/')) : '') + ' x ' + (item.goods_unit_scale + item.goods_spec)) : ''}}
								</view>
								<!-- <view class="num">
									<text class="bc-musts">出库数量：</text>
									<input style="flex: 1;" placeholder="件数换算个数" type="number" :value="item.goodsNum" @input="handleConversion($event, item, item.goods_unit_scale)" />件
								</view> -->
								<view class="num">
									<text class="bc-musts">出库数量：</text>
									<u-number-box buttonSize="25" inputWidth="100rpx" integer
										v-model="item.goods_count"></u-number-box><text
										style="margin-left: 10rpx;">{{item.specification_type === 1 ? '件' : (item.goods_spec ? `${item.goods_spec.split('/')[0]}` : '')}}</text>
								</view>
								<view class="num" @click="handleSelectTime(index)">
									<text class="">生产日期：</text>
									<input v-model="item.manufacture_date" disabled type="text"
										style="pointer-events: none;" placeholder="请选择生产日期" />
								</view>
								<view class="num">
									<text class="">有&ensp;效&ensp;期：</text>
									<input v-model="item.warranty" type="number" placeholder="请填写有效期" />( 月 )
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
						备&emsp;&emsp;注：
					</view>
					<input type="text" placeholder="请输入备注" v-model="note" />
				</view>
				<view class="title">
					相关照片：
				</view>
				<view class="img">
					<bc-upload-image :multiple="true" :maxCount="3" :imgList="fileList3" @success="uploadSuccess"
						@delete="uploadDelete"></bc-upload-image>
				</view>
				<view class="btn">
					<view class="" @click="handleClose">
						取消出库
					</view>
					<view :class="[isCommit ? 'active' : '']" @click="handleCommit">
						确定出库
					</view>
				</view>
			</view>
		</view>
		<view class="pop" v-show="expressShow">
			<view class="pop_content">
				<expressVue :expressData="expressData" @close="expressShow = false" @commit="handleCommitExpress">
				</expressVue>
			</view>
		</view>
		<u-datetime-picker closeOnClickOverlay @cancel="showTime3 = false" @confirm="handleConfirm4" :show="showTime3"
			v-model="value3" mode="date"></u-datetime-picker>
	</view>
</template>

<script setup>
	import {
		timeSlotChange,
		getTime,
		getTimes
	} from '@/utils/tools.js'
	import expressVue from '../component/express.vue';
	import {
		offlineOrderDetail,
	} from "@/api/order.js"
	import {
		offlineOrderOutbound,
		offlineOrderExpressCreate
	} from '@/api/warehouse.js'

	const orderId = ref('')
	const orderData = ref({})
	const storageData = ref({})
	const storageShow = ref(false)
	const fileList3 = ref([])
	const goodsIdList = ref([])
	const expressShow = ref(false)
	const expressData = reactive({
		order_id: "",
		order_code: "",
		warehouse_entry_id: "",
		express_code: "",
		express_name: "",
		car_number: "",
		driver_phone: "",
		driver_name: "",
		express_type: 1,
		bear: 1,
		images_list: [],
		amount: 0,
		order_list: []
	})
	const isCommit = ref(false)
	const note = ref('')
	const showTime3 = ref(false)
	const value3 = ref(Date.now())
	const selectIndex = ref('')

	onLoad((options) => {
		orderId.value = options.id
		getDetail()
	})

	const handleConfirm4 = ((e) => {
		storageData.value.goods_list[selectIndex.value].manufacture_date = getTimes(e.value)
		showTime3.value = false
	})
	const handleSelectTime = ((index) => {
		selectIndex.value = index
		showTime3.value = true
	})
	const handlePreview = ((arr) => {
		uni.previewImage({
			urls: arr
		})
	})
	const handleCommitExpress = (() => {
		expressShow.value = false
		expressData.order_list = []
		offlineOrderExpressCreate(expressData).then(res => {
			uni.$u.toast("填写物流单成功");
			getDetail()
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	const handleLogistics = (() => {
		expressShow.value = true
		expressData.order_id = orderData.value.id
		expressData.order_list = orderData.value.warehouse_entry
		expressData.order_code = ''
		expressData.warehouse_entry_id = ''
		expressData.express_code = ''
		expressData.express_name = ''
		expressData.car_number = ''
		expressData.driver_phone = ''
		expressData.driver_name = ''
		expressData.bear = 1
		expressData.images_list = []
		expressData.amount = 0
	})
	const handleCommit = (() => {
		if (isCommit.value) return
		if (goodsIdList.value.length <= 0) {
			uni.$u.toast('请选择出库商品');
			return
		}
		const arr1 = storageData.value.goods_list
			.filter(item => goodsIdList.value.includes(item.goods_id))
			.map(item => ({
				goods_id: item.goods_id,
				goods_count: item.goods_count,
				manufacture_date: item.manufacture_date,
				warranty: item.warranty
			}));
		// let obj = checkGoodsList(arr1)
		// if (!obj.valid) {
		// 	uni.$u.toast(obj.error);
		// 	return
		// }
		isCommit.value = true
		uni.showLoading({
			title: '出库中'
		});
		const arr2 = fileList3.value.map(item => item.url)

		offlineOrderOutbound({
			order_id: storageData.value.id,
			goods_list: arr1,
			images_list: arr2,
			note: note.value
		}).then(res => {
			uni.$u.toast("出库成功");
			handleClose()

			getDetail()
		}).catch(err => {
			uni.$u.toast(err.msg);
		}).finally(() => {
			isCommit.value = false
			uni.hideLoading();
		})
	})
	const checkGoodsList = ((goodsList) => {
		for (let item of goodsList) {
			if (!item.manufacture_date) {
				return {
					valid: false,
					error: '生产日期不能为空'
				};
			}
			// 确保 warranty 是大于零的正整数且没有小数部分
			const warranty = parseInt(item.warranty);
			if (!item.warranty || isNaN(warranty) || warranty <= 0 || warranty.toString() !== item.warranty
				.toString()) {
				return {
					valid: false,
					error: '有效期不能为空且需为正整数'
				};
			}
		}
		return {
			valid: true
		};
	})
	const checkboxChange = ((item) => {
		goodsIdList.value = item.detail.value
	})
	const handleClose = (() => {
		note.value = ''
		storageShow.value = false
		storageData.value = {}
		fileList3.value = []
		goodsIdList.value = []
	})
	const handleStorage = (() => {
		storageShow.value = true
		storageData.value = JSON.parse(JSON.stringify(orderData.value))
		storageData.value.goods_list.forEach(item => {
			item.manufacture_date = ""
			item.warranty = ""
		})
	})
	const uploadSuccess = ((item) => {
		fileList3.value.push({
			url: item
		})
	})
	const uploadDelete = ((item) => {
		fileList3.value.splice(item.index, 1)
	})
	const getDetail = (() => {
		console.log(orderId.value);
		offlineOrderDetail({
			order_id: orderId.value,
			role_template: 7
		}).then(res => {
			orderData.value = res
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
		.content {
			padding: 0rpx 0rpx 100rpx 0rpx;
			width: 100%;
			box-sizing: border-box;
			font-size: 28rpx !important;
			color: #333 !important;

			.title {
				padding: 20rpx 20rpx 20rpx 20rpx;
				width: 100%;
				box-sizing: border-box;
				background-color: #fff;
			}

			.goods_list {
				padding-bottom: 20rpx;
				width: 100%;
				background-color: #fff;
				box-sizing: border-box;

				.item {
					padding: 10rpx 30rpx 10rpx 40rpx;
					display: flex;
					justify-content: space-between;
					align-items: center;
					width: 100%;
					font-size: 28rpx;
					border-top: 1rpx solid #f8f8f8;
					box-sizing: border-box;

					.img {
						margin-right: 20rpx;

						image {
							width: 120rpx;
							height: 120rpx;
						}

						.package {
							width: 130rpx;
							font-size: 26rpx;
							color: red;
						}
					}

					.info {
						display: flex;
						flex-direction: column;
						justify-content: space-between;
						align-items: center;
						flex: 1;

						.name {
							margin-bottom: 10rpx;
							width: 100%;
						}

						.price {
							display: flex;
							width: 100%;

							.left {
								width: 50%;
							}

							.right {
								width: 50%;
							}
						}
					}
				}
			}

			.cell {
				margin-top: 20rpx;
				background-color: #fff;
				width: 100%;
				font-size: 28rpx;
				color: #333;

				.item1 {
					padding: 20rpx 30rpx 20rpx 20rpx;
					display: flex;
					justify-content: space-between;
					align-items: center;
					box-sizing: border-box;
					border-bottom: 1rpx solid #f8f8f8;

					.text {
						margin: 0rpx 20rpx 0rpx 0rpx;
						flex: 1;
					}

					.title1 {
						width: 200rpx;
					}

					.icon {
						display: flex;
						align-items: center;
						background-color: #00a0ac;
						color: #fff;
						border-radius: 10rpx;
						font-size: 26rpx;
					}
				}
			}

			.order_list {
				background-color: #fff;
				font-size: 27rpx;

				.title {
					margin-top: 20rpx;
					border-bottom: 1rpx solid #f8f8f8;
				}

				.order_box {
					padding: 0rpx 20rpx 20rpx;

					.order_item {
						padding: 15rpx;
						margin-top: 20rpx;
						background-color: #f8f8f8;

						.order_cell {
							display: flex;

							view:nth-child(2) {
								flex: 1;
							}

							.goods {
								margin-top: 10rpx;
								display: flex;
								align-items: center;

								.info {
									margin-left: 15rpx;
								}

								image {
									width: 80rpx;
									height: 80rpx;
								}
							}

							.imgs {
								margin-top: 10rpx;
								display: flex;
								flex-wrap: wrap;

								image {
									margin-right: 10rpx;
									margin-bottom: 10rpx;
									width: 100rpx;
									height: 100rpx;
								}
							}
						}
					}
				}
			}
		}

		.btns {
			padding: 0rpx 20rpx;
			position: fixed;
			left: 0;
			bottom: 0;
			display: flex;
			align-items: center;
			justify-content: flex-end;

			width: 100%;
			height: 100rpx;
			background-color: #fff;
			border-top: 1rpx solid #f8f8f8;

			view {
				margin-left: 20rpx;
				padding: 15rpx 30rpx;
				font-size: 26rpx;
				color: #484848;
				border-radius: 5rpx;
				background-color: #2e97de;
				color: #fff;
			}

			view:nth-child(1) {
				background-color: #fca61d;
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
					// padding: 0rpx 10rpx;
					max-height: 50vh;
					overflow-y: scroll;

					.goods_item {
						padding: 10rpx 0rpx;
						margin-bottom: 10rpx;
						display: flex;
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
							margin: 0rpx 10rpx;
							flex: 1;

							.num {
								margin-top: 10rpx;
								display: flex;
								align-items: center;

								text {
									font-size: 28rpx;
								}

								input {
									padding: 5rpx 10rpx;
									border-bottom: 1rpx solid #ebecee;
									font-size: 28rpx;
									flex: 1;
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
						font-size: 28rpx;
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
	}
</style>