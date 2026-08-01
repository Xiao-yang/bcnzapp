<template>
    <view class='box' @click="showSpec = false, showUnit = false">
        <bc-title title="商品编辑" rightBtn="删除" @rightClick="handleDelGoods"></bc-title>
		<view class="content" :style="{height: `calc(100vh - ${statusBarHeight + 44}px)`}">
			<view class="cell">
				<view class="title">
					<view class="text bc-musts">
						商品名称
					</view>
				</view>
				<view class="detail">
					<up-textarea disabled v-model="goodsData.goods_name" placeholder="请输入商品名称"></up-textarea>
				</view>
			</view>
			<view class="cell">
				<view class="title">
					<view class="text">
						商品分类
					</view>
				</view>
				<view class="detail">
					<up-input disabled fontSize="28rpx" v-model="goodsData.goods_category" placeholder="请输入商品分类" clearable></up-input>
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
						<input style="background-color: #f5f7fa;" disabled type="number" v-model="goodsData.goods_unit"/>-
						<view class="select">
							<input style="background-color: #f5f7fa;" disabled type="text" v-model="goodsData.goods_unit_name"/>
							<!-- <view class="icon" @click.stop="showUnit = true, showSpec = false">
								<up-icon name="arrow-down" color="#666" size="30rpx"></up-icon>
							</view> -->
							<!-- <view class="icon">
								<up-icon name="arrow-down" color="#666" size="30rpx"></up-icon>
							</view> -->
							<view class="select_list" v-if="showUnit">
								<view :class="['item', item.label === goodsData.goods_unit_name ? 'active_item' : '']" v-for="(item, index) in unitList" :key="index" @click="handleClickUnit(item.label)">
									{{item.label}}
								</view>
								<!-- <view class="item">
									自定义
								</view> -->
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
						<input style="background-color: #f5f7fa;" disabled type="number" v-model="goodsData.goods_unit_scale"/>-
						<view class="select">
							<input style="background-color: #f5f7fa;" disabled type="text" v-model="goodsData.goods_spec"/>
							<!-- <view class="icon" @click.stop="showSpec = true, showUnit = false">
								<up-icon name="arrow-down" color="#666" size="30rpx"></up-icon>
							</view> -->
							<!-- <view class="icon">
								<up-icon name="arrow-down" color="#666" size="30rpx"></up-icon>
							</view> -->
							<view class="select_list" v-if="showSpec">
								<view :class="['item', item.label === goodsData.goods_spec ? 'active_item' : '']" v-for="(item, index) in specList" :key="index" @click="handleClickSpec(item.label)">
									{{item.label}}
								</view>
							</view>
						</view>
					</view>
				</view>
			</view>
			<view class="cell">
				<view class="title">
					<view class="text bc-musts">
						价格设置
					</view>
					<view class="icon">
					</view>
				</view>
				<view class="detail">
					<view class="price">
						<view class="price_item">
							<view class="price_name">
								<text>宝乡通价</text>
								<text>(宝乡通商城)</text>
							</view>
							<view class="price_input">
								<input style="background-color: #f5f7fa;" disabled @blur="handleBlur1" type="number" v-model="goodsData.goods_web_price" />
							</view>
							<view class="price_unit">
								元/箱
							</view>
						</view>
						<view class="price_tip">
							宝乡通商城公开售价，所有人可见
						</view>
					</view>
					<!-- <view class="price">
						<view class="price_item">
							<view class="price_name">
								<text>宝秤农资价</text>
							</view>
							<view class="price_input">
								<input style="background-color: #f5f7fa;" disabled @blur="handleBlur1" type="number" v-model="goodsData.goods_sale_price" />
							</view>
							<view class="price_unit">
								元/箱
							</view>
						</view>
					</view> -->
					<view class="price">
						<view class="price_item">
							<view class="price_name">
								<text>VIP售价</text>
								<text>(vip客户可见)</text>
							</view>
							<view class="price_input">
								<input @blur="handleBlur2" type="number" v-model="vipPirce"/>
								<view class="suggest" v-if="maxPrice > 0" :style="{color: warn ? 'red' : '#e1c1b2'}">
									<view class="suggest_name">
										建议售价：
									</view>
									<view class="suggest_price">
										({{minPrice}} - {{maxPrice}})元
									</view>
								</view>
							</view>
							<view class="price_unit">
								元/箱
							</view>
						</view>
						<view class="price_tip" style="color: red;" v-if="maxPrice > 0 && warn">
							设置的VIP价格不在建议价格区间，提交后需管理员审核
						</view>
						<view class="price_tip">
							非公开售价，VIP客户可见
						</view>
					</view>
				</view>
			</view>
			<!-- <view class="cell">
				<view class="title">
					<view class="text bc-musts">
						设置可见采购商
					</view>
					<view class="icon">
						<view class="price_user_text" @click="showVisible = true">
							<text>
							    {{visibleId === 1 ? '全部可见' : visibleId === 2 ? '全部不可见' : visibleId === 3 ? '部分可见' : '部分不可见'}}
							</text>
							<i class="t-icon t-icon-youbian1"></i>
						</view>
					</view>
				</view>
			</view> -->
			<view class="cell">
				<view class="title">
					<view class="text bc-musts">
						商品多规格关联
					</view>
					<view class="icon">
						<view class="price_user_text" @click="handleAddUnit">
							<text>
							    添加规格
							</text>
							<i class="t-icon t-icon-youbian1"></i>
						</view>
					</view>
				</view>
				<view class="detail" v-if="moreUnitList.length > 0">
					<view class="more_unit">
						<view class="item" v-for="item in moreUnitList" :key="item.spec_id" @click="handleGoDetail(item.spec_goods_id)">
							<view class="img">
								<bc-image :src="item.spec_goods_image" width="85" height="85" radius="10"></bc-image>
							</view>
							<view class="info">
								<view class="unit">
									{{item.spec_name}}
								</view>
								<view class="unit_btn">
									<view class="" @click.stop="handleDelUnit(item)">
										删除
									</view>
									<view class="" @click.stop="handleEditUnit(item)">
										编辑
									</view>
								</view>
							</view>
						</view>
					</view>
				</view>
			</view>
			<view class="cell">
				<view class="title">
					<view class="text">
						商品图片 (不可修改)
					</view>
					<view class="icon">
					</view>
				</view>
				<view class="detail">
					<!-- <bc-upload-image :maxCount="5" :imgList="imgList" @success="handleSuccess" @delete="handleDelete"></bc-upload-image> -->
					<bc-upload-image :maxCount="5" :imgList="imgList"></bc-upload-image>
				</view>
			</view>
			<view class="cell">
				<view class="title">
					<view class="text">
						商品视频 (不可修改)
					</view>
					<view class="icon">
					</view>
				</view>
				<view class="detail">
					<!-- <bc-upload-video :maxCount="3" :videoList="videoList" @success="handleSuccess1" @delete="handleDelete1"></bc-upload-video> -->
					<bc-upload-video :maxCount="3" :videoList="videoList"></bc-upload-video>
				</view>
			</view>
			<view class="btn">
				<view class="" @click="handleCommit">
					提交
				</view>
			</view>
		</view>
		<!-- 关联多规格 -->
        <up-popup :show="showMoreUnit" mode="center" @close="handleClose">
        	<view class="spec_pop">
        		<view class="title">
        			{{addType === 'add' ? '新增规格' : '修改规格'}}
        		</view>
        		<view class="box">
        			<view class="cell">
        				<view class="text bc-musts">
        					主规格名称:
        				</view>
        				<view class="input">
        					<input type="text" placeholder="请输入主规格名称" v-model="specData.main_spec_name" />
        				</view>
        			</view>
        			<view class="cell">
        				<view class="text bc-musts">
        					规格名称:
        				</view>
        				<view class="input">
        					<input type="text" placeholder="请输入规格名称" v-model="specData.spec_name" />
        				</view>
        			</view>
        			<view class="cell">
        				<view class="text bc-musts">
        					优先级:
        				</view>
        				<view class="input">
        					<input type="number" v-model="specData.priority" />
        				</view>
        			</view>
        			<view class="cell">
        				<view class="text bc-musts">
        					关联商品:
        				</view>
        				<view class="input">
        					<view class="input_goods" v-if="selectGoodsData.id">
        						<view class="img">
									<bc-image :src="selectGoodsData.goods_image" width="85" height="85" radius="10"></bc-image>
        						</view>
        						<view class="info">
        							<view class="info_cell">
        								<view class="info_cell_title">
        									商品名称：
        								</view>
        								<view class="info_cell_text bc-line-2">
        									{{selectGoodsData.goods_name}}
        								</view>
        							</view>
        							<view class="info_cell">
        								<view class="info_cell_title">
        									商品单位：
        								</view>
        								<view class="info_cell_text">
        									{{selectGoodsData.goods_unit + selectGoodsData.goods_unit_name}}
        								</view>
        							</view>
        							<view class="info_cell">
        								<view class="info_cell_title">
        									商品规格：
        								</view>
        								<view class="info_cell_text">
        									{{selectGoodsData.goods_spec}}
        								</view>
        							</view>
        							<view class="info_cell">
        								<view class="info_cell_title">
        									商品价格：
        								</view>
        								<view class="info_cell_text">
        									{{selectGoodsData.goods_web_price}}元
        								</view>
        							</view>
        						</view>
        					</view>
        					<view class="input_btn" @click="handleSelect">
        						{{selectGoodsData.id ? '切换商品' : '选择商品'}}
        					</view>
        				</view>
        			</view>
        		</view>
        		<view class="btn">
        			<view class="" @click="handleClose">
        				取消
        			</view>
        			<view style="background-color: #1f979e;color: #fff;border: 1rpx solid #1f979e;" @click="handleMoreUnit">
        				确认
        			</view>
        		</view>
        	</view>
        </up-popup>
		<!-- 设置可见采购商 -->
		<selectVisible :visibleList="visibleList" :visibleId="visibleId" :showVisible="showVisible" @close="showVisible = false" @commit="handleCommitVisible"></selectVisible>
	    <!-- 关联多规格选择商品 -->
		<selectGoods :showGoods="showGoods" @close="showGoods = false" @commit="handleCommitGoods"></selectGoods>
		<!-- <bc-addunit :showAddUnit="true"></bc-addunit> -->
	</view>
</template>

<script setup>
	import selectVisible from '../components/select-visible.vue';
	import selectGoods from '../components/select-goods.vue';
	import {
		loginStore
	} from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		userInfo
	} = storeToRefs(loginInfo)
	import {
		goodsDetail,
		mallGoodsUpdate,
		goodsSpecList,
		goodsSpecCreate,
		goodsSpecUpdate,
		goodsSpecDelete
	} from '@/api/home.js'
	import {
		merchantCustomerGoodsSeeInfo,
		merchantCustomerGoodsSeeSetting,
		merchantEmployeeGoodsDelete,
		merchantCustomerLevelGoodsPriceApply
	} from "@/api/customer.js"
	
    const statusBarHeight = ref('')
	const current = ref(0)
	const goodsData = ref({})
	const imgList = ref([])
	const videoList = ref([])
	const unitList = ref([
		{ "label": "毫升/包"},
        {"label": "克/包"},
        {"label": "克/瓶"},
        {"label": "毫升/瓶"},
	])
	const showUnit =ref(false)
	const showMoreUnit = ref(false)
	const showGoods = ref(false)
	const showSpec =ref(false)
	const showVisible = ref(false)
	const visibleId = ref(1)
	const visibleList = ref([])
	const visibleParams = ref({
		goods_id: '',
		employee_id: '',
		see_type: '',
		customer_id_list: [],
		role_template : 7
	})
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
	const maxPrice = ref(0)
	const minPrice = ref(0)
	const vipPirce = ref(0)
	const warn = ref(false)
	
	onLoad((options) =>{
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight']
		visibleParams.value.goods_id = options.id
		visibleParams.value.employee_id = userInfo.value.user_id
		specData.value.main_goods_id = options.id
		getDetail(options.id)
		getMerchantCustomerGoodsSeeInfo(options.id)
		
		maxPrice.value = options.maxPrice
		minPrice.value = options.minPrice
	})
	
	const handleGoDetail = ((id) =>{
		uni.navigateTo({
			url: "/pages/goods/goodsDetail?id=" + id
		})
	})
	
	const handleCommitGoods = ((e) =>{
		selectGoodsData.value = e
		showGoods.value = false
	})
	
	const handleBlur1 = (() =>{
		if(goodsData.value.goods_web_price % 1 !== 0){
			goodsData.value.goods_web_price = parseFloat(goodsData.value.goods_web_price).toFixed(2)
		}
	})
	
	const handleBlur2 = (() =>{
		if(vipPirce.value % 1 !== 0){
			vipPirce.value = parseFloat(vipPirce.value).toFixed(2)
		}
		if(Number(maxPrice.value) > 0){
			if(vipPirce.value < Number(minPrice.value)){
				warn.value = true
			}
			if(vipPirce.value > Number(maxPrice.value)){
				warn.value = true
			}
			if(vipPirce.value >= Number(minPrice.value) && vipPirce.value <= Number(maxPrice.value)){
				warn.value = false
			}
		}
		
	})
	
	const handleMoreUnit = (() =>{
		if (specData.value.main_spec_name.trim() == '') {
			uni.$u.toast('请输入主规格名称');
			return
		}
		if (specData.value.spec_name.trim() == '') {
			uni.$u.toast('请输入规格名称');
			return
		}
		if (!selectGoodsData.value.id) {
			uni.$u.toast('请选择关联商品');
			return
		}
		specData.value.spec_goods_id = selectGoodsData.value.id
		if(addType.value === 'add'){ // 添加
			goodsSpecCreate(specData.value).then(res => {
				uni.$u.toast('新增成功');
				handleClose()
				getGoodsSpecList()
		    }).catch(err =>{
		    	uni.$u.toast(err.msg);
		    })
		}else{ // 编辑
			goodsSpecUpdate({
			    spec_id: specId.value,
				main_spec_name: specData.value.main_spec_name,
				goods_id: specData.value.spec_goods_id,
				spec_name: specData.value.spec_name,
				priority: specData.value.priority
			}).then(res => {
				uni.$u.toast('修改成功');
				handleClose()
				getGoodsSpecList()
			}).catch(err =>{
				uni.$u.toast(err.msg);
			})
		}
	})
	
	const handleClose = (() =>{
		showMoreUnit.value = false
		specData.value.spec_name = ''
		specData.value.spec_goods_id = ''
		specData.value.priority = 1
		selectGoodsData.value = {}
	})
	
	const handleSelect = (() =>{
		showGoods.value = true
	})
	
	const handleAddUnit = ((item) =>{
		showMoreUnit.value = true
		addType.value = 'add'
		
		if(moreUnitList.value.length > 0){
			specData.value.main_spec_name = moreUnitList.value[0].main_spec_name
		}
	})
	
	const handleEditUnit = ((item) =>{
		console.log(item);
		showMoreUnit.value = true
		addType.value = 'edit'
		specData.value.main_spec_name = item.main_spec_name
		selectGoodsData.value.goods_image = item.spec_goods_image
		selectGoodsData.value.goods_name = item.spec_goods_name
		selectGoodsData.value.id = item.spec_goods_id
		specData.value.spec_name = item.spec_name
		specData.value.priority = item.priority
		specId.value= item.spec_id
	})
	
	const handleDelUnit = ((item) =>{
		uni.showModal({
			title: '提示',
			content: '确定要删除吗',
			success: (res) => {
				if (res.confirm) {
					goodsSpecDelete({spec_id: item.spec_id}).then(res => {
						uni.$u.toast('删除成功');
						getGoodsSpecList()
					}).catch(err =>{
						uni.$u.toast(err.msg);
					})
				}
			}
		});
	})
	
	const specList = computed(() => {
	    return Array.from(
            new Set(
                unitList.value.map(item => item.label.split('/')[1] + '/件')
            )
        ).map(label => ({ label }));
	})
	
	const handleDelGoods = (() =>{
		uni.showModal({
			title: '提示',
			content: '是否删除该商品',
			success: (res) => {
				if (res.confirm) {
					merchantEmployeeGoodsDelete({
						employee_id: userInfo.value.user_id,
						goods_id: visibleParams.value.goods_id
					}).then((res) => {
						uni.$u.toast("删除成功");
						setTimeout(() =>{
							uni.navigateBack({
								delta:1,
								success: () => {
									uni.$emit('editProduct')
								}
							})
						},300)
		            }).catch(err => {
		            	uni.$u.toast(err.msg);
		            })
				}
			}
		});
	})
	
	const handleSuccess = ((item) =>{
		imgList.value.push({
			url: item
		})
	})
	
	const handleDelete = ((item) =>{
		imgList.value.splice(item.index, 1)
	})
	
	const handleSuccess1 = ((item) =>{
		videoList.value.push({
			url: item
		})
	})
	
	const handleDelete1 = ((item) =>{
		videoList.value.splice(item.index, 1)
	})
	
	const handleClickUnit = ((e) =>{
		goodsData.value.goods_unit_name = e
		let Index = specList.value.findIndex(item => item.label.slice(0,item.label.indexOf('/')) === e.slice(e.indexOf('/') + 1))
		goodsData.value.goods_spec = specList.value[Index].label
	})
	
	const handleClickSpec = ((e) =>{
		goodsData.value.goods_spec = e
	})
	
	const handleNext = (() =>{
		if(!goodsData.value.goods_name){
			uni.$u.toast('请填写商品名称');
			return
		}
		current.value += 1
	})
	
	const handleLast = (() =>{
		current.value -= 1
	})
	
	const handleCommit = (() =>{
		if(!goodsData.value.goods_name){
			uni.$u.toast('请填写商品名称');
			return
		}
		if (Number(goodsData.value.goods_web_price) < 0) {
			uni.$u.toast('市场价不能小于0');
			return
		}
		if (Number(vipPirce.value) < 0) {
			uni.$u.toast('VIP售价不能小于0');
			return
		}
		
		if(Number(maxPrice.value) > 0){
			if(vipPirce.value < Number(minPrice.value)){
				uni.showModal({
					title: '提示',
					content: '设置的VIP价格低于建议价格区间，提交后需管理员审核',
					confirmText: '提交并申请',
					success: (res) => {
						if (res.confirm) {
							editGoods()
						}
					}
				});
			}
			if(vipPirce.value > Number(maxPrice.value)){
				uni.showModal({
					title: '提示',
					content: '设置的VIP价格高于建议价格区间，提交后需管理员审核',
					confirmText: '提交并申请',
					success: (res) => {
						if (res.confirm) {
							editGoods()
						}
					}
				});
			}
			if(vipPirce.value >= Number(minPrice.value) && vipPirce.value <= Number(maxPrice.value)){
				editGoods()
			}
		}else{
			editGoods()
		}
	})
	
	const editGoods = (() =>{
		if(imgList.value.length > 0){
			goodsData.value.goods_image_list = imgList.value.map(item => item.url)
		}else{
			goodsData.value.goods_image_list = []
		}
		if(videoList.value.length > 0){
			goodsData.value.goods_video_list = videoList.value.map(item => item.url)
		}else{
			goodsData.value.goods_video_list = []
		}
		
		if(Number(maxPrice.value) > 0){
			if(vipPirce.value >= Number(minPrice.value) && vipPirce.value <= Number(maxPrice.value)){
				goodsData.value.vip_price = vipPirce.value
			}
		}else{
			goodsData.value.vip_price = vipPirce.value
		}
		goodsData.value.role_template = 7
		mallGoodsUpdate(goodsData.value).then(res =>{
			// uni.$u.toast('更新成功!');
			// updateMerchantCustomerGoodsSeeSetting()
			updateMerchantCustomerLevelGoodsPriceApply()
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	
	const updateMerchantCustomerGoodsSeeSetting = (() =>{
		merchantCustomerGoodsSeeSetting(visibleParams.value).then(res =>{
			updateMerchantCustomerLevelGoodsPriceApply()
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	
	const updateMerchantCustomerLevelGoodsPriceApply = (() =>{
		merchantCustomerLevelGoodsPriceApply({
			goods_id: goodsData.value.goods_id,
			price: vipPirce.value,
			note: ""
		}).then(res =>{
			uni.$u.toast('更新成功!');
			setTimeout(() =>{
				uni.navigateBack({
					delta:1,
					success: () => {
						uni.$emit('editProduct')
					}
				})
			},300)
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	
	const handleCommitVisible = ((id, arr) =>{
		visibleParams.value.see_type = id
		visibleId.value = id
		if(arr){
			visibleParams.value.customer_id_list = arr
		}else{
			visibleParams.value.customer_id_list = []
		}
		showVisible.value = false
	})
	
	const getDetail = ((id) =>{
		goodsDetail({
            pick_id: 0,
            goods_id: id
        }).then(res =>{
			getGoodsSpecList(id)
			goodsData.value = res
			vipPirce.value = goodsData.value.vip_price
			
			// 商品图片回显
			if(goodsData.value.goods_image_list.length > 0){
				imgList.value = goodsData.value.goods_image_list.map(item =>{
					return {
						url: item
					}
				})
			}
			// 视频回显
			if(goodsData.value.goods_video_list.length > 0){
				videoList.value = goodsData.value.goods_video_list.map(item =>{
					return {
						url: item
					}
				})
			}
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	
	const getGoodsSpecList = ((id) =>{
		goodsSpecList({
            desc: "yes",
            order_by: "id",
            page: 1,
            size: 10000,
            main_goods_id: specData.value.main_goods_id,
            keyword: ""
        }).then(res =>{
			moreUnitList.value = res
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	
	const getMerchantCustomerGoodsSeeInfo = ((id) =>{
		merchantCustomerGoodsSeeInfo({
            goods_id: id,
            employee_id: userInfo.value.user_id
        }).then(res =>{
			if(res.see_type){
				visibleId.value = res.see_type
				visibleList.value = res.customer_list
				visibleParams.value.see_type = res.see_type
				visibleParams.value.customer_id_list = res.customer_list.map(item => item.id)
			}
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
</script>

<style>
	page{
		background-color: #f3f4f6;
	}
</style>
<style lang='scss' scoped>
    .box{
		width: 100%;
		.content{
			padding-bottom: 120rpx;
			background-color: #fff;
			overflow-y: scroll;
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