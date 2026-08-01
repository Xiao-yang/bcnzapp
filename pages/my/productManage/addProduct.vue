<template>
    <view class='box' @click="showSpec = false, showUnit = false">
        <bc-title :title="isEdit ? '编辑商品' : '新增商品'"></bc-title>
		<view class="content">
			<view class="cell">
				<view class="title">
					<view class="text bc-musts">
						选择仓库
					</view>
				</view>
				<view class="detail" @click="handleClickInput">
					<up-input disabled style="pointer-events: none;" fontSize="28rpx" v-model="params.warehouse_name" placeholder="请选择仓库" clearable></up-input>
				</view>
			</view>
			<view class="cell">
				<view class="title">
					<view class="text">
						选择供应商
					</view>
				</view>
				<view class="detail" @click="handleSelectSupplier">
					<up-input disabled v-if="supplierList.length <= 0" style="pointer-events: none;" fontSize="28rpx" placeholder="请选择供应商" clearable></up-input>
					<view class="supplier" v-else @click.stop>
						<view class="supplier_item" v-for="(item, index) in supplierList" :key="item.supplier_id">
							<view class="">{{item.name ? item.name : item.supplier_name}}</view>
							<u-icon name="minus-circle-fill" color="red" size="36rpx" @click="handleDelSupplier(index)"></u-icon>
						</view>
						<view class="supplier_item" style="background-color: #1f979e;color: #fff;" @click="handleSelectSupplier">
							<view class="">新增</view>
						</view>
					</view>
				</view>
			</view>	
			<view class="cell">
				<view class="title">
					<view class="text">
						选择品牌经理
					</view>
				</view>
				<view class="detail" @click="handleSelectManager">
					<up-input disabled v-if="managerList.length <= 0" style="pointer-events: none;" fontSize="28rpx" placeholder="请选择品牌经理" clearable></up-input>
					<view class="supplier" v-else @click.stop>
						<view class="supplier_item" v-for="(item, index) in managerList" :key="item.user_id">
							<view class="">{{item.name ? item.name : item.phone ? item.phone : '未知'}}</view>
							<u-icon name="minus-circle-fill" color="red" size="36rpx" @click="handleDelManager(index)"></u-icon>
						</view>
						<view class="supplier_item" style="background-color: #1f979e;color: #fff;" @click="handleSelectManager">
							<view class="">更换</view>
						</view>
					</view>
				</view>
			</view>	
			<view class="cell">
				<view class="title">
					<view class="text bc-musts">
						商品分类
					</view>
				</view>
				<view class="detail" @click="handleSelectCategory">
					<up-input disabled style="pointer-events: none;" fontSize="28rpx" v-model="params.goods_category" placeholder="请输入商品分类" clearable></up-input>
				</view>
			</view>
			<view class="cell" v-if="isPesticide">
				<view class="title">
					<view :class="['text', brandType == 1 ? 'bc-musts' : '']">
						{{brandType == 1 ? '农药登记证号' : '登记证号/备案号'}}
					</view>
				</view>
				<view class="detail" style="display: flex;">
					<up-input @blur="handleBlur" fontSize="28rpx" v-model="params.goods_pd_no" :placeholder="brandType == 1 ? '请输入农药登记证号' : '请输入登记证号/备案号'" clearable></up-input>
				    <up-icon @click="handleScan" slot="right" name="scan" size="70rpx" color="#00a0ac"></up-icon>
				</view>
			</view>
			<view class="cell">
				<view class="title">
					<view class="text bc-musts">
						商品名称
					</view>
				</view>
				<view class="detail">
					<up-textarea v-model="params.goods_name" placeholder="请输入商品名称"></up-textarea>
				</view>
			</view>
			<view class="cell">
				<view class="title">
					<view class="text bc-musts">
						生产企业简称
					</view>
				</view>
				<view class="detail">
					<up-input fontSize="28rpx" v-model="params.goods_brand" placeholder="请输入生产企业简称" clearable></up-input>
				</view>
			</view>
			<view class="cell">
				<view class="title">
					<view class="text">
						商品条码
					</view>
				</view>
				<view class="detail">
					<up-input fontSize="28rpx" v-model="params.goods_code" placeholder="请输入商品条码" clearable></up-input>
				</view>
			</view>
			<view class="cell">
				<view class="title">
					<view class="text">
						商品二维码
					</view>
				</view>
				<view class="detail">
					<up-input fontSize="28rpx" v-model="params.goods_qrcode" placeholder="请输入商品二维码" clearable></up-input>
				</view>
			</view>
			<view class="cell">
				<view class="title">
					<view class="text">
						商品自编码
					</view>
				</view>
				<view class="detail">
					<up-input fontSize="28rpx" v-model="params.goods_self_code" placeholder="请输入商品自编码" clearable></up-input>
				</view>
			</view>
			<view class="cell">
				<view class="title">
					<view class="text bc-musts">
						商品进价(元) <text style="font-size: 24rpx;color: red;">含税运价</text>
					</view>
				</view>
				<view class="detail">
					<up-input type="number" fontSize="28rpx" v-model="params.goods_cost_price" placeholder="请输入商品进价(元)" clearable></up-input>
				</view>
			</view>
			<view class="cell">
				<view class="title">
					<view class="text bc-musts">
						商品单位
					</view>
					<view class="icon">
					</view>
				</view>
				<view class="detail">
					<view class="input">
						<input type="number" v-model="params.goods_unit"/>-
						<view class="select">
							<input disabled type="text" v-model="params.goods_unit_name"/>
							<view class="icon" @click.stop="showUnit = true, showSpec = false">
								<up-icon name="arrow-down" color="#666" size="30rpx"></up-icon>
							</view>
							<view class="select_list" v-if="showUnit">
								<view :class="['item', item.label === params.goods_unit_name ? 'active_item' : '']" v-for="(item, index) in unitList" :key="index" @click="handleClickUnit(item.label)">
									{{item.label}}
								</view>
								<view class="item" @click="showAddUnit = true">
									自定义
								</view>
							</view>
						</view>
					</view>
				</view>
			</view>
			<view class="cell">
				<view class="title">
					<view class="text bc-musts">
						商品规格
					</view>
					<view class="icon">
					</view>
				</view>
				<view class="detail">
					<view class="input">
						<input type="number" v-model="params.goods_unit_scale"/>-
						<view class="select">
							<input disabled type="text" v-model="params.goods_spec"/>
							<view class="icon" @click.stop="showSpec = true, showUnit = false">
								<up-icon name="arrow-down" color="#666" size="30rpx"></up-icon>
							</view>
							<view class="select_list" v-if="showSpec">
								<view :class="['item', item.label === params.goods_spec ? 'active_item' : '']" v-for="(item, index) in specList" :key="index" @click="handleClickSpec(item.label)">
									{{item.label}}
								</view>
							</view>
						</view>
					</view>
				</view>
			</view>
			
			<view class="cell">
				<view class="title">
					<view class="text">
						商品库存数量
					</view>
				</view>
				<view class="detail">
					<up-input type="number" fontSize="28rpx" v-model="params.goods_stock" placeholder="请输入商品库存数量" clearable></up-input>
				</view>
			</view>
			
			<view class="cell">
				<view class="title">
					<view class="text">
						商品库存预警数量
					</view>
				</view>
				<view class="detail">
					<up-input type="number" fontSize="28rpx" v-model="params.goods_stock_warning" placeholder="请输入商品库存预警数量" clearable></up-input>
				</view>
			</view>
			
			<view class="cell">
				<view class="title">
					<view class="text">
						是否开启库存预警
					</view>
				</view>
				<view class="detail">
					<up-switch v-model="params.goods_stock_warning_status" :activeValue="1" :inactiveValue="0"></up-switch>
				</view>
			</view>
			
			<view class="cell" v-if="params.goods_suitable_area_name">
				<view class="title">
					<view class="text">
						现适销区域
					</view>
				</view>
				<view class="detail">
					<view class="supplier">
						<view class="supplier_item" v-for="(item, index) in params.goods_suitable_area_name" :key="index">
							<view class="">{{item}}</view>
						</view>
					</view>
				</view>
			</view>
			
			<view class="cell">
				<view class="title">
					<view class="text">
						适销区域
					</view>
				</view>
				<view class="detail" @click="handleSelectAddress">
					<up-input disabled v-if="addressList.length <= 0" style="pointer-events: none;" fontSize="28rpx" placeholder="请选择适销区域" clearable></up-input>
					<view class="supplier" v-else @click.stop>
						<view class="supplier_item" v-for="(item, index) in addressList" :key="item.supplier_id">
							<view class="">{{item.name}}</view>
							<u-icon name="minus-circle-fill" color="red" size="36rpx" @click="handleDelAddress(index)"></u-icon>
						</view>
						<view class="supplier_item" style="background-color: #1f979e;color: #fff;" @click="handleSelectAddress">
							<view class="">新增</view>
						</view>
					</view>
				</view>
			</view>
			
			<view class="cell">
				<view class="title">
					<view class="text">
						设置全国
					</view>
				</view>
				<view class="detail">
					<u-switch v-model="params.national"></u-switch>
				</view>
			</view>
			<view class="cell">
				<view class="title">
					<view class="text">
						商品详情
					</view>
				</view>
				<view class="detail">
					<sp-editor
					    :toolbar-config="{
					        keys: ['bold', 'italic', 'underline', 'strike', 'align', 'alignLeft', 'alignCenter', 'alignRight', 'alignJustify', 'color'],
					        iconSize: '16px'
					    }"
					    @input="inputOver"
						@init="initEditor"
					></sp-editor>
				</view>
			</view>
			
			<view class="cell">
				<view class="title">
					<view class="text">
						商品图片
					</view>
					<view class="btns" @click="handleGoImgEdit">
						<text>使用图片模板</text>
						<up-icon name="arrow-right" color="#3c9cff" size="30rpx"></up-icon>
					</view>
				</view>
				<view class="detail">
					<bc-upload-image multiple :maxCount="9" :imgList="imgList" @success="handleSuccess" @delete="handleDelete"></bc-upload-image>
				</view>
			</view>
			
			<view class="cell">
				<view class="title">
					<view class="text">
						上架到宝乡通商城
					</view>
				</view>
				<view class="detail">
					<up-switch v-model="params.show_in_shop" :activeValue="1" :inactiveValue="0"></up-switch>
				</view>
			</view>
			<view class="cell">
				<view class="title">
					<view class="text">
						宝乡通价(元)
					</view>
				</view>
				<view class="detail">
					<up-input type="number" fontSize="28rpx" v-model="params.goods_web_price" placeholder="请输入宝乡通价(元)" clearable></up-input>
				</view>
			</view>
			<view class="cell">
				<view class="title">
					<view class="text">
						上架到小程序
					</view>
				</view>
				<view class="detail">
					<up-switch v-model="params.goods_mini_program_status" :activeValue="1" :inactiveValue="-1"></up-switch>
				</view>
			</view>
			<view class="cell">
				<view class="title">
					<view class="text">
						小程序价(元)
					</view>
				</view>
				<view class="detail">
					<up-input type="number" fontSize="28rpx" v-model="params.goods_mini_program_price" placeholder="请输入小程序价(元)" clearable></up-input>
				</view>
			</view>
			<view class="btn">
				<view class="" @click="handleCommit">
					提交
				</view>
			</view>
		</view>
		<bc-picker :defaultIndex="defaultIndex" keyName="warehouse_name" @cancel="showpicker = false" @commit="handleConfirm3" :show="showpicker"
			:columns="warehouseData" :closeOnClickOverlay="true" @close="showpicker = false"></bc-picker>
		<bc-addunit :showAddUnit="showAddUnit" @handleCloseAddUnit="handleCloseAddUnit"></bc-addunit>
		<up-picker :show="showCategory" :columns="[categoryList]" keyName="name" @cancel="showCategory = false" @confirm="handleConfirm"></up-picker>
	    <bc-permission-tip :show="showTip" title="摄像头权限申请说明" content="我们将获取系统摄像头功能，用于扫码新增商品"></bc-permission-tip>
	</view>
</template>

<script setup>
	import { requestAndroidPermission } from '@/utils/permission.js'
	import { removeSeparators } from '@/utils/tools.js'
	import { aliVerify } from '@/api/utils.js'
	import {
		loginStore
	} from '@/store/login.js'
	import {
		userStore
	} from '@/store/user.js'
	const loginInfo = loginStore()
	const utilInfo = userStore()
	const {
		userInfo,
		isEmployee
	} = storeToRefs(loginInfo)
	const {
		unitList
	} = storeToRefs(utilInfo)
	import {
		warehouseList,
		goodsBrandList,
		zrGoodsDetail,
		zrGoodsCreate,
		zrGoodsUpdate,
		merchantGoodsSuitableAreaCreate,
		merchantGoodsSuitableAreaUpdate,
		codeSearch,
		adminPesticideCertTagInfo
	} from '@/api/home.js'
	
	const params = ref({
		goods_id: '',
		goods_code: '',
		goods_qrcode: '',
		goods_self_code: '',
		goods_code_type: '',
		warehouse_id: '',
		warehouse_name: '',
		goods_supplier_list: [],
		goods_category: '',
		goods_category_code: '',
		goods_pd_no: '',
		goods_brand: '',
		goods_name: '',
		goods_image: '',
		goods_image_list: [],
		goods_video_list: '',
		goods_spec: '包/件',
		goods_unit: '',
		goods_unit_name: '毫升/包',
		goods_unit_scale: '',
		goods_unit_scale_count: '',
		show_price: 1,
		show_in_shop: 1,
		goods_info: '',
		goods_stock: "",
		goods_stock_warning_status: 0,
		goods_stock_warning: "",
		goods_sale_price: '',
		goods_web_price: '',
		goods_cost_price: '',
		goods_mini_program_price: '',
		goods_mini_program_status: -1, // 1代表显示，-1代表不显示
		status: 1,
		role_template: 7,
		national: false, // true适销区域为全国
		brand_manager_id: 0
	})
	const imgList = ref([])
	const showUnit =ref(false)
	const showMoreUnit = ref(false)
	const showGoods = ref(false)
	const showSpec =ref(false)
	const specData = ref({
		main_goods_id: "",
		spec_name: "",
		main_spec_name: "",
		spec_goods_id: '',
		priority: 1
	})
	const selectGoodsData = ref({})
	const addType = ref('add')
	const moreUnitList = ref([])
	const specId = ref('')
	const supplierList = ref([])
	const showCategory = ref(false)
	const categoryList = ref([])
	const isPesticide = ref(true)
	const brandType = ref(1)
	const showAddUnit = ref(false)
	const addressList = ref([])
	const areaParam = ref({
        goods_id: "",
        area_list: [],
        status: 1,
        note: ''
    })
	const isEdit = ref(false)
	const showTip = ref(false)
	const showpicker = ref(false)
	const warehouseData = ref([])
	const defaultIndex = ref([0])
	const editorIns = ref(null)	
	const managerList = ref([])
	
	onLoad((options) =>{
		specData.value.main_goods_id = options.id
		if(!options.id){
			getWarehouseList()
		}
		utilInfo.getUnitData()
		if(options.id){
			isEdit.value = true
			params.value.goods_id = options.id
			getDetail(options.id)
		}else{
			if(isEmployee.value){
				managerList.value = [{
					user_id: userInfo.value.user_id,
					name: userInfo.value.user_nickname,
					phone: userInfo.value.mobile
				}]
			}
		}
		getCategoryList()
		// handleScanData('http://yh.obj1.cn/10935961200102257600000003227137') // 测试时使用
		
		uni.$on('sendSupplier', (data) => {
			supplierList.value = data
		})
		
		uni.$on('sendAddress', (data) => {
			addressList.value = data
		})
		
		uni.$on('sendManager', (data) => {
			managerList.value = data
		})
		
		uni.$on('editImage', (data) => {
			if(imgList.value.length >= 9){
				imgList.value.unshift({url: data})
				imgList.value.pop()
			}else{
				imgList.value.unshift({url: data})
			}
		})
	})
	
	onUnload(() =>{
		uni.$off('sendSupplier');
		uni.$off('sendAddress');
		uni.$off('editImage');
		uni.$off('sendManager');
	})
	
	const handleGoImgEdit = (() =>{
		uni.navigateTo({
			url: "/pages/my/productManage/imgEdit",//跳转的页面
			success: (res) => {
			    res.eventChannel.emit('editGoodsInfo', {
					data: params.value
				})
			}
		})
	})
	
	const inputOver = ((e) =>{
		params.value.goods_info = e.html
	})
	
	const initEditor = ((e) =>{
		editorIns.value = e
	})
	
	const handleScan = (() =>{
		//#ifdef APP-PLUS
		const systemInfo = uni.getSystemInfoSync();
		if(systemInfo.platform === 'android'){
			showTip.value = true
			requestAndroidPermission('camera').then(res =>{
				if(res.data === 1){ //已有权限
					scanQr()
				}
			}).catch(err =>{
				uni.$u.toast(err.data);
			}).finally(() =>{
				showTip.value = false
			})
		}else{
			scanQr()
		}
		//#endif
		
		//#ifdef H5
		scanQr()
		//#endif
	})
	
	const scanQr = (() =>{
		uni.scanCode({
			onlyFromCamera: true,
			success: (res) => {
				if(res.result){
					handleScanData(res.result)
				}
			},
			catch (e) {
				uni.$u.toast('扫码失败，请重试');
			}
		});
	})
	
	const handleScanData = ((CODE) =>{
		uni.showLoading({
			mask: true,
			title: '加载中'
		})
		codeSearch({
			goods_keyword: CODE
		}).then(res => {
			let name = res[0].goods_name ? removeSeparators(res[0].goods_name) : ''
			let formulation = res[0].formulation ? res[0].formulation : ''
			params.value.goods_name = name + formulation
			// params.value.goods_name = res[0].goods_name ? res[0].goods_name : ''
			// params.value.goods_category = res[0].goods_category ? res[0].goods_category : ''
			params.value.goods_info = res[0].goods_info ? res[0].goods_info : ''
			params.value.goods_pd_no = res[0].goods_pd_no ? res[0].goods_pd_no : ''
			params.value.goods_brand = res[0].goods_brand ? res[0].goods_brand : ''
			params.value.goods_code = res[0].goods_code ? res[0].goods_code : ''
			params.value.goods_qrcode = res[0].goods_qrcode ? res[0].goods_qrcode : ''
			
			setTimeout(() =>{
				editorIns.value.setContents({
				    html: params.value.goods_info
				})
			},1000)
		}).finally(() =>{
			uni.hideLoading();
		})
	})
	
	const handleBlur = ((e) =>{
		if(brandType.value !== 1) return
		uni.showLoading({
			mask: true,
			title: '加载中'
		})
		adminPesticideCertTagInfo({
			pesticide_cert_id: e
		}).then(res => {
			let purity = res.purity ? res.purity : ''
			let name = res.name ? removeSeparators(res.name) : ''
			let formulation = res.formulation ? res.formulation : ''
			params.value.goods_name = purity + name + formulation
			// params.value.goods_category = res.p_type ? res.p_type : ''
			params.value.goods_info = res.tag_info ? res.tag_info : ''
			// params.value.goods_pd_no = res.cert_id ? res.cert_id : ''
			
			setTimeout(() =>{
				editorIns.value.setContents({
				    html: params.value.goods_info
				})
			},1000)
		}).finally(() =>{
			uni.hideLoading();
		})
	})
	
	const handleClickInput = (() =>{
		if(isEdit.value) {
			uni.$u.toast('编辑商品不可修改仓库');
			return
		}
		showpicker.value = true
	})
	
	const handleConfirm3 = ((e,index) =>{
		defaultIndex.value = [index]
		params.value.warehouse_id = e.warehouse_id
		params.value.warehouse_name = e.warehouse_name
		showpicker.value = false
	})
	
	// 选择供应商
	const handleSelectSupplier = (() =>{
		uni.setStorageSync('supplierData', supplierList.value)
		uni.navigateTo({
			url: "/pages/my/productManage/selectSupplier"
		})
	})
	
	const handleDelSupplier = ((index) =>{
		supplierList.value.splice(index, 1)
	})
	
	const handleSelectManager = (() =>{
		let bossFinance = uni.getStorageSync('bossFinance')
		if(isEmployee.value && !bossFinance.includes(1)){ // 如果是员工是不能修改品牌经理
		    uni.$u.toast('暂无权限修改，请联系管理员');
			return
		}
		uni.setStorageSync('managerData', managerList.value)
		uni.navigateTo({
			url: "/pages/my/productManage/selectManager"
		})
	})
	
	const handleDelManager = ((index) =>{
		let bossFinance = uni.getStorageSync('bossFinance')
		if(isEmployee.value && !bossFinance.includes(1)){ // 如果是员工是不能修改品牌经理
		    uni.$u.toast('暂无权限修改，请联系管理员');
			return
		}
		managerList.value.splice(index, 1)
	})
	
	// 选择分类
	const handleSelectCategory = (() =>{
		showCategory.value = true
	})
	
	const handleConfirm = ((e) =>{
		if(e.value[0].brand_type == 1 || e.value[0].brand_type == 2){
			isPesticide.value = true
			brandType.value = e.value[0].brand_type
		}else{
			isPesticide.value = false
			brandType.value = e.value[0].brand_type
		}
		params.value.goods_category = e.value[0].name
		showCategory.value = false
	})
	
	const getCategoryList = (() =>{
		goodsBrandList({
			desc: "",
			order_by: "",
			page: 1,
			size: 20000,
			keyword: "",
		}).then(res => {
			categoryList.value = res.list
		}).catch(err =>{
			uni.$u.toast(err.msg);
		})
	})
	
	// 选择规格
	const handleCloseAddUnit = ((e) =>{
		if(e){
			handleClickUnit(e.label)
		}
		showAddUnit.value = false
	})
	
	// 选择适销区域
	const handleSelectAddress = (() =>{
		uni.setStorageSync('addressData', addressList.value)
		uni.navigateTo({
			url: "/pages/my/productManage/selectAddress"
		})
	})
	
	const handleDelAddress = ((index) =>{
		addressList.value.splice(index, 1)
	})
	
	const handleGoDetail = ((id) =>{
		uni.navigateTo({
			url: "/pages/goods/goodsDetail?id=" + id
		})
	})
	
	const specList = computed(() => {
	    return Array.from(
            new Set(
                unitList.value.map(item => item.label.split('/')[1] + '/件')
            )
        ).map(label => ({ label }));
	})
	
	const handleSuccess = ((item) =>{
		imgList.value.push({
			url: item
		})
	})
	
	const handleDelete = ((item) =>{
		imgList.value.splice(item.index, 1)
	})
	
	const handleClickUnit = ((e) =>{
		params.value.goods_unit_name = e
		let Index = specList.value.findIndex(item => item.label.slice(0,item.label.indexOf('/')) === e.slice(e.indexOf('/') + 1))
		params.value.goods_spec = specList.value[Index].label
	})
	
	const handleClickSpec = ((e) =>{
		params.value.goods_spec = e
	})
	
	const handleCommit = (async () =>{
		if(!params.value.warehouse_id){
			uni.showModal({
				title: '提示',
				content: '仓库id缺失，点击获取',
				success: (res) => {
					if (res.confirm) {
						getWarehouseList(1)
					}
				}
			});
		}
		if (!params.value.goods_category) {
			return uni.$u.toast('请选择商品分类')
		}
		if (brandType.value === 1 && !params.value.goods_pd_no) {
			return uni.$u.toast('请填写农药登记证号')
		}
		if (!params.value.goods_name) {
			return uni.$u.toast('请填写商品名称');
		}
		if (!params.value.goods_brand) {
			return uni.$u.toast('请填写生产企业简称');
		}
		if (!params.value.goods_cost_price) {
			return uni.$u.toast('请填写商品进价')
		}
		if (params.value.goods_cost_price && params.value.goods_cost_price <= 0) {
			return uni.$u.toast('商品进价需大于零')
		}
		if (!params.value.goods_unit) {
			return uni.$u.toast('请填写商品单位')
		}
		if (params.value.goods_unit && params.value.goods_unit <= 0) {
			return uni.$u.toast('商品单位需大于零')
		}
		if (!params.value.goods_unit_scale) {
			return uni.$u.toast('请填写商品规格')
		}
		if (params.value.goods_unit_scale && params.value.goods_unit_scale <= 0) {
			return uni.$u.toast('商品规格需大于零')
		}
		if (params.value.goods_web_price < 0) {
			return uni.$u.toast('宝乡通价不能小于零')
		}
		if (params.value.goods_mini_program_status == 1 && !params.value.goods_mini_program_price) {
			return uni.$u.toast('请填写小程序价')
		}
		if (params.value.goods_mini_program_status == 1 && params.value.goods_mini_program_price <= 0) {
			return uni.$u.toast('小程序价不能小于零')
		}
		// 图片回填
		if(imgList.value.length > 0){
			params.value.goods_image_list = imgList.value.map(item => item.url)
			params.value.goods_image = params.value.goods_image_list[0]
		}else{
			params.value.goods_image_list = []
			params.value.goods_image = ''
		}
		// 供应商回填
		params.value.goods_supplier_list = supplierList.value.map(item => item.supplier_id)
		if(managerList.value.length > 0){
			params.value.brand_manager_id = Number(managerList.value[0].user_id)
		}else{
			params.value.brand_manager_id = 0
		}
		
		aliVerify({
			user_id: 0,
			text: params.value.goods_name + params.value.goods_brand + params.value.goods_code + params.value.goods_qrcode + params.value.goods_self_code + params.value.goods_info,
			img_url: "",
			requests_type: 0
		}).then(res =>{
			if (!params.value.goods_web_price || params.value.goods_web_price == 0) {
				uni.showModal({
					title: '提示',
					content: '当前商品宝乡通价为零，是否继续添加？',
					success: (res) => {
						if (res.confirm) {
							handleSubimtAddGoods()
						}
					}
				});
			} else {
				handleSubimtAddGoods()
			}
		}).catch(err =>{
			uni.$u.toast(err.msg);
		})
	})
	
	const handleSubimtAddGoods = (() =>{
		uni.showLoading({
			mask: true,
			title: '操作中'
		})
		if(isEdit.value){
			zrGoodsUpdate(params.value).then(res =>{
		    	areaParam.value.goods_id = res.goods_id
		    	if (params.value.national) {
		    	    areaParam.value.area_list = []
		    	}else{
		    		areaParam.value.area_list = addressList.value.map(item => item.code)
		    	}
		    	merchantGoodsSuitableAreaUpdate(areaParam.value).then((res) => {}).finally(() => {
					uni.hideLoading();
		    		uni.$u.toast('编辑成功')
		    		uni.navigateBack({
		    			delta:1,
		    			success: () => {
		    				uni.$emit('changeProduct')
		    			}
		    		})
		    	})
		    }).catch(err => {
				uni.hideLoading();
		    	uni.$u.toast(err.msg);
		    })
		}else{
			zrGoodsCreate(params.value).then(res =>{
				areaParam.value.goods_id = res.goods_id
				if(addressList.value.length > 0){
					areaParam.value.area_list = addressList.value.map(item => item.code)
				}else{
					areaParam.value.area_list = ['440000'] // 默认广东省
				}
		    	if (params.value.national) {
                    areaParam.value.area_list = []
                }
				merchantGoodsSuitableAreaCreate(areaParam.value).then((res) => {}).finally(() => {
					uni.hideLoading();
					uni.$u.toast('添加成功')
					uni.navigateBack({
						delta:1,
						success: () => {
							uni.$emit('changeProduct')
						}
					})
                })
		    }).catch(err => {
				uni.hideLoading();
		    	uni.$u.toast(err.msg);
		    })
		}
	})
	
	const getDetail = ((id) =>{
		zrGoodsDetail({
            goods_id: id
        }).then(res =>{
			params.value = res
			supplierList.value = res.supplier_list
			areaParam.value.area_list = res.goods_suitable_area_code
			// 商品图片回显
			if(params.value.goods_image_list.length > 0){
				imgList.value = params.value.goods_image_list.map(item =>{
					return {
						url: item
					}
				})
			}
			// 分类回显
			if (params.value.goods_category) {
				const data = categoryList.value.find(item => item.name === params.value.goods_category)
				if (data) {
					if (data.brand_type === 1 || data.brand_type === 2) {
						isPesticide.value = true
					} else {
						isPesticide.value = false
					}
					brandType.value = data.brand_type
				}
			}
			// 富文本回显
			nextTick(() =>{
				setTimeout(() =>{
					editorIns.value.setContents({
					    html: params.value.goods_info
					})
				},1000)
			})
			// 品牌经理回显
			if(params.value.brand_manager){
				managerList.value = [params.value.brand_manager_info]
			}
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	
	const getWarehouseList = ((data) =>{
		warehouseList({
            desc: "",
            order_by: "",
            page: 1,
            size: 10000,
            keyword: ""
        }).then(res =>{
			if(data){
				uni.$u.toast('获取成功');
			}
			warehouseData.value = res.list
			if(!isEdit.value){
				params.value.warehouse_id = res.list[0].warehouse_id
				params.value.warehouse_name = res.list[0].warehouse_name
			}
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
</script>

<style>
	page{
		background-color: #fff;
	}
</style>
<style lang='scss' scoped>
    .box{
		width: 100%;
		.content{
			padding-bottom: 140rpx;
			font-size: 28rpx;
			.cell{
				padding: 20rpx;
				border-bottom: 1rpx solid #f3f4f6;
				.title{
					display: flex;
					align-items: center;
					justify-content: space-between;
					.text{
					}
					.icon{
						.price_user_text{
							display: flex;
							align-items: center;
							justify-content: flex-end;
							flex: 1;
							i{
								width: 30rpx;
								height: 30rpx;
							}
						}
						.tip{
							padding-right: 20rpx;
							font-size: 26rpx;
							color: #666;
						}
					}
					.btns{
						display: flex;
						align-items: center;
						color: #3c9cff;
						font-weight: 500;
					}
				}
				.detail{
					padding: 15rpx 20rpx 0rpx;
					.price{
						padding: 30rpx 20rpx;
						background-color: #fff8f2;
						border-bottom: 1rpx solid #eee3d9;
						.price_item{
							display: flex;
							/* align-items: center; */
							justify-content: space-between;
							.price_name{
								display: flex;
								flex-direction: column;
								width: 30%;
								text:nth-child(1){
									font-size: 28rpx;
								}
								text:nth-child(2){
									font-size: 26rpx;
								}
							}
							.price_input{
								margin: 0rpx 20rpx;
								width: 50%;
								input{
									padding: 0rpx 15rpx;
									height: 70rpx;
								    border: 1rpx solid #eed1bd;	
									box-sizing: border-box;
									text-align: center;
								}
								.suggest{
									margin-top: 5rpx;
									padding: 0rpx 5rpx;
									display: flex;
									align-items: center;
									width: 100%;
									font-size: 26rpx;
									color: red;
									.suggest_name{
										color: red;
									}
									.suggest_price{
										color: red;
									}
								}
							}
							.price_unit{
								display: flex;
								align-items: center;
								justify-content: center;
								width: 20%;
							}
						}
						.price_tip{
							margin-top: 20rpx;
							font-size: 24rpx;
						}
					}
					.category{
						display: flex;
						align-items: center;
						justify-content: space-between;
						.category_title{
							flex: 1;
						}
						.category_text{
						}
					}
					.input{
						display: flex;
						align-items: center;
						font-size: 28rpx;
						input{
							padding: 0rpx 15rpx;
							height: 60rpx;
							border: 1rpx solid #efeff0;
							text-align: center;
							font-size: 28rpx;
						}
						.select{
							position: relative;
							display: flex;
							align-items: center;
							border: 1rpx solid #efeff0;
							input{
								text-align: center;
								border: none;
								flex: 1;
							}
							.icon{
								display: flex;
								align-items: center;
								justify-content: center;
								width: 60rpx;
								height: 60rpx;
								border-left: 1rpx solid #efeff0;
							}
							.select_list{
								position: absolute;
								top: 62rpx;
								right: 0rpx;
								background-color: #fff;
								box-shadow: 0px 0px 9px 0px #f3f4f6;
								z-index: 9;
								.item{
									height: 70rpx;
									width: 200rpx;
									line-height: 70rpx;
									text-align: center;
									font-size: 24rpx;
									border-bottom: 1rpx solid #efeff0;
								}
								.active_item{
									color: #00a0ac;
								}
							}
						}
					}
					.more_unit{
						.item{
							margin-top: 10rpx;
							padding: 10rpx 20rpx;
							display: flex;
							align-items: center;
							background-color: #fff8f2;
							.img{
								margin-right: 20rpx;
							}
							.info{
								width: 100%;
								.name{
									margin-bottom: 5rpx;
								}
								.unit_btn{
									display: flex;
									align-items: center;
									justify-content: flex-end;
									width: 100%;
									view{
										margin-left: 20rpx;
										padding: 5rpx 20rpx;
										font-size: 24rpx;
										color: #fff;
										border-radius: 10rpx;
									}
									view:nth-child(1){
										background-color: #fd7d7d;
									}
									view:nth-child(2){
										background-color: #00a0ac;
									}
								}
							}
						}
					}
					.supplier{
						display: flex;
						flex-wrap: wrap;
						.supplier_item{
							padding: 6rpx 10rpx 6rpx 20rpx;
							margin-right: 20rpx;
							margin-bottom: 20rpx;
							display: flex;
							align-items: center;
							border: 1rpx solid #00a0ac;
							color: #00a0ac;
							view{
								margin-right: 10rpx;
							}
						}
					}
				}
			}
			.btn{
				padding: 0rpx 40rpx;
				display: flex;
				align-items: center;
				justify-content: center;
				position: fixed;
				left: 0;
				bottom: 0;
				width: 100%;
				height: 110rpx;
				background-color: #fff;
				border-top: 1rpx solid #f3f4f6;
				z-index: 9;
				view{
					display: flex;
					align-items: center;
					justify-content: center;
					height: 75rpx;
					width: 100%;
					background-color: #00a0ac;
					color: #fff;
				}
			}
		}
		.spec_pop{
			width: 90vw;
			font-size: 28rpx;
			color: #333;
			.title{
				padding: 20rpx;
				color: #fff;
				background-color: #1f979e;
			}
			.box{
				padding: 30rpx 0rpx;
				.cell{
					padding: 15rpx 20rpx;
					display: flex;
					.text{
						width: 200rpx;
					}
					.input{
						flex: 1;
						input{
							font-size: 28rpx;
							border-bottom: 1rpx solid #dcdfe6;
						}
						.input_btn{
							display: inline-block;
							padding: 10rpx 35rpx;
							font-size:  28rpx;
							border-radius: 5rpx;
							border: 1rpx solid #b9b9b9;
							color: #666;
						}
						.input_goods{
							margin-bottom: 20rpx;
							padding: 20rpx;
							display: flex;
							background-color: #f7f7f7;
							border-radius: 5rpx;
							.img{
								margin-right: 20rpx;
								image{
									width: 60rpx;
									height: 60rpx;
								}
							}
							.info{
								flex: 1;
								.info_cell{
									display: flex;
									width: 100%;
									font-size: 26rpx;
									.info_cell_title{
										
									}
									.info_cell_text{
										flex: 1;
									}
								}
							}
						}
					}
				}
			}
			.btn{
				padding: 20rpx;
				display: flex;
				align-items: center;
				justify-content: flex-end;
				width: 100%;
				color: #666;
				background-color: #fff;
				view{
					margin-left: 30rpx;
					padding: 10rpx 35rpx;
					font-size: 27rpx;
					border-radius: 5rpx;
					border: 1rpx solid #b9b9b9;
				}
			}
		}
	}
</style>