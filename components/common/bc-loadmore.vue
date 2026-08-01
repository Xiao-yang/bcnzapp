<template>
    <view class='box' :style="{color: color, backgroundColor: bgColor, background: bgColor}">
		<view v-if="status === 'error'" @click="load" style="font-size: 26rpx;">
			{{loadText ? (loadText.error || errorText) : errorText}}
		</view>
		<view v-else-if="status === 'empty'" style="font-size: 26rpx;" class="empty">
			<image src="/static/status/list-null.png" mode="widthFix"></image>
			{{loadText.empty || '暂无数据'}}
		</view>
		<view v-else-if="status === 'noCompany'" style="font-size: 26rpx;" class="empty">
			<image src="/static/status/list-null.png" mode="widthFix"></image>
			请点击右上角扫一扫加入新公司
		</view>
		<view v-else-if="status === 'loading'" class="bc-color-theme bc-f-w-800">
			<up-loading-icon duration="600" mode="circle" size="36rpx" :color="iconColor"></up-loading-icon>
		</view>
		<up-loadmore v-else :status="status" :color="color" size="36rpx"/>
    </view>
</template>

<script setup>
	const emit = defineEmits(['load']);
	const props = defineProps({
	  status: {
	  	type: String,
	  	required: true,
	  	validator: function(value) {
	  		return ['loadmore', 'loading', 'nomore', 'error', 'empty'].indexOf(value) !== -1
	  	}
	  },
	  loadText: {
	  	type: Object,
	  	default: () => {
	  		return {
	  			loadmore: '加载更多',
	  			loading: '正在加载...',
	  			nomore: '没有更多了',
				error: '获取失败，点击重新获取',
				empty: '暂无数据'
	  		}
	  	}
	  },
	  color: {
	  	type: String,
	  	default: '#606266'
	  },
	  iconColor: {
	  	type: String,
	  	default: '#00a0ac'
	  },
	  bgColor: {
	  	type: String,
	  	default: '#fff'
	  }
	});
	const errorText = ref("获取失败，点击重新获取")
	
	const load = (() =>{
		emit('load')
	})
</script>

<style lang='scss' scoped>
    .box{
		min-height: 120rpx;
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		position: relative;
		.empty{
			padding: 120rpx 0rpx;
			display: flex;
			align-items: center;
			flex-direction: column;
			image{
				width: 400rpx;
			}
		}
	}
	::v-deep .u-loadmore__content__text{
		font-size: 26rpx !important;
		line-height: 32rpx !important;
	}
</style>