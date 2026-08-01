<template>
    <view class='box'>
        <bc-title title="商品图片编辑" :border="false" rightBtn="历史记录" @rightClick="handleHistory"></bc-title>
		<view class="img">
			<view class="canvas">
				<canvas style="width: 250px;height: 250px;" canvas-id="myCanvas" id="myCanvas"></canvas>
			</view>
		</view>
		<view class="other">
			<view class="item">
				<view>品牌：</view>
				<view>
					<input type="text" maxlength="10" v-model="imgBrand" @blur="handleChange(1)"/>
					<view class="tip">最多输入10个字</view>
				</view>
			</view>
			<view class="item">
				<view>名称：</view>
				<view>
					<input type="text" maxlength="18" v-model="imgName" @blur="handleChange(2)"/>
					<view class="tip">最多输入18个字</view>
				</view>
			</view>
			<view class="item">
				<view>规格：</view>
				<view>
					<input type="text" maxlength="12" v-model="imgUtil" @blur="handleChange(3)"/>
					<view class="tip">最多输入12个字</view>
				</view>
			</view>
			<view class="item">
				<view>图片：</view>
				<view>
					<view class="item_btn">
						<view @click="selectFile" :style="{backgroundColor: imgInfo.imgUrl ? '#f9ae3d' : '#3c9cff'}">{{imgInfo.imgUrl ? '更换' : '选择'}}图片</view>
					</view>
					<view>
						<view class="tip">商品图片缩放</view>
						<view>
							<up-slider activeColor="#3c9cff" v-model="imgScale" min="0.1" max="1.5" step="0.1" @change="handleSliderChange"></up-slider>
						</view>
						<view class="tip">商品图片旋转</view>
						<view>
							<up-slider activeColor="#3c9cff" v-model="imgRotate" min="0" max="360" step="1" @change="handleSliderChange"></up-slider>
						</view>
					</view>
				</view>
			</view>
		</view>
		<view class="btn">
			<!-- <view>预览</view> -->
			<view @click="handleCommit">完成</view>
		</view>
		<t-cropper
		    mode="free"
		    :imageUrl="imageUrl"
		    :width="500"
		    :height="500"
		    :radius="0"
		    :delay="150"
		    @cancel="onCancel"
		    @confirm="onConfirm"
		></t-cropper>
    </view>
</template>

<script setup>
    import config from "@/config/config.js"
	import { aliVerify } from '@/api/utils.js'
    const statusBarHeight = ref('')
	const imgBrand = ref('')
	const imgName = ref('')
	const imgUtil = ref('')
	const imgInfo = ref({
		imgUrl: '',
		imgWidth: '',
		imgHeight: ''
	})
	const imageUrl = ref('')
	const imgScale = ref(1)
	const imgRotate = ref(0)
	const timer = ref(null)
	
	let ctx = null
	onLoad(() =>{
		ctx = uni.createCanvasContext('myCanvas')
		nextTick(() =>{
			handleDrawImg()
			const pages = getCurrentPages();  // 无需import
			const page = pages[pages.length - 1];
			const eventChannel = page.getOpenerEventChannel();
			eventChannel.on('editGoodsInfo', (data) => {
				let res = data.data
				imgBrand.value = res.goods_brand ? res.goods_brand : ''
				imgName.value = res.goods_name ? res.goods_name : ''
				imgUtil.value = res.goods_unit ? (res.goods_unit + (res.goods_unit_name && res.goods_unit_name.length > 2 ? res.goods_unit_name.slice(0,res.goods_unit_name.indexOf('/')) : '') + '*' + (res.goods_unit_scale + (res.goods_spec && res.goods_spec.length > 2 ? res.goods_spec.slice(0,res.goods_spec.indexOf('/')) : ''))) : ''
				handleDraw()
			})
		})
	})
	
	const handleCommit = (() =>{
		if(imgBrand.value === ''){
			uni.$u.toast('请填写商品品牌')
			return
		}
		if(imgName.value === ''){
			uni.$u.toast('请填写商品名称')
			return
		}
		if(imgUtil.value === ''){
			uni.$u.toast('请填写商品规格')
			return
		}
		if(imgInfo.value.imgUrl === ''){
			uni.$u.toast('请上传商品图片')
			return
		}
		uni.showLoading({
			title: '处理中',
			mask: true
		});
		uni.canvasToTempFilePath({
		    x: 0,
		    y: 0,
		    width: 250,
		    height: 250,
		    destWidth: 500,
		    destHeight: 500,
			quality: 1,
		    canvasId: 'myCanvas',
		    success: function(res) {
				uni.uploadFile({
					url: config.appUrl + '/api/upload_file/', // 仅为示例，非真实的接口地址
					filePath: res.tempFilePath,
					name: "file",
					success: (res) => {
						const data = JSON.parse(res.data);
						aliVerify({
							user_id: 0,
							text: "",
							img_url: data.data.image_url,
							requests_type: 1
						}).then(res =>{
							// 记录最近一次的编辑
							const imgEditInfo = {
								imgBrand: imgBrand.value,
								imgName: imgName.value,
								imgUtil: imgUtil.value,
								imgInfo: {
									imgUrl: imgInfo.value.imgUrl,
									imgWidth: imgInfo.value.imgWidth,
									imgHeight: imgInfo.value.imgHeight
								},
								imgScale: imgScale.value,
								imgRotate: imgRotate.value
							}
							uni.setStorageSync('imgEditInfo', imgEditInfo)
							// 将编辑好的图片回传
							uni.navigateBack({
								delta:1,
								success: () => {
									uni.$emit('editImage', data.data.image_url)
								}
							})
						}).catch(err =>{
							uni.$u.toast(err.msg);
						}).finally(() =>{
				        	uni.hideLoading();
				        })
					},
					fail: (err) => {
						uni.hideLoading();
						uni.$u.toast('上传失败，请重试')
					}
				});
		    },
			fail: (err) => {
				uni.hideLoading();
				uni.$u.toast('图片生成失败，请重试')
			}
		})
	})
	
	const handleHistory = (() =>{
		if(!uni.getStorageSync('imgEditInfo')){
			uni.$u.toast('未找到历史编辑记录')
			return
		}
		const imgEditInfo = uni.getStorageSync('imgEditInfo')
		imgBrand.value = imgEditInfo.imgBrand
		imgName.value = imgEditInfo.imgName
		imgUtil.value = imgEditInfo.imgUtil
		imgInfo.value.imgUrl = imgEditInfo.imgInfo.imgUrl
		imgInfo.value.imgWidth = imgEditInfo.imgInfo.imgWidth
		imgInfo.value.imgHeight = imgEditInfo.imgInfo.imgHeight
		imgScale.value = imgEditInfo.imgScale
		imgRotate.value = imgEditInfo.imgRotate 
		handleDraw()
	})
	
	const compressImage = (() =>{
		uni.chooseImage({
		    count: 1,
		    sizeType: "original",
		    success: (res) => {
		        //  示例：防止大图片文件的Image无法直接临时路径显示图片
		        uni.showLoading({
		          title: "处理中...",
		          mask: true,
		        });
		        // 使用uni.compressImage压缩图片
		        uni.compressImage({
		            src: res.tempFilePaths[0],
		            quality: 80, // 压缩质量
		            success: (compressRes) => {
		              imageUrl.value = compressRes.tempFilePath;
		            },
		            fail: (err) => {
		              console.error("图片压缩失败：", err);
		            },
		            complete: () => {
		              uni.hideLoading(); // 关闭loading
		            }
		        });
		    },
		});
	})
	
	const defaultCompressImage = (() =>{
		uni.chooseImage({
		    count: 1,
		    sizeType: "compressed",
		    success: (res) => {
		        imageUrl.value = res.tempFilePaths[0];
		    }
		});
	})
	
	const selectFile = (() =>{
		defaultCompressImage();
	})
	
	const onCancel = (() =>{
		imageUrl.value = "";
	})
	
	const onConfirm = ((item) =>{
		imageUrl.value = "";
		nextTick(() =>{
			uni.showLoading({
				title: '上传中',
				mask: true
			});
			uni.uploadFile({
				url: config.appUrl + '/api/upload_file/', // 仅为示例，非真实的接口地址
				filePath: item.tempFilePath,
				name: "file",
				success: (res) => {
					const data = JSON.parse(res.data);
					aliVerify({
						user_id: 0,
						text: "",
						img_url: data.data.image_url,
						requests_type: 1
					}).then(res =>{
						// 获取图片尺寸大小信息
						uni.getImageInfo({
						    src: item.tempFilePath,
						    success: (infoRes) => {
								uni.hideLoading();
								imgInfo.value.imgWidth = infoRes.width
								imgInfo.value.imgHeight = infoRes.height
								imgInfo.value.imgUrl = data.data.image_url
								handleDraw()
						    },
						    fail: (err) => {
								uni.hideLoading();
						        console.error('获取图片信息失败:', err)
						    }
						})
					}).catch(err =>{
						uni.hideLoading();
						uni.$u.toast(err.msg);
					})
				},
				fail: (err) => {
					uni.hideLoading();
					uni.$u.toast('上传失败，请重试')
				}
			});
		})
	})
	
	const handleDrawImg = (() =>{
		ctx.clearRect(0, 0, 250, 250)
		ctx.setFillStyle('#ffffff')
		ctx.fillRect(0, 0, 250, 250)
		ctx.drawImage('/static/icon/img-bg.png', 0, 187, 250, 63)
		ctx.drawImage('/static/icon/img-bg1.png', 60, 15, 130, 30)
		ctx.setFillStyle('#ff441f')
		ctx.fillRect(0, 0, 5, 250)
		ctx.fillRect(0, 0, 250, 5)
		ctx.fillRect(245, 0, 5, 250)
		ctx.draw()
	})
	
	const handleChange = ((index) =>{
		handleDraw()
	})
	
	const handleSliderChange = ((e) =>{
		handleDraw()
	})
	
	const handleDraw = (() =>{
		ctx.clearRect(0, 0, 250, 250)
		ctx.setFillStyle('#ffffff')
		ctx.fillRect(0, 0, 250, 250)
		// 绘制图片
		if(imgInfo.value.imgUrl){
			// 2. 计算缩放比例（适应画布）
			const scale = Math.min(250 / imgInfo.value.imgWidth, 250 / imgInfo.value.imgHeight) * imgScale.value
			// 3. 计算缩放后尺寸
			const scaledWidth = imgInfo.value.imgWidth * scale
			const scaledHeight = imgInfo.value.imgHeight * scale
			// 4. 计算居中位置
			const x = (250 - scaledWidth) / 2
			const y = (250 - scaledHeight) / 2
			// 5. 绘制
			ctx.save()
			ctx.translate(125,125)
			ctx.rotate(imgRotate.value * Math.PI / 180)
			ctx.drawImage(imgInfo.value.imgUrl, -scaledWidth/2, -scaledHeight/2, scaledWidth, scaledHeight)
			ctx.restore()
		}
		// 绘制背景
		ctx.drawImage('/static/icon/img-bg.png', 0, 187, 250, 63)
		ctx.drawImage('/static/icon/img-bg1.png', 60, 15, 130, 30)
		ctx.setFillStyle('#ff441f')
		ctx.fillRect(0, 0, 5, 250)
		ctx.fillRect(0, 0, 250, 5)
		ctx.fillRect(245, 0, 5, 250)
		// 绘制品牌
		ctx.setFontSize(20)
		ctx.setFillStyle('#000')
		ctx.setTextAlign('center')
		// ctx.setStrokeStyle('#000')
		// ctx.setLineWidth(1)
		ctx.strokeText(imgBrand.value, 125, 40)
		ctx.fillText(imgBrand.value, 125, 40)
		// 绘制名称
		ctx.setFontSize(14)
		ctx.setFillStyle('#000')
		ctx.setTextAlign('left')
		// ctx.setStrokeStyle('#000')
		// ctx.setLineWidth(1)
		if(imgName.value && imgName.value.length > 9){
			ctx.strokeText(imgName.value.substring(0,9), 15, 220)
			ctx.fillText(imgName.value.substring(0,9), 15, 220)
			ctx.strokeText(imgName.value.substring(9,18), 15, 235)
			ctx.fillText(imgName.value.substring(9,18), 15, 235)
		}else{
			ctx.strokeText(imgName.value, 15, 228)
			ctx.fillText(imgName.value, 15, 228)
		}
		// 绘制规格
		ctx.setFontSize(14)
		ctx.setFillStyle('#fff')
		ctx.setTextAlign('center')
		ctx.setStrokeStyle('#fff')
		ctx.setLineWidth(1)  
		ctx.strokeText(imgUtil.value, 200, 235)
		ctx.fillText(imgUtil.value, 200, 235)
		
		ctx.draw();
	})
</script>

<style lang='scss' scoped>
    .box{
		font-size: 28rpx;
		.img{
			position: relative;
			width: 100%;
			height: 280px;
			background-color: rgba(60, 156, 255, .2);
			.canvas{
				position: absolute;
				left: 50%;
				top: 50%;
				transform: translate(-50%, -50%);
				width: 250px;
				height: 250px;
				background-color: #fff;
			}
		}
		.other{
			padding: 20rpx 30rpx 200rpx 20rpx;
			height: calc(100vh - 360px);
			overflow-y: scroll;
			.item{
				padding: 10rpx 10rpx;
				display: flex;
				
				view:nth-child(1){
					color: #333;
				}
				
				view:nth-child(2){
					flex: 1;
					input{
						padding: 5rpx 20rpx;
						font-size: 28rpx;
						border-bottom: 1rpx solid #d8d8d8;
					}
					.tip{
						padding: 5rpx 0rpx;
						font-size: 22rpx;
						color: #666;
					}
					.item_btn{
						view{
							padding: 8rpx 25rpx;
							display: inline-block;
							font-size: 24rpx;
							background-color: #3c9cff;
							color: #fff;
							border-radius: 5rpx;
						}
					}
				}
			}
		}
		.btn{
			padding: 20rpx 20rpx 30rpx;
			position: fixed;
			left: 0;
			bottom: 0;
			display: flex;
			align-items: center;
			width: 100%;
			background-color: #fff;
			z-index: 9;
			border-top: 1rpx solid #ebebeb;
			
			view{
				padding: 20rpx 40rpx;
				width: 100%;
				border-radius: 50rpx;
				text-align: center;
				color: #fff;
				background-color: #3c9cff;
			}
			/* view:nth-child(1){
				margin-right: 20rpx;
				width: 25%;
				background-color: #f9ae3d;
			}
			view:nth-child(2){
				background-color: #3c9cff;
				flex: 1;
			} */
		}
	}
</style>