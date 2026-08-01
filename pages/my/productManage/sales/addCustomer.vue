<template>
	<view class="box">
		<bc-title :title="isEdit? '编辑线下客户' : '添加线下客户'" :showBtn="false" :showBack="true"></bc-title>
		<view class="content">
			<view class="cell">
				<view class="form">
					<view class="item">
						<view class="left">
							客户头像:
						</view>
						<view class="right">
							<bc-upload-image :multiple="true" :maxCount="1" :imgList="fileList3"
								@success="uploadSuccess" @delete="uploadDelete"></bc-upload-image>
						</view>
					</view>
					<view class="item bc-must-form">
						<view class="left">
							客户名称:
						</view>
						<view class="right">
							<input type="text" v-model="params.name" border="none" placeholder="请输入客户名称" />
						</view>
					</view>
					<view class="item bc-must-form">
						<view class="left">
							客户电话:
						</view>
						<view class="right">
							<input type="tel" v-model="params.phone" border="none" placeholder="请输入客户电话" />
						</view>
					</view>
					<view class="item">
						<view class="left">
							备&emsp;&emsp;注:
						</view>
						<view class="right">
							<input v-model="params.note" border="none" placeholder="请输入备注" />
						</view>
					</view>
					<view class="item bc-must-form">
						<view class="left">
							收货地址:
						</view>
						<view class="right">
							<view class="right_btn" @click="handleAddAddress">添加地址</view>
						</view>
					</view>
					<view class="address_list">
						<view class="address_item" v-for="(it, i) in params.address_list" :key="i">
							<view class="address_cell">
								<view class="address_cell_title bc-musts">姓&emsp;&emsp;名：</view>
								<view class="address_cell_other">
									<input type="text" placeholder="请输入姓名" v-model="it.name">
								</view>
							</view>
							<view class="address_cell">
								<view class="address_cell_title bc-musts">手&ensp;机&ensp;号：</view>
								<view class="address_cell_other">
									<input type="text" placeholder="请输入手机号" v-model="it.phone">
								</view>
							</view>
							<view class="address_cell">
								<view class="address_cell_title bc-musts">省&ensp;市&ensp;区：</view>
								<view class="address_cell_other" @click="Index = i;show = true">
									<input style="pointer-events: none;" type="text" placeholder="请选择省市区" v-model="it.showAddress">
								</view>
							</view>
							<view class="address_cell">
								<view class="address_cell_title bc-musts">详细地址：</view>
								<view class="address_cell_other">
									<input type="text" placeholder="请输入详细地址" v-model="it.address">
								</view>
							</view>
							<view class="address_cell">
								<view style="opacity: 0;">*</view>
								<view class="address_cell_title">备&emsp;&emsp;注：</view>
								<view class="address_cell_other">
									<input type="text" placeholder="请输入备注" v-model="it.note">
								</view>
							</view>
							<view class="del" @click="handleDel(i)">
								<view>删除</view>
							</view>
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
	</view>
</template>

<script setup>
	import {
		offlineCustomerCreate,
		offlineCustomerUpdate,
		offlineCustomerDetail
	} from '@/api/home.js'
	import {
		loginStore
	} from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		userInfo
	} = storeToRefs(loginInfo)

	const show = ref(false)
	const params = reactive({
		company_id: '',
		name: '',
		image: '',
		phone: '',
		note: '',
		address_list: []
	})
	const fileList3 = ref([])
	const isEdit = ref(false)
	const Index = ref()

	onLoad((options) => {
		if (options.id) {
			isEdit.value = true
			getDetail(options.id)
		}
	})
	
	const handleAddAddress = (() =>{
		params.address_list.unshift({
		    name: '',
		    phone: '',
		    note: '',
		    province: '',
		    city: '',
		    area: '',
		    address: '',
		    showAddress: ''
		})
	})
	
	const handleDel = ((i) =>{
		params.address_list.splice(i, 1)
	})

	const uploadSuccess = ((item) => {
		fileList3.value.push({
			url: item
		})
	})

	const uploadDelete = ((item) => {
		fileList3.value.splice(item.index, 1)
	})

	const confirm = ((res) => {
		params.address_list[Index.value].province = res[0].name
		params.address_list[Index.value].city = res[1].name
		params.address_list[Index.value].area = res[2].name
		params.address_list[Index.value].showAddress = params.address_list[Index.value].province + params.address_list[Index.value].city + params.address_list[Index.value].area
		show.value = false
	})

	const handleAdd = (() => {
		if (!params.name && params.name.trim() == '') {
			uni.$u.toast('请输入客户名称');
			return
		}
		if (!params.phone && params.phone.trim() == '') {
			uni.$u.toast('请输入客户电话');
			return
		}
		if (params.address_list.length <= 0) {
			uni.$u.toast('请添加客户收货地址');
			return
		}
		let isTrue = validateData(params.address_list)
		if (!isTrue.valid) {
			uni.$u.toast(isTrue.error);
		    return
		}
		if (fileList3.value.length > 0) {
			params.image = fileList3.value[0].url
		} else {
			params.image = ''
		}
		uni.showLoading({
			title: "操作中",
			mask: true
		})
		params.company_id = userInfo.value.user_company_id
		if (isEdit.value) {
			offlineCustomerUpdate(params).then(res => {
				uni.$u.toast('修改成功!');
				setTimeout(() => {
					uni.navigateBack({
						delta: 1,
						success: () => {
							uni.$emit('addCustomer', res)
						}
					})
				}, 200)
			}).catch(err => {
				uni.$u.toast(err.msg);
			}).finally(() => {
				uni.hideLoading()
			})
		} else {
			offlineCustomerCreate(params).then(res => {
				uni.$u.toast('新增成功!');
				setTimeout(() => {
					uni.navigateBack({
						delta: 1,
						success: () => {
							uni.$emit('addCustomer', res)
						}
					})
				}, 200)
			}).catch(err => {
				uni.$u.toast(err.msg);
			}).finally(() => {
				uni.hideLoading()
			})
		}
	})
	
	const validateData = ((arr) =>{
		for (let item of arr) {
		    if (!item.name) {
		      return { valid: false, error: `收货地址姓名不能为空` }
		    }
		    if (!item.phone) {
		      return { valid: false, error: `收货地址手机号不能为空` }
		    }
		    if (!item.province) {
		      return { valid: false, error: `请选择收货地址省市区` }
		    }
		    if (!item.address) {
		      return { valid: false, error: `收货地址详细地址不能为空` }
		    }
		}
		return { valid: true }
	})

	const getDetail = ((id) => {
		offlineCustomerDetail({
			id
		}).then(res => {
			params.name = res.name ? res.name : ''
			params.phone = res.phone ? res.phone : ''
			params.note = res.note ? res.note : ''
			params.id = res.id ? res.id : ''
			params.address_list = res.address_list ? res.address_list : ''
			params.image = res.image ? res.image : ''

			if (params.image) {
				fileList3.value = [{
					url: params.image
				}]
			}
			if (params.address_list.length > 0) {
			    params.address_list.forEach((item, index) => {
			        params.address_list[index].showAddress = item.province + item.city + item.area
			    })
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

			.btn {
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

				view {
					display: flex;
					align-items: center;
					justify-content: center;
					height: 75rpx;
					width: 100%;
					background-color: #00a0ac;
					color: #fff;
				}
			}

			.form {
				width: 100%;

				.item {
					padding: 20rpx 0rpx;
					display: flex;
					align-items: center;
					width: 100%;
					font-size: 28rpx;
					border-bottom: 1rpx solid #eaebec;

					.left {
						width: 180rpx;

						.text {
							width: 100%;
							text-align: left;
							font-size: 26rpx;
							color: #666;
						}
					}

					.right {
						position: relative;
						flex: 1;
						display: flex;

						input {
							flex: 1;
							font-size: 26rpx;
						}

						.right_btn {
							position: relative;
							padding: 8rpx 20rpx;
							box-sizing: border-box;
							font-size: 26rpx;
							background-color: #00a0ac;
							color: #fff;
							border-radius: 5rpx;
						}

						.pop {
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

							.pop_item {
								padding-bottom: 10rpx;
								box-sizing: border-box;
								margin-bottom: 10rpx;
								font-size: 26rpx;
								color: #666;
								border-bottom: 1rpx solid #f8f8f8;

								.pop_item_name {}
							}
						}
					}
				}
			
			    .address_list{
					.address_item{
						position: relative;
						margin-top: 20rpx;
						padding: 15rpx;
						background-color: #f6f7f9;
						border-radius: 10rpx;
						
						.address_cell{
							padding: 5rpx 0rpx;
							display: flex;
							align-items: center;
							font-size: 26rpx;
							color: #333;
							
							input{
								padding: 10rpx 20rpx;
								font-size: 26rpx;
								border-bottom: 1rpx solid #fff;
								background-color: #fff;
								color: #666;
							}
						}
						.del{
							padding: 8rpx 15rpx;
							position: absolute;
							top: 0;
							right: 0;
							font-size: 26rpx;
							background-color: #f56c6c;
							color: #fff;
							border-radius: 0rpx 10rpx 0rpx 10rpx;
						}
					}
				}
			}
		}
	}
</style>