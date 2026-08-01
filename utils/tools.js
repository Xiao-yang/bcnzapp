export const toast = ((title = "", icon = 'none', duration = 2000) => {
	uni.showToast({
		title,
		icon,
		duration
	})
})

// 消息时间格式话
export const messageTime = ((dateString) => {
	const now = new Date();
	const date = new Date(dateString);

	const nowYear = now.getFullYear();
	const nowMonth = now.getMonth();
	const nowDate = now.getDate();

	const dateYear = date.getFullYear();
	const dateMonth = date.getMonth();
	const dateDate = date.getDate();

	const isSameYear = nowYear === dateYear;
	const isSameMonth = nowMonth === dateMonth;
	const isSameDate = nowDate === dateDate;

	const timeString = date.toTimeString().substr(0, 5); // HH:mm

	if (isSameYear && isSameMonth && isSameDate) {
		return timeString; // 今天内的消息
	}

	const yesterday = new Date(now);
	yesterday.setDate(nowDate - 1);
	const isYesterday = dateYear === yesterday.getFullYear() && dateMonth === yesterday.getMonth() &&
		dateDate === yesterday.getDate();

	if (isYesterday) {
		return `昨天 ${timeString}`; // 昨天的消息
	}

	const dayBeforeYesterday = new Date(now);
	dayBeforeYesterday.setDate(nowDate - 2);
	const isDayBeforeYesterday = dateYear === dayBeforeYesterday.getFullYear() && dateMonth ===
		dayBeforeYesterday.getMonth() && dateDate === dayBeforeYesterday.getDate();

	if (isDayBeforeYesterday) {
		return `${dateYear % 100}/${dateMonth + 1}/${dateDate}`; // 前天的消息
	}

	if (isSameYear) {
		return `${dateYear % 100}/${dateMonth + 1}/${dateDate}`; // 今年内的消息
	}

	return `${dateYear % 100}/${dateMonth + 1}/${dateDate}`; // 不同年份的消息
})

// 处理时间
export const timeSlotChange = ((val) => {
	let startTime = ''
	let endTime = ''
	let now = new Date(); //当前日期 
	var nowDayOfWeek = now.getDay(); //今天本周的第几天
	var nowDay = now.getDate(); //当前日
	let nowMonth = now.getMonth(); //当前月 
	let nowYear = now.getFullYear(); //当前年 
	let jd = Math.ceil((nowMonth + 1) / 3);
	if(val === '本周'){
		startTime = new Date(nowYear, nowMonth, nowDay - nowDayOfWeek)
		endTime = new Date(nowYear, nowMonth, nowDay + (6 - nowDayOfWeek))
	}else if(val === '本月'){
		startTime = new Date(nowYear, nowMonth, 1)
		endTime = new Date(nowYear, nowMonth + 1, 0)
	}else if(val === '上月'){
		startTime = new Date(nowYear, nowMonth - 1, 1)
		endTime = new Date(nowYear, nowMonth, 0)
	}else if(val === '本季度'){
		startTime = new Date(nowYear, (jd - 1) * 3, 1)
		endTime = new Date(nowYear, jd * 3, 0)
	}else if(val === '本年'){
		startTime = new Date(nowYear, 0, 1)
		endTime = new Date(nowYear, 11, 31)
	}
	return getTime(startTime) + getTime(endTime)
})

export const getTime = ((time) => {
	let date = new Date(time)
	let Y = date.getFullYear() + '-'
	let M = (date.getMonth() + 1 < 10 ? '0' + (date.getMonth() + 1) : date.getMonth() + 1) + '-'
	let D = (date.getDate() < 10 ? '0' + date.getDate() : date.getDate()) + ' '
	let h = (date.getHours() < 10 ? '0' + date.getHours() : date.getHours()) + ':'
	let m = (date.getMinutes() < 10 ? '0' + date.getMinutes() : date.getMinutes()) + ':'
	let s = (date.getSeconds() < 10 ? '0' + date.getSeconds() : date.getSeconds())
	return Y + M + D
})

export const getTimes = ((time) =>{
	let date = new Date(time)
	let Y = date.getFullYear() + '-'
	let M = (date.getMonth() + 1 < 10 ? '0' + (date.getMonth() + 1) : date.getMonth() + 1) + '-'
	let D = (date.getDate() < 10 ? '0' + date.getDate() : date.getDate())
	let h = (date.getHours() < 10 ? '0' + date.getHours() : date.getHours()) + ':'
	let m = (date.getMinutes() < 10 ? '0' + date.getMinutes() : date.getMinutes()) + ':'
	let s = (date.getSeconds() < 10 ? '0' + date.getSeconds() : date.getSeconds())
	return Y + M + D
})

export const handleUnitConversion = ((num, scale) =>{
	// 判断scale是否存在
	if(!scale) return ''
	// 将num/scale个数转换成件数，并且取余，但整除的情况下不取余
	const result = num / scale;
	return Number.isInteger(result) ? result : parseFloat(result.toFixed(2));
})

export const goodsSpec = ((data, num = 0) =>{
	let text = ''
	// 检查 是否包含 "/"
	if (data && data.includes('/')) {
		// 使用 split 方法切割字符串
		text = data.split('/')[num]
	} else {
		text = data || ''
	}
	return text
})

export const goodsUnitStock = ((data, goods_stock) =>{
	// 获取 goods_stock，优先从 data.goods_stock 中获取，如果没有则从 data.goods.goods_stock 中获取
	let goodsStock = data.goods_stock || (data.goods && data.goods.goods_stock)
	if (!isNaN(goods_stock) || goods_stock == undefined) {
	  // 如果传了就用传进来的
	  goodsStock = goods_stock
	}
	
	let goodsUnitScale = data.goods_unit_scale || (data.goods && data.goods.goods_unit_scale)
	let goodsUnitName = data.goods_unit_name || (data.goods && data.goods.goods_unit_name)
	if (goodsStock && goodsUnitScale && goodsUnitName) {
	  // 确保 `goods_stock` 和 `goods_unit_scale` 是有效的数字
	  const stock = Number(goodsStock)
	  const unitScale = Number(goodsUnitScale)
	
	  // 计算完整单位数
	  const fullUnits = parseInt(stock / unitScale) || 0
	
	  // 计算剩余部分
	  const remainingStock = stock % unitScale
	
	  // 获取单位名称（如果有的话）
	  const unitName = goodsUnitName ? goodsUnitName.slice(goodsUnitName.indexOf('/') + 1) : ''
	
	  // 格式化字符串 拼接剩余部分
	  let formattedString = `(${fullUnits}${(unitScale || unitScale === 0) ? '件' : ''}/${remainingStock || '0'}${unitName})`
	
	  return formattedString
	}
})

// 防抖函数
export const debounce = ((func, wait) => {
	let timeout;
	return function() {
		const context = this;
		const args = arguments;
		clearTimeout(timeout);
		timeout = setTimeout(() => {
			func.apply(context, args);
		}, wait);
	};
})

// -节流
export const throttle = ((func, limit) => {
	let lastFunc;
	let lastRan;
	return function() {
		const context = this;
		const args = arguments;
		if (!lastRan) {
			func.apply(context, args);
			lastRan = Date.now();
		} else {
			clearTimeout(lastFunc);
			lastFunc = setTimeout(function() {
				if ((Date.now() - lastRan) >= limit) {
					func.apply(context, args);
					lastRan = Date.now();
				}
			}, limit - (Date.now() - lastRan));
		}
	};
})

// 处理图片路径1
export const handleImgUrl = ((url) =>{
	if(!url) return url
	let newUrl = ''
	if(url.indexOf('https://static.suzi.com.cn') !== -1){
		if(url.indexOf('?x-image-process=style/gnsl') !== -1){
			newUrl = url
		}else{
			newUrl = url + '?x-image-process=style/gnsl'
		}
	}else{
		newUrl = url
	}
	return newUrl
})

// 处理图片路径2
export const handleDetailImgUrl = ((url) =>{
	if(!url) return url
	let newUrl = ''
	if(url.indexOf('https://static.suzi.com.cn') !== -1){
		if(url.indexOf('?x-image-process=style/gnsl8') !== -1){
			newUrl = url
		}else{
			newUrl = url + '?x-image-process=style/gnsl8'
		}
	}else{
		newUrl = url
	}
	return newUrl
})

// 处理url路径，获取参数
export const getUrlParam = ((url, param) =>{
	const regex = new RegExp(`[?&]${param}=([^&#]*)`, 'i');
    const results = regex.exec(url);
    return results ? decodeURIComponent(results[1]) : null;
})

// 处理时间格式 例：2024-09-01 00:00:00转2024.9.1
export const editTime = ((dateString) =>{
	const date = new Date(dateString);
	const year = date.getFullYear();
	const month = date.getMonth() + 1; // 月份从 0 开始，需要加 1
	const day = date.getDate();
	return `${year}.${month}.${day}`;
})

// 页面按钮权限校验
export const pageSkipCheck = ((pageId, type, tip, pageUrl, data) =>{
	const permissionList = uni.getStorageSync('userData') ? JSON.parse(uni.getStorageSync('userData')).permissionList : ''
	const isEmployee = uni.getStorageSync('userData') ? JSON.parse(uni.getStorageSync('userData')).isEmployee : ''
	let Data = data ? data : ''
	// 判断是否为员工登录,非员工登录无需判断权限
	if(isEmployee){
		if(permissionList && permissionList.length > 0){
			let limits = permissionList.find(item => item.name === pageId)
			if(limits && limits.has_permission){
				// 判断是页面权限还是按钮权限
				if(type === 'page'){
					uni.navigateTo({
						url: pageUrl + Data
					})
				}else if(type === 'btn'){
				    return true
			    }
			}else{
				uni.$u.toast(`暂无${tip}权限，请联系管理员`);
				if(type === 'btn'){
					return false
				}
			}
		}else{
			uni.$u.toast(`暂无${tip}权限，请联系管理员`);
			if(type === 'btn'){
				return false
			}
		}
	}else{
		if(type === 'page'){
			uni.navigateTo({
				url: pageUrl + Data
			})
		}else if(type === 'btn'){
			return true
		}
	}
})

// 手机号校验
export const validateMobilePhone = ((phone) => {
	// 最新手机号段正则（2023年更新）
	const reg = /^(?:(?:\+|00)86)?1(?:3\d|4[5-9]|5[0-35-9]|6[2567]|7[0-8]|8\d|9[0-35-9])\d{8}$/;
	return reg.test(phone);
})

// 固话校验
export const validateFixedPhone = ((tel) => {
	// 修正后的正则表达式
	const reg = /^(?:\d{3}-\d{8}|\d{4}-\d{7,8})(?:-\d{1,6})?$/;
	return reg.test(tel);
})

// 手机号及固话混合校验
export const validateAllPhone = ((phone) => {
	return validateMobilePhone(phone) || validateFixedPhone(phone);
})

export const formats = ((dat, type) => {
	//获取年月日，时间
	var year = dat.getFullYear();
	var mon = (dat.getMonth() + 1) < 10 ? "0" + (dat.getMonth() + 1) : dat.getMonth() + 1;
	var data = dat.getDate() < 10 ? "0" + (dat.getDate()) : dat.getDate();
	var hour = dat.getHours() < 10 ? "0" + (dat.getHours()) : dat.getHours();
	var min = dat.getMinutes() < 10 ? "0" + (dat.getMinutes()) : dat.getMinutes();
	var seon = dat.getSeconds() < 10 ? "0" + (dat.getSeconds()) : dat.getSeconds();
	if (type) {
		var newDate = year + "-" + mon + "-" + data + ' ' + hour + ":" + min + ":" + seon;
	} else {
		var newDate = year + "-" + mon + "-" + data;
	}
	return newDate;
})

export const removeSeparators = ((str) => {
	if (!str || typeof str !== 'string') {
		return str || '';
	}

	// 分别处理不同类型的字符
	return str
		.replace(/[·•‧・﹒．]/g, '') // 各种点号
		.replace(/[-\—]/g, '') // 连字符和破折号
		.replace(/[\s　]/g, '') // 空格（全角和半角）
		.replace(/[_\|~]/g, ''); // 其他分隔符
})