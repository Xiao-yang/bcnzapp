<template>
	<view class="box" @click="isShow = false">
		<bc-title :title="editId ? '编辑销售' : '新增销售'" :showBack="true"></bc-title>
		<view class="content">
			<view class="title bc-musts">
 				赊销额度(元)
 			</view>
 			<view class="input">
 				<input disabled border="bottom" style="background-color: #edf2fa;" :value="credit_sales" />
 			</view>
 			<view class="title bc-musts">
 				已使用额度(元)
 			</view>
 			<view class="input">
 				<input disabled border="bottom" style="background-color: #edf2fa;" :value="total_amount" />
 			</view>
 			<view class="title bc-musts">
 				剩余额度(元)
 			</view>
 			<view class="input">
 				<input disabled border="bottom" style="background-color: #edf2fa;" :value="credit_sales - total_amount" />
 			</view>
			<view class="title bc-musts">
				仓库
			</view>
			<view class="input" @click="showpicker = true">
				<input disabled placeholder="请选择仓库" border="bottom"
					style="background-color: #fff;pointer-events: none;" v-model="params.warehouse_name" />
			</view>
			<view class="title bc-musts">
				客户
			</view>
			<view class="input" @click="handleSelectSup">
				<input disabled placeholder="请选择客户" border="bottom"
					style="background-color: #fff;pointer-events: none;" v-model="params.customer_name" />
				<view class="right_btn" @click.stop="showAddress = true" v-if="addressData.length > 1">
					切换收货地址
				</view>
			</view>
			<view class="title">
				开单日期
			</view>
			<view class="input" @click="showpicker1 = true">
				<input disabled placeholder="请选择开单日期" border="bottom"
					style="background-color: #fff;pointer-events: none;" v-model="params.order_create_time" />
			</view>
			<view class="title bc-musts">
				运费承担方
			</view>
			<view class="input">
				<up-radio-group v-model="params.freight_bearer">
				  	<up-radio style="margin-right: 40rpx;" activeColor="#00a0ac" :name="1" label="供方"></up-radio>
				  	<up-radio activeColor="#00a0ac" :name="2" label="需方"></up-radio>
				</up-radio-group>
			</view>
			<view class="title bc-musts">
				收货人名称
			</view>
			<view class="input">
				<input placeholder="填写收货人名称" border="bottom"
					style="background-color: #fff;" v-model="params.buyer_name" />
			</view>
			<view class="title bc-musts">
				收货人电话
			</view>
			<view class="input">
				<input placeholder="填写收货人电话" border="bottom"
					style="background-color: #fff;" v-model="params.buyer_phone" />
			</view>
			<view class="title bc-musts">
				收货省市区
			</view>
			<view class="input" @click="show = true">
				<input placeholder="填写收货省市区" border="bottom"
					style="background-color: #fff;pointer-events: none;" v-model="params.buyer_AddStr" />
			</view>
			<view class="title bc-musts">
				收货详细地址
			</view>
			<view class="input">
				<input placeholder="填写收货详细地址" border="bottom"
					style="background-color: #fff;" v-model="params.buyer_address" />
			</view>
			<view class="title">
				其他费用
			</view>
			<view class="input">
				<input placeholder="填写其他费用" border="bottom"
					style="background-color: #fff;" v-model="params.other_fee" />
			</view>
			<view class="title">
				其他费用说明
			</view>
			<view class="input">
				<input placeholder="填写其他费用说明" border="bottom"
					style="background-color: #fff;" v-model="params.other_fee_note" />
			</view>
			<view class="title">
				备注
			</view>
			<view class="input">
				<input placeholder="填写备注" border="bottom"
					style="background-color: #fff;" v-model="params.order_info" />
			</view>
			<view class="title bc-musts">
				选择商品 <text>（已选择{{goodsList.length}}件商品）</text>
			</view>
			<view class="product">
				<view class="add" @click="handleShow">
					<view class="">
						<u-icon name="plus" color="#666" size="28"></u-icon>
					</view>
				</view>
				<view class="list" v-if="goodsList.length > 0">
					<view class="item" v-for="(item, index) in goodsList" :key="item.goods_id">
						<view class="img">
							<bc-image :src="item.goods_image" width="120" height="120" radius="10"></bc-image>
						</view>
						<view class="info">
							<view class="top">
								<view class="text">
									<view class="name bc-line-2">
										{{item.goods_name}}
									</view>
									<view class="name" style="color: #666;margin: 5rpx 0rpx;">
										{{item.goods_unit ? (item.goods_unit + (item.goods_unit_name && item.goods_unit_name.length > 2 ? item.goods_unit_name.slice(0,item.goods_unit_name.indexOf('/')) : '') + ' x ' + (item.goods_unit_scale + item.goods_spec)) : ''}}
									</view>
									<view class="other">
										价格：<input disabled border="bottom" style="background-color: #f8f8f8;flex: 1;" v-model="item.goods_price" />（元）
									</view>
									<view class="other">
										规格：<up-radio-group v-model="item.specification_type">
				                              	<up-radio style="margin-right: 40rpx;" activeColor="#00a0ac" :name="1" label="大规格"></up-radio>
				                              	<up-radio activeColor="#00a0ac" :name="2" label="小规格"></up-radio>
				                            </up-radio-group>
									</view>
									<view class="other">
										数量：
										<input v-if="item.specification_type == 1" border="bottom" style="flex: 1;" v-model="item.goods_count" @blur="handleInputCount(item)" />
										<u-number-box v-else inputWidth="120rpx" integer v-model="item.goods_count" @change="handleInputCount(item, $event)"></u-number-box>
										（{{item.specification_type == 1 ? '件' : (item.goods_spec ? item.goods_spec.split('/')[0] || '瓶' : '瓶')}}）
									</view>
									<view class="other">
										总价：<input type="number" border="bottom" style="flex: 1;" v-model="item.total_price" @input="handleInputTotal($event, item)" />（元）
									</view>
									<!-- <view class="time">
										<view class="">
											日期：
										</view>
										<view class="time_item">
											<view class="time_item_btn" @click="showTime = true, timeIndex = index, timeIndex1 = ''">
												新增生产日期
											</view>
											<view class="time_item_it" v-for="(it, i) in item.batch_list_info" :key="it">
												<view class="">
													生产日期：<text style="color: #00a0ac;" @click="showTime = true, timeIndex = index, timeIndex1 = i">{{it.manufacture_date}}</text>
												</view>
												<view class="">
													质保期限：<input type="number" v-model="it.warranty" />(月)
												</view>
												<view class="del" @click="handleDelTime(index, i)">
													<up-icon name="minus-circle-fill" color="#f56c6c" size="40rpx"></up-icon>
												</view>
											</view>
										</view>
									</view> -->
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
				结算 | 共计{{totalPrice}}元
			</view>
		</view>

		<bc-picker :defaultIndex="defaultIndex" keyName="warehouse_name" @cancel="showpicker = false"
			@commit="handleConfirm" :show="showpicker" :columns="warehouseData" :closeOnClickOverlay="true"
			@close="showpicker = false"></bc-picker>
		<u-datetime-picker :show="showpicker1" v-model="timeValue" mode="date" @confirm="handleChangeTime" @cancel="showpicker1 = false"></u-datetime-picker>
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
							:key="item.goods_id" @click="handleSelect(item)">
							<view class="img">
								<bc-image :src="item.goods_image" width="120" height="120" radius="10"></bc-image>
							</view>
							<view class="info">
								<view class="name bc-line-2">
									名称：{{item.goods_name}}
								</view>
								<view class="bc-line-1" v-if="item.goods_brand">
									品牌：{{item.goods_brand}}
								</view>
								<view class="">
									单位：{{item.goods_unit ? (item.goods_unit + (item.goods_unit_name && item.goods_unit_name.length > 2 ? item.goods_unit_name.slice(0,item.goods_unit_name.indexOf('/')) : '') + ' x ' + (item.goods_unit_scale + item.goods_spec)) : ''}}
								</view>
								<view class="bc-line-2" v-if="item.goods_unit_scale !== 0 && item.goods_unit_scale !== null">
									库存：<text>{{ item.goods_stock }}{{ item.goods_spec?item.goods_spec.split('/')[0] || '瓶':'瓶' }}</text>({{parseInt(Number(item.goods_stock) / Number(item.goods_unit_scale)) ? parseInt(Number(item.goods_stock) / Number(item.goods_unit_scale)) : 0}}{{item.goods_unit_scale || item.goods_unit_scale == '0' ? '件' : ''}}{{(item.goods_stock % item.goods_unit_scale) ? (item.goods_stock % item.goods_unit_scale + (item.goods_unit_name ? item.goods_unit_name.slice(item.goods_unit_name.indexOf('/')+1) : '')) : ''}})
								</view>
								<view class="bc-line-2">
									宝乡通价：{{item.goods_web_price}}
								</view>
							</view>
						</view>
						<bc-loadmore :status="loadStatus" bgColor="#fff"></bc-loadmore>
					</scroll-view>
				</view>
			</view>
		</view>
		<u-datetime-picker closeOnClickOverlay @cancel="showTime = false" @confirm="handleConfirmTime" :show="showTime"
			v-model="timeValue1" mode="date"></u-datetime-picker>
		<bc-picker keyName="selectText" @cancel="showAddress = false"
			@commit="handleConfirmAddress" :show="showAddress" :columns="addressData" :closeOnClickOverlay="true"
			@close="showAddress = false"></bc-picker>
	</view>
        <bc-area :show="show" @confirm="confirm" @close="show = false"></bc-area>
</template>

<script setup>
	import { getTimes } from '@/utils/tools.js'
	import {
		warehouseList
	} from '@/api/warehouse.js'
	import {
		offlineCustomerList,
		offlineCustomerUpdate,
		merchantApiGoodsListV2,
	} from "@/api/home.js"
	import {
		offlineOrderCreate,
		offlineOrderUpdate,
		offlineOrderDetail,
		creditSalesReport
	} from "@/api/order.js"
	
	import { loginStore } from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		userInfo
	} = storeToRefs(loginInfo)

	const defaultIndex = ref([0])
	const defaultIndex1 = ref([0])
	const showpicker = ref(false)
	const showpicker1 = ref(false)
	const pickerType = ref(1)
	const showProduct = ref(false)
	const params = reactive({
		warehouse_id: '',
		warehouse_name: '',
        goods_list: [], // 表单数据
        order_info: '', // 备注
        order_origin_price: 0,
		order_sale_price: 0,
        other_fee: 0,
        other_fee_note: '',
        order_image_list: '',
        freight_bearer: '',
        order_create_time: '',
		customer_name: '',
        offline_customer_id: '',
        buyer_name: '',
        buyer_phone: '',
        buyer_address: '',
        buyer_province: '',
        buyer_city: '',
        buyer_area: '',
        buyer_AddStr: ''
    })
	const goodsList = ref([])
	const warehouseData = ref([])
	const warehouseData1 = ref([])
	const goodsParams = reactive({
    	warehouse_id: "",
		warehouse_id: "",
    	desc: "123",
    	order_by: "",
    	goods_keyword: "",
    	page: 1,
    	size: 20
    })
	const loadStatus = ref('loading')
	const goodsData = ref([])
	const editId = ref('')
	const timeValue = ref(Number(new Date()))
	const showTime = ref(false)
	const timeIndex = ref('')
	const timeIndex1 = ref('')
	const timeValue1 = ref(Date.now())
	const addressData = ref([])
	const showAddress = ref(false)
	const customerInfo = ref({})
	const show = ref(false)
	const credit_sales = ref(0)
 	const total_amount = ref(0)
	
	onLoad((options) =>{
		if(options.id){ // 编辑
			editId.value= options.id
			getDetail()
		}else{
			getWarehouseList()
			getCustomerList()
			getGoodsList()
		}
		handleGetCreditSalesReport()
	})
	
	onShow(() =>{
		uni.$on('seelctCustomer', (data) => {
			params.offline_customer_id = data.id
			params.customer_name = data.name
			customerInfo.value = data
			addressData.value = data.address_list
			if (addressData.value.length > 0) {
			    params.buyer_name = addressData.value[0].name
			    params.buyer_phone = addressData.value[0].phone
			    params.buyer_address = addressData.value[0].address
			    params.buyer_province = addressData.value[0].province
			    params.buyer_city = addressData.value[0].city
			    params.buyer_area = addressData.value[0].area
			    params.buyer_AddStr = params.buyer_province + params.buyer_city + params.buyer_area
				
				addressData.value.forEach(item =>{
					item.selectText = item.name + '-' + item.phone + '-' + item.province + '-' + item.city + '-' + item.area + '-' + item.address
				})
			}else{
				params.buyer_name = ''
				params.buyer_phone = ''
				params.buyer_address = ''
				params.buyer_province = ''
				params.buyer_city = ''
				params.buyer_area = ''
				params.buyer_AddStr = ''
			}
		})
	})
	
	onUnload(() =>{
		uni.$off('seelctCustomer');
	})
	
	const totalPrice = computed(() =>{
		let price = 0
		goodsList.value.forEach(item =>{
			price += Number(item.total_price)
		})
		params.order_origin_price = parseFloat(Number(price.toFixed(2)))
		params.order_sale_price = parseFloat(Number(price.toFixed(2)))

		return parseFloat(Number(price.toFixed(2)))
	})
	
	const handleSelectSup = (() =>{
		uni.navigateTo({
			url: "/pages/my/productManage/sales/selectCustomer?id=" + params.offline_customer_id
		})
	})
	
	const handleConfirmAddress = ((e) =>{
		params.buyer_name = e.name
		params.buyer_phone = e.phone
		params.buyer_address = e.address
		params.buyer_province = e.province
		params.buyer_city = e.city
		params.buyer_area = e.area
		params.buyer_AddStr = params.buyer_province + params.buyer_city + params.buyer_area
		showAddress.value = false
	})
	
	const confirm = ((e) =>{
		params.buyer_province = e[0].name
		params.buyer_city = e[1].name
		params.buyer_area = e[2].name
		params.buyer_AddStr = params.buyer_province + params.buyer_city + params.buyer_area
		show.value = false
	})
	
	const handleConfirmTime = ((e) =>{
		if(timeIndex1.value !== ''){
			goodsList.value[timeIndex.value].batch_list_info[timeIndex1.value].manufacture_date = getTimes(e.value)
		}else{
			if(!goodsList.value[timeIndex.value].batch_list_info){
				goodsList.value[timeIndex.value].batch_list_info = []
			}
			goodsList.value[timeIndex.value].batch_list_info.unshift({
				manufacture_date: getTimes(e.value),
				warranty: ''
			})
		}
		showTime.value = false
	})
	
	const handleDelTime = ((index, i) =>{
		goodsList.value[index].batch_list_info.splice(i, 1)
	})
	
	const handleChangeTime = ((e) =>{
		params.order_create_time = getTimes(e.value)
		showpicker1.value = false
	})
	
	const handleInputTotal = ((e, item) =>{
		item.goods_price = Number(e.detail.value / item.goods_count).toFixed(2)
	})
	
	const handleInputCount = ((item, e) =>{
		item.goods_price = Number(item.total_price / (e ? e.value : item.goods_count)).toFixed(2)
	})
	
	const handleSelect = ((e) =>{
		let newData = {
			...e,
			goods_price: e.goods_web_price,
			total_price: e.goods_web_price,
			goods_count: 1,
			specification_type: 1
		}
		
		if (goodsList.value.length > 0) {
			let index = goodsList.value.findIndex(item => item.goods_id === newData.goods_id)
			if (index !== -1) {
				uni.$u.toast('该商品已选择');
			} else {
				goodsList.value.push(newData)
			}
		} else {
			goodsList.value.push(newData)
		}
		if (goodsList.value.length > 0) {
			let goodsIdArr = new Set(goodsList.value.map(item => item.goods_id));
			goodsData.value.forEach(item => {
				item.isCheck = goodsIdArr.has(item.goods_id);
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
		if (params.warehouse_id == '') {
			uni.$u.toast('请选择仓库');
			return
		}
		if (params.offline_customer_id == '') {
			uni.$u.toast('请选择客户');
			return
		}
		if (!params.freight_bearer) {
			uni.$u.toast('请选择运费承担方');
			return
		}
		if (!params.buyer_name) {
			uni.$u.toast('请填写收货人姓名');
			return
		}
		if (!params.buyer_phone) {
			uni.$u.toast('请填写收货人手机号');
			return
		}
		if (!params.buyer_province) {
			uni.$u.toast('请选择省市区');
			return
		}
		if (!params.buyer_address) {
			uni.$u.toast('请填写详细地址');
			return
		}
		if (goodsList.value.length <= 0) {
			uni.$u.toast('请选择商品');
			return
		}
		// let isTrue = validateGoodsData(goodsList.value)
		// if(!isTrue.valid){
		// 	uni.$u.toast(isTrue.error);
		// 	return
		// }
		params.goods_list = goodsList.value.map(item => {
			return {
				goods_id: item.goods_id,
				goods_count: item.goods_count,
				specification_type: item.specification_type,
				goods_image: item.goods_image,
				goods_name: item.goods_name,
				goods_price: item.goods_price,
				goods_total_price: item.total_price,
				goods_spec: item.goods_spec,
				goods_unit_name: item.goods_unit_name,
				goods_unit_scale: item.goods_unit_scale,
				package_id: item.package_id || '',
				package_name: item.package_name || '',
				package_count: item.goods_count || '',
				// batch_list: item.batch_list_info
				batch_list: []
			}
		})
		uni.showModal({
			title: '提示',
			content: `已选择${params.goods_list.length}个商品, 共${params.order_sale_price}元, 是否确认${editId.value ? '修改' : '开单'}`,
			success: (res) => {
				if (res.confirm) {
					uni.showLoading({
						title: '操作中',
						mask: true
					})
					if(editId.value){
						offlineOrderUpdate(params).then(res => {
							if (addressData.value.length <= 0) {
							    handleUpdateAddress()
							}
							uni.$u.toast('修改成功');
							setTimeout(() => {
								uni.navigateBack({
									delta:1,
									success: () => {
										uni.$emit('changeCustomerOrder', 'edit')
									}
								})
							}, 500)
						}).catch(err => {
							uni.$u.toast(err.msg);
						}).finally(() =>{
							uni.hideLoading()
						})
					}else{
						offlineOrderCreate(params).then(res => {
							if (addressData.value.length <= 0) {
							    handleUpdateAddress()
							}
							uni.$u.toast('新增成功');
							setTimeout(() => {
								uni.navigateBack({
									delta:1,
									success: () => {
										uni.$emit('changeCustomerOrder', 'add')
									}
								})
							}, 500)
						}).catch(err => {
							uni.$u.toast(err.msg);
						}).finally(() =>{
							uni.hideLoading()
						})
					}
				}
			}
		});
	})
	
	const validateGoodsData = ((goodsList) =>{
		for (let item of goodsList) {
			if(item.batch_list_info && item.batch_list_info.length > 0){
				for (let time of item.batch_list_info) {
				    if (!time.manufacture_date) {
				        return { valid: false, error: `生产日期不能为空` };
				    }
					const warranty = parseInt(time.warranty);
					if (!time.warranty || isNaN(warranty) || warranty <= 0 || warranty.toString() !== time.warranty.toString()) {
					    return { valid: false, error: '质保期限不能为空且需为正整数' };
					}
				}
			}
		}
		return { valid: true };
	})
	
	// 给没有地址的客户update地址
	const handleUpdateAddress = (() =>{
		offlineCustomerUpdate({
		    id: customerInfo.value.id,
		    company_id: userInfo.value.user_company_id,
		    name: customerInfo.value.name,
		    image: customerInfo.value.image,
		    phone: customerInfo.value.phone,
		    note: customerInfo.value.note,
		    address_list: [{
		        address: params.buyer_address,
		        province: params.buyer_province,
		        city: params.buyer_city,
		        area: params.buyer_area,
		        name: params.buyer_name,
		        phone: params.buyer_phone
		    }]
		}).then((res) => {})
	})
	
	const handleConfirm = ((e, index) =>{
		defaultIndex.value= [index]
		if(params.warehouse_id === e.warehouse_id) return
		params.warehouse_id =  e.warehouse_id
		params.warehouse_name = e.warehouse_name
		showpicker.value = false
	})
	
	const handleSearch = (() =>{
		goodsParams.page == 1
		goodsData.value= []
		getGoodsList()
	})
	
	const handleShow = (() =>{
		showProduct.value= true
		if (goodsList.value.length > 0) {
			let goodsIdArr = new Set(goodsList.value.map(item => item.goods_id));
			goodsData.value.forEach(item => {
				item.isCheck = goodsIdArr.has(item.goods_id);
			});
		} else {
			goodsData.value.forEach(item => {
				item.isCheck = false
			});
		}
	})
	
	const getGoodsList = (() =>{
		loadStatus.value= 'loading';
		merchantApiGoodsListV2(goodsParams).then(res => {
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
				let goodsIdArr = new Set(goodsList.value.map(item => item.goods_id));
				goodsData.value.forEach(item => {
					item.isCheck = goodsIdArr.has(item.goods_id);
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
			if(warehouseData.value.length > 0){
				params.warehouse_id = warehouseData.value[0].warehouse_id
				params.warehouse_name = warehouseData.value[0].warehouse_name
			}
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	
	const getDetail = (() =>{
		offlineOrderDetail({order_id: editId.value}).then(res => {
			params.order_id = res.id
			params.offline_customer_id = res.customer
			params.customer_name = res.customer_info.name
			params.goods_list = res.goods_list
			params.order_info = res.order_info 
			params.order_origin_price = res.order_origin_price
			params.order_sale_price = res.order_sale_price
			params.other_fee = res.other_fee
			params.other_fee_note = res.other_fee_note
			params.freight_bearer = res.freight_bearer
			params.warehouse_id = res.warehouse_id
			params.warehouse_name = res.warehouse_name
			params.order_create_time = res.order_create_time
			params.goods_list.forEach((item) => {
			  item.goods_price = item.goods_price
			  item.total_price = item.goods_total_price
			})
			if (res.order_image_list.length > 0) {
			  params.order_image_list = res.order_image_list
			} else {
			  params.order_image_list = ''
			}
			goodsList.value = params.goods_list
			customerInfo.value = res.customer_info
			addressData.value = res.customer_info.address_list
			params.buyer_name = res.buyer_name
			params.buyer_phone = res.buyer_phone
			params.buyer_address = res.buyer_address
			params.buyer_province = res.buyer_province
			params.buyer_city = res.buyer_city
			params.buyer_area = res.buyer_area
			params.buyer_AddStr = params.buyer_province + params.buyer_city + params.buyer_area
			
			getGoodsList()
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	
	const getCustomerList = (() =>{
		offlineCustomerList({
			key_word: '',
			desc: "123",
			order_by: "id",
			page: 1,
			size: 1,
			company_id: userInfo.value.user_company_id
		}).then(res => {
			if(res.list && res.list.length > 0){
				params.offline_customer_id = res.list[0].id
				params.customer_name = res.list[0].name
				
				customerInfo.value = res.list[0]
				addressData.value = res.list[0].address_list
				if (addressData.value.length > 0) {
				    params.buyer_name = addressData.value[0].name
				    params.buyer_phone = addressData.value[0].phone
				    params.buyer_address = addressData.value[0].address
				    params.buyer_province = addressData.value[0].province
				    params.buyer_city = addressData.value[0].city
				    params.buyer_area = addressData.value[0].area
				    params.buyer_AddStr = params.buyer_province + params.buyer_city + params.buyer_area
					
					addressData.value.forEach(item =>{
						item.selectText = item.name + '-' + item.phone + '-' + item.province + '-' + item.city + '-' + item.area + '-' + item.address
					})
				}
			}
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	
	const handleGetCreditSalesReport = (() =>{
 		creditSalesReport({
 			company_id: userInfo.value.user_company_id,
 			user_id: userInfo.value.user_id,
 			year: new Date().getFullYear(),
 		}).then(res => {
 			if(res && res.length > 0){
 				credit_sales.value = res[0].credit_sales
 				total_amount.value = res[0].total_amount
 			}else{
 				uni.$u.toast('赊销额度查询失败');
 			}
 		}).catch(err =>{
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
				padding: 5rpx 0rpx;
				font-size: 28rpx;
				box-sizing: border-box;
			}

			.input {
				display: flex;
				align-items: center;
				padding: 5rpx 0rpx 10rpx 0rpx;
				box-sizing: border-box;

				input {
					flex: 1;
					height: 75rpx;
					padding: 0rpx 20rpx;
					box-sizing: border-box;
					font-size: 26rpx;
					border-bottom: 1rpx solid #b7b7b7;
				}
				.right_btn{
					margin-left: 20rpx;
					padding: 8rpx 20rpx;
					font-size: 24rpx;
					background-color: #00a0ac;
					color: #fff;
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
									.other{
										margin: 5rpx 0rpx;
										display: flex;
										align-items: center;
										input {
											flex: 1;
											height: 60rpx;
											padding: 0rpx 10rpx;
											box-sizing: border-box;
											font-size: 26rpx;
											border-bottom: 1rpx solid #b7b7b7;
											text-align: center;
										}
									}
									.time{
										display: flex;
										
										.time_item{
											flex: 1;
											.time_item_btn{
												display: inline-block;
												padding: 5rpx 20rpx;
												background-color: #00a0ac;
												color: #fff;
												font-size: 26rpx;
												text-align: center;
											}
											.time_item_it{
												position: relative;
												margin-top: 10rpx;
												padding: 5rpx 10rpx;
												border: 1rpx dashed #bbbbbb; 
												
												view:nth-child(2){
													display: flex;
													align-items: center;
													input{
														flex: 1;
														border-bottom: 1rpx solid #bbbbbb;
														font-size: 26rpx;
													}
												}
												.del{
													position: absolute;
													top: 0;
													right: 0;
												}
											}
										}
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
							.name{
								font-size: 28rpx;
								color: #333;
							}
							view{
								font-size: 26rpx;
								color: #666;
							}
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