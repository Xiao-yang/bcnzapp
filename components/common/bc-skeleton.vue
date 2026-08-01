<template>
    <view class='box'>
        <view class="content">
        	<view class="item" v-for="item in typeData">
        		<view class="menu" v-if="item === 'menu'">
        			<view class="menu_item" v-for="item in 10" :key="item">
        				<view class=""></view>
        			</view>
        		</view>
        		<view class="swiper" v-else-if="item === 'swiper'">
        			<view class=""></view>
        		</view>
        		<view class="icon" v-else-if="item === 'icon'">
        			<view class=""></view>
        		</view>
				<view class="line" v-else-if="item === 'line'">
					<view class=""></view>
				</view>
        		<view class="goods" v-else-if="item === 'goods'">
        			<view class="goods_item" v-for="item in 4" key="item">
        				<view class="img"></view>
        				<view class="info"></view>
        			</view>
        		</view>
        	</view>
        </view>
    </view>
</template>

<script setup>
	const props = defineProps({
		typeData: {
			type: Array,
			default: []
		}
	});
</script>

<style lang='scss' scoped>
    .box{
		.content{
			padding: 40rpx 30rpx;
			background-color: #f8f8f8;
			border-radius: 20rpx 20rpx 0rpx 0rpx;
			.menu{
				padding: 0rpx;
				display: flex;
				align-items: center;
				flex-wrap: wrap;
				.menu_item{
					margin-bottom: 30rpx;
					display: flex;
					align-items: center;
					justify-content: center;
					flex-shrink: 0;
					width: 20%;
					height: 110rpx;
					view{
						width: 80%;
						height: 100%;
						background-color: #efefef;
						border-radius: 10rpx;
						animation: bgColorAnimation 1s infinite alternate linear;
					}
				}
			}
			.swiper{
				padding: 0rpx 0rpx 20rpx;
				view{
					width: 100%;
					height: 280rpx;
					background-color: #efefef;
					border-radius: 15rpx;
					animation: bgColorAnimation 1s infinite alternate linear;
				}
			}
			.icon{
				padding: 0rpx 0rpx 20rpx;
				view{
					width: 100%;
					height: 150rpx;
					background-color: #efefef;
					border-radius: 15rpx;
					animation: bgColorAnimation 1s infinite alternate linear;
				}
			}
			.line{
				padding: 0rpx 0rpx 20rpx;
				view{
					width: 100%;
					height: 60rpx;
					background-color: #efefef;
					border-radius: 15rpx;
					animation: bgColorAnimation 1s infinite alternate linear;
				}
			}
			.goods{
				padding: 0rpx 0rpx 20rpx;
				display: flex;
				align-items: center;
				justify-content: space-between;
				flex-wrap: wrap;
				
				.goods_item{
					margin-bottom: 20rpx;
					background-color: #efefef;
					width: 48.5%;
					height: 450rpx;
					border-radius: 15rpx;
					animation: bgColorAnimation 1s infinite alternate linear;
					.img{
						width: 100%;
						height: 350rpx;
						border-bottom: 2rpx solid #f8f8f8;
					}
				}
			}
		}
		
		@keyframes bgColorAnimation {
		  0% {
		    background-color: #f1f2f4;
		  }
		  25% {
		    background-color: #eeeff0;
		  }
		  50% {
		    background-color: #e9e9e9;
		  }
		  75% {
		    background-color: #e6e6e6;
		  }
		  100% {
		    background-color: #e7e7e7;
		  }
		}
	}
</style>