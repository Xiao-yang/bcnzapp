<template>
    <view class='box'>
        <view class="navBarBox"
        	:style="{ 
        		'paddingTop': statusBarHeight + 'px',
        	    'backgroundColor': bgColor, 
        		'height': (statusBarHeight + 44) + 'px' , 
        		'borderBottom': border ? `1rpx solid ${borderColor}` : ''}">
        	<view class="navBar">
        		<view class="back" :style="{opacity: showBack ? 1 : 0}">
					<slot name="back">
						<u-icon @click="goBack" v-show="showBack" name="arrow-left" :color="backColor"
							size="36rpx"></u-icon>
					</slot>
        		</view>
        		<view class="title" :style="{'color': titleColor}">{{title}} <text>{{text}}</text></view>
        		<view class="btn" :style="{'color': rightColor}">
					<slot name="btn">
						<view v-show="showRightBtn" @click="handleGo">{{rightBtn}}</view>
						<u-icon v-if="iconName" :name="iconName" color="#606266" size="45rpx" @click="handleGo"></u-icon>
					</slot>
        		</view>
        	</view>
        </view>
		<!-- 占位dom -->
		<view :style="{'paddingTop': statusBarHeight + 'px', 'height': (statusBarHeight + 44) + 'px'}">
		</view>
    </view>
</template>

<script setup>
	const emit = defineEmits(['rightClick']);
	const props = defineProps({
	  title: {
	  	type: String,
	  	default: ''
	  },
	  text: {
	  	type: String,
	  	default: ''
	  },
	  rightBtn: {
	  	type: String,
	  	default: ''
	  },
	  showBack: {
	  	type: Boolean,
	  	default: true
	  },
	  showRightBtn: {
	  	type: Boolean,
	  	default: true
	  },
	  rightColor: {
	  	type: String,
	  	default: ''
	  },
	  backColor: {
	  	type: String,
	  	default: '#92959b'
	  },
	  titleColor: {
	  	type: String,
	  	default: ''
	  },
	  bgColor: {
	  	type: String,
	  	default: '#fff'
	  },
	  iconName: {
	  	type: String,
	  	default: ''
	  },
	  border: {
	  	type: Boolean,
	  	default: true
	  },
	  borderColor:{
		  type: String,
		  default: '#f8f8f8'
	  }
	});
	
	const statusBarHeight = ref('')
	statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight']
	
	const goBack = (() =>{
		uni.navigateBack()
	})
	
	const handleGo = (() =>{
		emit('rightClick');
	})
</script>

<style lang='scss' scoped>
    .box {
    	.navBarBox {
    		position: fixed;
    		left: 0;
    		top: 0;
    		width: 100%;
    		display: flex;
    		background-color: #fff;
    		z-index: 999;
    
    		.navBar {
    			width: 100%;
    			padding: 0rpx 20rpx;
    			display: flex;
    			flex-direction: row;
    			justify-content: space-between;
    			align-items: center;
    
    			.back {
    				min-width: 100rpx;
    			}
    
    			.btn {
    				min-width: 100rpx;
    				font-size: 15px;
    				display: flex;
    				align-items: center;
    				justify-content: flex-end;
    			}
    
    			.title {
    				font-size: 17px;
					text-align: center;
    
    				text {
    					font-size: 13px;
    					font-weight: 400;
    				}
    			}
    		}
    	}
    
    	::v-deep .uicon-arrow-left {
    		font-size: 18px !important;
    	}
    }
</style>