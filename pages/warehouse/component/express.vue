<template>
	<view class="box">
		<view class="cell">
		<view class="pop_cell" v-if="type === 1">
			<view class="cell_title">
				物流单类型：
			</view>
			<view class="cell_content">
				<up-radio-group v-model="expressData.express_type" activeColor="#00c250" @change="handleChange">
					<up-radio style="margin-right: 40rpx;" shape="circle" label="入库物流单" :name="1"></up-radio>
					<up-radio shape="circle" label="出库物流单" :name="2"></up-radio>
				</up-radio-group>
			</view>
		</view>
			<view class="pop_cell">
				<view class="cell_title">
					{{expressData.express_type == 1 ? '入库' : '出库'}}单：
				</view>
				<view class="cell_content" @click="handleShow">
					<input style="pointer-events: none;" disabled type="text" :placeholder="expressData.express_type == 1 ? '请选择入库单' : '请选择出库单'" v-model="expressData.order_code"/>
					<image src="/static/next1.png" mode="" style="height: 35rpx;width: 35rpx;"></image>
				</view>
			</view>
			<view class="pop_cell">
				<view class="cell_title">
					物流费用：
				</view>
				<view class="cell_content">
					<input type="number" v-model="expressData.amount" />
				</view>
			</view>
			<view class="pop_cell">
				<view class="cell_title">
					物流费用承受方：
				</view>
				<view class="cell_content">
					<up-radio-group v-model="expressData.bear" activeColor="#00a0ac">
						<up-radio style="margin-right: 40rpx;" shape="circle" label="我方" :name="1"></up-radio>
						<up-radio shape="circle" label="对方" :name="2"></up-radio>
					</up-radio-group>
				</view>
			</view>
			<view class="pop_cell">
				<view class="cell_title">
					物流单号：
				</view>
				<view class="cell_content">
					<input type="text" v-model="expressData.express_code"/>
				</view>
			</view>
			<view class="pop_cell">
				<view class="cell_title">
					物流公司：
				</view>
				<view class="cell_content">
					<input type="text"  v-model="expressData.express_name"/>
				</view>
			</view>
			<view class="pop_cell">
				<view class="cell_title">
					司机车牌号：
				</view>
				<view class="cell_content">
					<input type="text"  v-model="expressData.car_number"/>
				</view>
			</view>
			<view class="pop_cell">
				<view class="cell_title">
					司机手机号：
				</view>
				<view class="cell_content">
					<input type="number"  v-model="expressData.driver_phone"/>
				</view>
			</view>
			<view class="pop_cell">
				<view class="cell_title">
					司机名称：
				</view>
				<view class="cell_content">
					<input type="text"  v-model="expressData.driver_name"/>
				</view>
			</view>
			<view class="pop_cell">
				<view class="cell_title">
					相关照片：
				</view>
				<view class="cell_content">
					<bc-upload-image :multiple="true" :maxCount="3" :imgList="fileList3" @success="uploadSuccess"
						@delete="uploadDelete"></bc-upload-image>
				</view>
			</view>
		</view>
		<view class="btn">
			<view class="" @click="handleClose">
				取消
			</view>
			<view class="" @click="handleCommit">
				确定
			</view>
		</view>
		
		<view class="right" v-show="show" @click="show = false">
			<view class="order" v-if="type === 1"> <!-- 调拨 -->
			    <view :class="['order_item', showIndex === index ? 'active' : '']" 
				    v-for="(item, index) in expressData.order_list.filter(item => item.document_type === expressData.express_type)" :key="item.id"
					@click.stop="handleClick(item, index)">
			    	<view class="order_code">
			    		{{item.code}}
			    	</view>
					<view class="order_goods">
						<view class="order_goods_item" v-for="it in item.goods_list" :key="it.goods">
							<image v-if="it.goods_snap.goods_image" :src="it.goods_snap.goods_image" mode=""></image>
							<image v-else src="/static/status/noimg.png" mode=""></image>
							<view class="name">
								{{it.goods_snap.goods_name}}
							</view>
						</view>
					</view>
					<view class="imgs" @click.stop="handlePreview(item.images_list)">
						<image :src="it" v-for="(it, i) in item.images_list" :key="i"></image>
					</view>
			    </view>
			</view>
			<view class="order" v-else> <!-- 销售进货 -->
			    <view :class="['order_item', showIndex === index ? 'active' : '']" 
				    v-for="(item, index) in expressData.order_list" :key="item.id"
					@click.stop="handleClick(item, index)">
			    	<view class="order_code">
			    		{{item.code}}
			    	</view>
					<view class="order_goods">
						<view class="order_goods_item" v-for="it in item.goods_list" :key="it.goods">
							<image v-if="it.goods_snap.goods_image" :src="it.goods_snap.goods_image" mode=""></image>
							<image v-else src="/static/status/noimg.png" mode=""></image>
							<view class="name">
								{{it.goods_snap.goods_name}}
							</view>
						</view>
					</view>
					<view class="imgs" @click.stop="handlePreview(item.images_list)">
						<image :src="it" v-for="(it, i) in item.images_list" :key="i"></image>
					</view>
			    </view>
			</view>
		</view>
	</view>
</template>

<script setup>
	const emit = defineEmits(['rightClick']);
	
	const props = defineProps({
	  expressData: {
	  	type: Object,
	  	default: {}
	  },
	  type: {
	  	type: Number,
	  	default: 0
	  }
	});
	
	const fileList3 = ref([])
	const show = ref(false)
	const showIndex = ref(-1)
	
	const handlePreview = ((arr) =>{
		uni.previewImage({
		    urls: arr
		})
	})
	
	const handleClose = (() =>{
		showIndex.value = -1
		emit('close')
	})
	
	const handleCommit = (() =>{
		if(props.expressData.order_code == ''){
			uni.$u.toast(`请选择${props.expressData.express_type == 1 ? '入库' : '出库'}单`);
			return
		}
		if(props.expressData.amount < 0){
			uni.$u.toast('物流费用需大于等于0');
			return
		}
		props.expressData.images_list = fileList3.value.map(item => item.url)
		fileList3.value = []
		emit('commit')
	})
	
	const uploadSuccess = ((item) =>{
		fileList3.value.push({
			url: item
		})
	})
	
	const uploadDelete = ((item) =>{
		fileList3.value.splice(item.index, 1)
	})
	
	const handleShow = (() =>{
		show.value = true
	})
	
	const handleClick = ((item, index) =>{
		if(index === showIndex.value){
			props.expressData.order_code = ''
			props.expressData.warehouse_entry_id = ''
			showIndex.value = -1
			return
		}
		props.expressData.order_code = item.code
		props.expressData.warehouse_entry_id = item.id
		showIndex.value = index
	})
	
	const handleChange = (() =>{
		props.expressData.order_code = ''
		props.expressData.warehouse_entry_id = ''
		showIndex.value = -1
	})
</script>

<style lang="scss" scoped>
    .box{
		padding: 0rpx 10rpx;
		width: 100%;
		.cell{
			max-height: 65vh;
			overflow-y: scroll;
			.pop_cell{
				padding: 15rpx 0rpx;
				display: flex;
				align-items: center;
				width: 100%;
				
				.cell_title{
					
				}
				
				.cell_content{
					display: flex;
					align-items: center;
					flex: 1;
					input{
						padding: 10rpx 20rpx;
						font-size: 26rpx;
						border-bottom: 1rpx solid #dddddd;
						flex: 1;
					}
					image{
						width: 50rpx;
						height: 50rpx;
					}
				}
			}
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
		}
		
		.right{
			position: fixed;
			top: 0;
			left: 0;
			display: flex;
			justify-content: flex-end;
			width: 100vw;
			height: 100vh;
			background-color: rgba(0, 0, 0, .4);
		}
		.order{
			padding: 50rpx 20rpx 20rpx;
			width: 70vw;
			height: 100vh;
			overflow-y: scroll;
			background-color: #fff;
			.order_item{
				margin-bottom: 15rpx;
				padding: 15rpx;
				border: 1rpx solid #dddddd;
				border-radius: 15rpx;
				.order_code{
					font-size: 28rpx;
					color: #333;
				}
				.order_goods{
					.order_goods_item{
						margin-top: 5rpx;
						padding: 10rpx;
						display: flex;
						align-items: center;
						border-radius: 10rpx;
						font-size: 24rpx;
						color: #666;
						image{
							margin-right: 15rpx;
							width: 60rpx;
							height: 60rpx;
						}
					}
				}
				.imgs{
					margin-top: 10rpx;
					display: flex;
					flex-wrap: wrap;
					image{
						margin-right: 10rpx;
						margin-bottom: 10rpx;
						width: 100rpx;
						height: 100rpx;
					}
				}
			}
			.active{
				background-color: #dafbf2;
				border: 1rpx solid #00a0ac;
			}
		}
	}
</style>
