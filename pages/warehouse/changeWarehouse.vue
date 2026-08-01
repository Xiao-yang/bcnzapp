<template>
	<view class="box">
		<bc-title :title="title" :showBack="true"></bc-title>
		<view class="content">
			<view class="cell">
				<view class="form">
					<view class="item bc-must-form">
						<view class="left">
							仓库名称:
						</view>
						<view class="right">
							<input v-model="params.warehouse_name" border="none" placeholder="请输入仓库名称" />
						</view>
					</view>
					<view class="item">
						<view class="left">
							仓库联系人:
						</view>
						<view class="right">
							<input v-model="params.warehouse_contact" border="none" placeholder="请输入仓库联系人" />
						</view>
					</view>
					<view class="item">
						<view class="left">
							仓库电话:
						</view>
						<view class="right">
							<input type="number" maxlength="11" v-model="params.warehouse_phone" border="none" placeholder="请输入仓库电话" />
						</view>
					</view>
					<view class="item">
						<view class="left">
							仓库地址:
						</view>
						<view class="right">
							<textarea confirmType="done" :autoHeight="true" v-model="params.warehouse_address" border="none" placeholder="请输入仓库地址"></textarea>
						</view>
					</view>
					<view class="item">
						<view class="left">
							仓库详情:
						</view>
						<view class="right">
							<textarea confirmType="done" :autoHeight="true" v-model="params.warehouse_info" border="none" placeholder="请输入仓库详情"></textarea>
						</view>
					</view>
					<view class="item">
						<view class="left">
							仓库图片:
						</view>
						<view class="right">
							<bc-upload-image :multiple="true" :maxCount="1" :imgList="fileList3" @success="uploadSuccess" @delete="uploadDelete"></bc-upload-image>
						</view>
					</view>
				</view>
			</view>
		</view>
		<view class="btn">
			<view class="" @click="handleAdd">
				确认{{title}}
			</view>
		</view>
	</view>
</template>

<script setup>
	import { addWarehouse, editWarehouse } from '@/api/warehouse.js'
	import { aliVerify } from '@/api/utils.js'
	import {
		loginStore
	} from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		userInfo
	} = storeToRefs(loginInfo)
	
	const title = ref('添加')
	const navBarHeight = ref(90)
	const fileList3 = ref([])
	const params = reactive({
    	warehouse_name: '', //仓库名称
    	warehouse_address: '', //仓库地址
    	warehouse_contact: '', //仓库联系人
    	warehouse_image: '', //仓库图片
    	warehouse_info: '', //仓库信息
    	warehouse_phone: '', //仓库电话
		user_id: ''
    })
	const warehouseData = ref({})
	
	onLoad(() =>{
		const pages = getCurrentPages();  // 无需import
		const page = pages[pages.length - 1];
		const eventChannel = page.getOpenerEventChannel();
		eventChannel.on('warehouseInfoUpdate', (res) => {
			let data = res.data
			title.value = '修改'
			params.warehouse_name = data.warehouse_name || ''
			params.warehouse_address = data.warehouse_address || ''
			params.warehouse_contact = data.warehouse_contact || ''
			params.warehouse_info = data.warehouse_info || ''
			params.warehouse_phone = data.warehouse_phone || ''
			params.warehouse_id = Number(data.warehouse_id)
			if(data.warehouse_image){
				fileList3.value.push({url: data.warehouse_image})
			}
		})
	})
	
	const handleAdd = (() =>{
		if(params.warehouse_name.trim() == ''){
			uni.$u.toast('请输入仓库名称');
			return 
		}
		if(params.warehouse_phone.trim() !== '' && !/^(?:(?:\+|00)86)?1[3-9]\d{9}$/.test(params.warehouse_phone)){
			uni.$u.toast('请输入正确的手机号');
			return 
		}
		params.warehouse_image = fileList3.value[0]?fileList3.value[0].url: ''
		
		aliVerify({
			user_id: 0,
			text: Object.values(params).join(''),
			img_url: "",
			requests_type: 0
		}).then(res =>{
			if(title.value === '添加'){
				addWarehouse(params).then(res => {
					uni.$u.toast('创建成功!');
					setTimeout(()=>{
						uni.navigateBack({
							delta:1,
							success: () => {
								uni.$emit('warehouseUpdate')
							}
						})
					},300)
				}).catch(err => {
					uni.$u.toast(err.msg);
				})
			}else{
				params.status = 1
				editWarehouse(params).then(res => {
					uni.$u.toast('修改成功!');
					setTimeout(()=>{
						uni.navigateBack({
							delta:1,
							success: () => {
								uni.$emit('warehouseUpdate')
							}
						})
					},300)
					
				}).catch(err => {
					uni.$u.toast(err.msg);
				})
			}
		}).catch(err =>{
			uni.$u.toast(err.msg);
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
</script>

<style lang="scss" scoped>
	.box {
		background-color: #f8f8f8;
		.content{
			.cell{
				padding: 0rpx 20rpx 0rpx 40rpx;
				background-color: #fff;
				box-sizing: border-box;
			}
			.form{
				width: 100%;
				.item{
					padding: 20rpx 0rpx;
					display: flex;
					align-items: center;
					width: 100%;
					font-size: 25rpx;
					border-bottom: 1rpx solid #eaebec;
					.left{
						width: 180rpx;
						font-size: 28rpx;
						.text{
							width: 100%;
							text-align: left;
							font-size: 20rpx;
							color: #666;
						}
					}
					.right{
						flex: 1;
						display: flex;
						input{
							width: 100%;
							font-size: 28rpx;
						}
						textarea{
							width: 100%;
							font-size: 28rpx;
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
	}
</style>