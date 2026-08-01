<template>
	<view class="box" @click="isShow = false">
		<bc-title :title="isEdit? '编辑供应商' : '添加供应商'" :showBtn="false" :showBack="true"></bc-title>
		<view class="content">
			<view class="cell">
				<view class="form">
					<view class="item">
						<view class="left bc-must-form">
							供应商资质:
						</view>
						<view class="right">
							<bc-upload-image :multiple="true" :maxCount="1" :imgList="fileList3" @success="uploadSuccess" @delete="uploadDelete"></bc-upload-image>
						</view>
					</view>
					<view class="item">
						<view class="left">
							农药经营许可证:
						</view>
						<view class="right">
							<bc-upload-image :multiple="true" :maxCount="1" :imgList="fileList4" @success="uploadSuccess1" @delete="uploadDelete1"></bc-upload-image>
						</view>
					</view>
					<view class="item">
						<view class="left">
							供应商类型:
						</view>
						<view class="right" @click="showType = true">
							<input style="pointer-events: none;" disabled v-model="supplierType" border="none" placeholder="请选择供应商类型" />
						</view>
					</view>
					<view class="item bc-must-form">
						<view class="left">
							供应商名称:
						</view>
						<view class="right">
							<input @input="handleInput" v-model="params.name" border="none" placeholder="请输入供应商名称" />
							<view class="pop" v-show="isShow">
								<view class="pop_item" v-for="(item, index) in CompanyList" :key="index" @click.stop="handleClick(item)">
									<view class="pop_item_name">
										{{item.company_name}}
									</view>
									<view class="pop_item_name">
										{{item.company_code}}
									</view>
								</view>
							</view>
						</view>
					</view>
					<view class="item bc-must-form">
						<view class="left">
							电话:
						</view>
						<view class="right">
							<input type="tel" v-model="params.phone" border="none" placeholder="请输入供应商电话" />
						</view>
					</view>
					<view class="item bc-must-form">
						<view class="left">
							账号名称:
						</view>
						<view class="right">
							<input v-model="params.bank_name" border="none" placeholder="请输入账号名称" />
						</view>
					</view>
					<view class="item bc-must-form">
						<view class="left">
							银行账号:
						</view>
						<view class="right">
							<input v-model="params.bank_num" border="none" placeholder="请输入银行账号" />
						</view>
					</view>
					<view class="item bc-must-form">
						<view class="left">
							开户行名称:
						</view>
						<view class="right">
							<input v-model="params.bank_branch_name" border="none" placeholder="请输入开户行名称" />
						</view>
					</view>
					<view class="item">
						<view class="left">
							开户行联行号:
						</view>
						<view class="right">
							<input v-model="params.bank_branch_id" border="none" placeholder="请输入开户行联行号" />
						</view>
					</view>
					<view class="item">
						<view class="left">
							联系人名称:
						</view>
						<view class="right">
							<input v-model="params.contact_name" border="none" placeholder="请输入联系人名称" />
						</view>
					</view>
					<view class="item">
						<view class="left">
							证件号码:
						</view>
						<view class="right">
							<input maxlength="18" v-model="params.id_card_no" border="none" placeholder="请输入供应商证件号码" />
						</view>
					</view>
					<view class="item">
						<view class="left">
							邮箱:
						</view>
						<view class="right">
							<input v-model="params.email" border="none" placeholder="请输入邮箱" />
						</view>
					</view>
					<view class="item">
						<view class="left">
							省市区:
						</view>
						<view class="right" @click="handleShow">
							<input style="pointer-events: none;" disabled disabledColor="#ffffff" v-model="addressValue" border="none"
							placeholder="请选择省市区" />
						</view>
					</view>
					<view class="item">
						<view class="left">
							详细地址:
						</view>
						<view class="right">
							<input v-model="params.address" border="none" placeholder="请输入详细地址" />
						</view>
					</view>
					<view class="item">
						<view class="left">
							备注:
						</view>
						<view class="right">
							<input v-model="params.note" border="none" placeholder="请输入备注" />
						</view>
					</view>
				</view>
			</view>
			<view class="btn">
				<view class="" @click="handleAdd">
					确认{{isEdit ? '修改' : '添加'}}
				</view>
			</view>
		</view>
		<bc-area :show="show" @confirm="confirm" @close="show = false"></bc-area>
		<bc-picker cancelText="取消" keyName="label"
			@cancel="showType = false" @commit="handleConfirm" :show="showType" :columns="columnsType"
			@close="showType = false"></bc-picker>
	</view>
</template>

<script setup>
	import { validateAllPhone } from '@/utils/tools.js'
	import {addSupplier, suggestPesticideCompanyList, updateSupplier, detailSupplier } from '@/api/home.js'
	import { baiduCertOcr } from '@/api/pay.js'
	import { aliVerify } from '@/api/utils.js'
	const show = ref(false)
	const addressValue = ref('')
	const params = reactive({
    	name: "",
    	id_card_no: "",
    	province: "",
    	city: "",
    	area: "",
    	address: "",
    	longitude: "",
    	latitude: "",
    	image: [],
    	phone: "",
    	email: "",
    	note: "",
    	category: 7,
    	status: 1,
		contact_name: "",
		bank_branch_name: "", 
		bank_branch_id: "", 
		bank_num: "",
		bank_name: "",
		pesticide_license_image: ""
    })
	const fileList3 = ref([])
	const fileList4 = ref([])
	const isEdit = ref(false)
	const isShow = ref(false)
	const CompanyList = ref([])
	const companyParams = reactive({
    	keyword: "",
    	desc: "123",
    	order_by: "",
    	page: 1,
    	size: 5
    })
	const timer = ref(null)
	const supplierType = ref('客户供应商')
	const showType = ref(false)
	const columnsType = ref([
		{ label: '客户供应商', id: 7 },
		{ label: '经销商供应商', id: 8 },
		{ label: '平台供应商', id: 9 },
		{ label: '厂家供应商', id: 10 },
		{label: '普通供应商', id: 1},
		{label: '个人供应商', id: 2},
		{label: '公司供应商', id: 3},
		{label: 'VIP供应商', id: 4},
		{label: '销售供应商', id: 5},
		{label: '采购供应商', id: 6},
	])
	
	onLoad((options) => {
		if(options.id){
			isEdit.value = true
			getDetail(options.id)
		}
	})
	
	const handleInput = (() =>{
		clearTimeout(timer.value)
		timer.value = setTimeout(() =>{
			if(!params.name.trim()){
				return
			}
			companyParams.keyword = params.name
			getSuggestPesticideCompanyList()
		},150)
	})
	
	const handleConfirm = ((e,index) =>{
		supplierType.value= e.label
		params.category = e.id
		showType.value = false
	})
	
	const handleClick = ((res) =>{
		isShow.value = false
		params.name = res.company_name ? res.company_name : ''
		params.id_card_no = res.company_code ? res.company_code : ''  
		params.address = res.company_address ? res.company_address : '' 
		params.phone = res.legal_phone ? res.legal_phone : res.contact_phone ? contact_phone : '' 
		params.province = res.province ? res.province : ''
		params.city = res.city ? res.city : ''
		params.area = res.district ? res.district : ''
		addressValue.value = params.province + params.city + params.area
	})
	
	const getSuggestPesticideCompanyList = (() =>{
		suggestPesticideCompanyList(companyParams).then(res =>{
			CompanyList.value = res.list
			if(CompanyList.value.length > 0){
				isShow.value = true
			}else{
				isShow.value = false
			}
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	const uploadSuccess = ((item) =>{
		fileList3.value.push({
			url: item
		})
		uni.showLoading({
			title: '识别中',
			mask: true
		});
		getImgInfo(item, 3)
	})
	
	const uploadDelete = ((item) =>{
		fileList3.value.splice(item.index, 1)
	})
	
	const uploadSuccess1 = ((item) =>{
		fileList4.value.push({
			url: item
		})
	})
	
	const uploadDelete1 = ((item) =>{
		fileList4.value.splice(item.index, 1)
	})
	
	const getImgInfo = ((url,type) =>{
		// index: 1管理员身份证正面，2管理员身份证反面，3营业执照，4法人正面，5法人反面
		baiduCertOcr({
			image: url,
			image_type: type // 1身份证正面，2身份证国徽面，3营业执照 
		}).then(res =>{
			console.log(res,11111111);
			if(type === 3){
				if(res.社会信用代码){
					params.id_card_no = res.社会信用代码 || ''
					params.name = res.单位名称 || ''
					params.contact_name = res.法人 || ''
					params.address = res.地址 || ''
				}else{
					uni.$u.toast('识别失败，请上传营业执照')
				}
			}
			uni.hideLoading();
		}).catch(err =>{
			uni.$u.toast(err.msg)
			uni.hideLoading();
		})
	})
	
	const confirm = ((res) =>{
		params.province = res[0].name
		params.city = res[1].name
		params.district = res[2].name
		addressValue.value = params.province + params.city + params.district
		show.value = false
	})
	
	const handleShow = (() =>{
		show.value = !show.value
	})
	
	const handleAdd = (() =>{
		if (fileList3.value.length <= 0) {
			uni.$u.toast('请上传供应商资质');
			return
		}
		if (params.name.trim() == '') {
			uni.$u.toast('请输入供应商名称');
			return
		}
		if (params.phone.trim() == '') {
			uni.$u.toast('请输入供应商电话');
			return
		}
		if (params.bank_name.trim() == '') {
			uni.$u.toast('请输入账号名称');
			return
		}
		if (params.bank_num.trim() == '') {
			uni.$u.toast('请输入银行账号');
			return
		}
		if (params.bank_branch_name.trim() == '') {
			uni.$u.toast('请输入开户行名称');
			return
		}
		// if (!validateAllPhone(params.phone)) {
		// 	uni.$u.toast('请输入正确的供应商电话');
		// 	return
		// }
		params.image = fileList3.value.map(item => item.url)
		if(fileList4.value.length > 0){
			params.pesticide_license_image = fileList4.value[0].url
		}else{
			params.pesticide_license_image = ''
		}
		
		aliVerify({
			user_id: 0,
			text: Object.values(params).join(''),
			img_url: "",
			requests_type: 0
		}).then(res =>{
			uni.showLoading({
				title: "操作中",
				mask: true
			})
			if(isEdit.value){
				updateSupplier(params).then(res => {
					uni.$u.toast('修改成功!');
					setTimeout(()=>{
						uni.navigateBack({
							delta:1,
							success: () => {
								uni.$emit('addSupplier', res)
							}
						})
					},200)
				}).catch(err => {
					uni.$u.toast(err.msg);
				}).finally(() =>{
					uni.hideLoading()
				})
			}else{
				addSupplier(params).then(res => {
					uni.$u.toast('新增成功!');
					setTimeout(()=>{
						uni.navigateBack({
							delta:1,
							success: () => {
								uni.$emit('addSupplier', res)
							}
						})
					},200)
				}).catch(err => {
					uni.$u.toast(err.msg);
				}).finally(() =>{
					uni.hideLoading()
				})
			}
		}).catch(err =>{
			uni.$u.toast(err.msg);
		})
	})
	
	const getDetail = ((id) =>{
		detailSupplier({supplier_id: id}).then(res =>{
			params.supplier_id = res.supplier_id
			params.name = res.name ? res.name : '' 
			params.contact_name = res.contact_name ? res.contact_name : ''
			params.id_card_no = res.id_card_no ? res.id_card_no : '' 
			params.province = res.province ? res.province : '' 
			params.city = res.city ? res.city : '' 
			params.area = res.area ? res.area : '' 
			params.address = res.address ? res.address : '' 
			params.longitude = res.longitude ? res.longitude : '' 
			params.latitude = res.latitude ? res.latitude : ''
			params.phone = res.phone ? res.phone : '' 
			params.email = res.email ? res.email : '' 
			params.note = res.note ? res.note : '' 
			params.supplier_id = res.supplier_id ? res.supplier_id : ''
			params.category = res.category ? res.category : ''
			params.bank_branch_name = res.bank_branch_name ? res.bank_branch_name : ''
			params.bank_branch_id = res.bank_branch_id ? res.bank_branch_id : ''
			params.bank_num = res.bank_num ? res.bank_num : ''
			params.bank_name = res.bank_name ? res.bank_name : ''
			params.pesticide_license_image = res.pesticide_license_image ? res.pesticide_license_image : ''
			params.image = res.image ? res.image : []
			supplierType.value= res.category_info
			
			if(params.image.length > 0){
				fileList3.value = [{url: params.image[0]}]
			}
			if(params.pesticide_license_image){
				fileList4.value = [{url: params.pesticide_license_image}]
			}
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
</script>

<style lang="scss" scoped>
	.box {
		background-color: #f8f8f8;

		.content {
			.cell {
				padding: 0rpx 20rpx 200rpx 40rpx;
				background-color: #fff;
				box-sizing: border-box;

				::v-deep .u-textarea {
					padding: 0 !important;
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
					font-size: 28rpx;
					background-color: #00a0ac;
					color: #fff;
				}
			}
			.form{
				width: 100%;
				.item{
					padding: 20rpx 0rpx;
					display: flex;
					align-items: center;
					width: 100%;
					font-size: 28rpx;
					border-bottom: 1rpx solid #eaebec;
					.left{
						width: 180rpx;
						.text{
							width: 100%;
							text-align: left;
							font-size: 26rpx;
							color: #666;
						}
					}
					.right{
						position: relative;
						flex: 1;
						display: flex;
						input{
							flex: 1;
							font-size: 26rpx;
						}
						.right_btn{
 							position: relative;
 							padding: 5rpx 10rpx;
 							box-sizing: border-box;
 							font-size: 26rpx;
 							background-color: #6cd12d;
 							color: #fff;
 							.upload{
 								opacity: 0;
 								position: absolute;
 								left: 50%;
 								top: 50%;
 								transform: translate(-50%,-50%)
 							}
 						}
						.pop{
							padding: 20rpx;
							box-sizing: border-box;
							position: absolute;
							left: 20rpx;
							top: 50rpx;
							width: 80%;
							// height: 300rpx;
							background-color: #fff;
							border: 1rpx solid #ccc;
							z-index: 9999;
							border-radius: 20rpx;
							.pop_item{
								padding-bottom: 10rpx;
								box-sizing: border-box;
								margin-bottom: 10rpx;
								font-size: 26rpx;
								color: #666;
								border-bottom: 1rpx solid #f8f8f8;
								.pop_item_name{
									
								}
							}
						}
					}
				}
			}
		}
		.change_box{
			padding: 20rpx 200rpx 40rpx;
			box-sizing: border-box;
			width: 100%;
			.change_item{
				position: relative;
				width: 100%;
				height: 90rpx;
				margin-bottom: 20rpx;
				line-height: 90rpx;
				text-align: center;
				font-size: 28rpx;
				border-bottom: 1rpx solid #f8f8f8;
				.upload{
					position: absolute;
					left: 50%;
					top: 50%;
					transform: translate(-50%,-50%);
					opacity: 0;
				}
			}
		}
	}
</style>