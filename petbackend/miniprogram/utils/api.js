/**
 * 微信小程序 - API 请求封装
 * 直接对接 SpringBoot 后端所有接口
 */

// 后端地址（开发环境）
const BASE_URL = 'http://localhost:8080';

/**
 * 通用 POST 请求
 */
function apiPost(url, data) {
    return new Promise((resolve, reject) => {
        wx.request({
            url: BASE_URL + url,
            method: 'POST',
            header: { 'Content-Type': 'application/json' },
            data: data,
            success(res) {
                resolve(res.data);
            },
            fail(err) {
                reject(err);
            }
        });
    });
}

/**
 * 通用 GET 请求
 */
function apiGet(url) {
    return new Promise((resolve, reject) => {
        wx.request({
            url: BASE_URL + url,
            method: 'GET',
            success(res) {
                resolve(res.data);
            },
            fail(err) {
                reject(err);
            }
        });
    });
}

/**
 * 文件上传
 */
function apiUpload(filePath) {
    return new Promise((resolve, reject) => {
        wx.uploadFile({
            url: BASE_URL + '/upload/img',
            filePath: filePath,
            name: 'file',
            success(res) {
                resolve(JSON.parse(res.data));
            },
            fail(err) {
                reject(err);
            }
        });
    });
}

// ========== 1. 用户接口 ==========

/** 登录 */
function userLogin(username, password) {
    return apiPost('/user/login', { username, password });
}

/** 注册 */
function userRegister(username, password, nickname, phone) {
    return apiPost('/user/register', { username, password, nickname, phone });
}

// ========== 2. 宠物接口 ==========

/** 添加宠物 */
function addPet(userId, name, type, age, sex) {
    return apiPost('/pet/add', { userId, name, type, age, sex });
}

/** 获取宠物列表 */
function getPetList(userId) {
    return apiGet('/pet/list?userId=' + userId);
}

// ========== 3. 健康记录接口 ==========

/** 添加健康记录 */
function addHealthRecord(petId, content) {
    return apiPost('/record/health', { petId, content });
}

// ========== 4. 喂养提醒接口 ==========

/** 设置喂养提醒 */
function addFeedPlan(petId, feedTime, food, remark) {
    return apiPost('/record/feed', { petId, feedTime, food, remark });
}

// ========== 5. 消费记账接口 ==========

/** 添加消费记录 */
function addCostRecord(userId, type, money) {
    return apiPost('/record/cost', { userId, type, money });
}

// ========== 6. 文件上传接口 ==========

/** 上传图片 */
function uploadImage(filePath) {
    return apiUpload(filePath);
}

module.exports = {
    userLogin,
    userRegister,
    addPet,
    getPetList,
    addHealthRecord,
    addFeedPlan,
    addCostRecord,
    uploadImage
};
