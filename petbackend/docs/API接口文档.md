# 智能宠物管理系统 - 接口文档

## 基础信息

- **Base URL**: `http://localhost:8080`
- **Content-Type**: `application/json`
- **编码**: UTF-8

---

## 一、用户模块

### 1.1 用户登录
> POST `/user/login`

**请求体 (JSON)**:
```json
{
    "username": "admin",
    "password": "admin"
}
```

**成功响应**:
```json
{
    "code": 200,
    "msg": "登录成功",
    "data": {
        "id": 1,
        "username": "admin",
        "nickname": "管理员",
        "phone": "13800138000",
        "createTime": "2026-06-05T20:00:00"
    }
}
```

**失败响应**:
```json
{
    "code": 401,
    "msg": "账号或密码错误"
}
```

| 状态码 | 说明 |
|--------|------|
| 200 | 登录成功 |
| 401 | 用户名或密码错误 |

---

### 1.2 用户注册
> POST `/user/register`

**请求体**:
```json
{
    "username": "newuser",
    "password": "123456",
    "nickname": "新用户",
    "phone": "13800138001"
}
```

**成功响应**:
```json
{
    "code": 200,
    "msg": "注册成功"
}
```

**失败响应**:
```json
{
    "code": 500,
    "msg": "注册失败"
}
```

---

## 二、宠物档案模块

### 2.1 添加宠物
> POST `/pet/add`

**请求体**:
```json
{
    "userId": 1,
    "name": "小橘",
    "type": "猫",
    "age": 6,
    "sex": "公"
}
```

**响应**:
```json
{
    "code": 200,
    "msg": "宠物档案保存成功"
}
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| userId | Integer | 是 | 用户ID |
| name | String | 是 | 宠物名称 |
| type | String | 是 | 类型(猫/狗/兔子/其他) |
| age | Integer | 是 | 年龄(月) |
| sex | String | 是 | 性别(公/母/未知) |

---

### 2.2 获取宠物列表
> GET `/pet/list?userId=1`

**响应**:
```json
{
    "code": 200,
    "msg": "获取成功",
    "data": [
        {
            "id": 1,
            "userId": 1,
            "name": "小白",
            "type": "猫",
            "age": 12,
            "sex": "母",
            "avatar": null,
            "createTime": "2026-06-05T20:00:00"
        }
    ]
}
```

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| userId | Integer | 是 | 用户ID (Query参数) |

---

## 三、健康记录模块

### 3.1 添加健康记录
> POST `/record/health`

**请求体**:
```json
{
    "petId": 1,
    "content": "年度体检一切正常，体重4.5kg"
}
```

**响应**:
```json
{
    "code": 200,
    "msg": "健康记录已保存"
}
```

---

## 四、喂养提醒模块

### 4.1 设置喂养提醒
> POST `/record/feed`

**请求体**:
```json
{
    "petId": 1,
    "feedTime": "08:00",
    "food": "猫粮",
    "remark": "50g干粮"
}
```

**响应**:
```json
{
    "code": 200,
    "msg": "喂养提醒设置成功"
}
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| petId | Integer | 是 | 宠物ID |
| feedTime | String | 是 | 喂养时间(如08:00) |
| food | String | 是 | 食物名称 |
| remark | String | 否 | 备注 |

---

## 五、消费记账模块

### 5.1 添加消费记录
> POST `/record/cost`

**请求体**:
```json
{
    "userId": 1,
    "type": "食品",
    "money": 158.00
}
```

**响应**:
```json
{
    "code": 200,
    "msg": "消费记录已保存，金额：158.0元"
}
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| userId | Integer | 是 | 用户ID |
| type | String | 是 | 消费类型(食品/医疗/玩具/美容/其他) |
| money | Double | 是 | 金额(元) |

---

## 六、文件上传模块

### 6.1 上传图片
> POST `/upload/img`
> Content-Type: `multipart/form-data`

**请求参数 (form-data)**:

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| file | File | 是 | 图片文件 |

**成功响应**:
```json
{
    "code": 200,
    "msg": "上传成功",
    "url": "http://localhost:8080/uploads/a1b2c3d4.jpg"
}
```

**失败响应**:
```json
{
    "code": 400,
    "msg": "文件为空"
}
```

---

---

## 七、Dashboard 仪表盘

### 7.1 数据汇总
> GET `/dashboard?userId={userId}`

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| userId | Integer | 是 | 用户ID |

**成功响应**:
```json
{
    "code": 200,
    "msg": "获取成功",
    "data": {
        "petCount": 2,
        "petList": [{ "id": 1, "name": "小白", "type": "猫", ... }],
        "healthCount": 3,
        "feedCount": 4,
        "costCount": 5,
        "totalCost": "123.45",
        "recentCosts": [{ "id": 1, "type": "食品", "money": 50.0, ... }]
    }
}
```

---

## 八、列表查询接口（新增）

### 8.1 健康记录列表
> GET `/record/health/list?petId={petId}`

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| petId | Integer | 是 | 宠物ID |

### 8.2 喂养计划列表
> GET `/record/feed/list?petId={petId}`

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| petId | Integer | 是 | 宠物ID |

### 8.3 消费记录列表
> GET `/record/cost/list?userId={userId}`

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| userId | Integer | 是 | 用户ID |

### 8.4 消费记录列表（别名）
> GET `/bill/list?userId={userId}`

> 功能同 8.3，兼容前端 `/bill/list` 路径

**成功响应**（以上列表接口统一格式）:
```json
{
    "code": 200,
    "msg": "获取成功",
    "data": [
        { "id": 1, ... },
        { "id": 2, ... }
    ]
}
```

---

## 通用错误码

| 状态码 | 说明 |
|--------|------|
| 200 | 操作成功 |
| 400 | 请求参数错误 |
| 401 | 未授权/登录失败 |
| 500 | 服务器内部错误 |
