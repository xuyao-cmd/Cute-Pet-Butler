# 后端 Controller 代码（复制到 IDEA）

---

## 1. HomeController.java

```java
package com.pet.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/home")
public class HomeController {

    @Autowired
    private JdbcTemplate jdbc;

    // 首页待办统计
    @GetMapping("/todo/count")
    public Object todoCount(@RequestParam String openid) {
        Map<String, Object> data = new HashMap<>();

        // 待办总数
        Integer total = jdbc.queryForObject(
            "SELECT COUNT(*) FROM pet_remind WHERE user_openid=? AND status=0 AND remind_date <= CURDATE()",
            Integer.class, openid);
        data.put("total", total != null ? total : 0);

        // 今日待办
        Integer today = jdbc.queryForObject(
            "SELECT COUNT(*) FROM pet_remind WHERE user_openid=? AND status=0 AND remind_date = CURDATE()",
            Integer.class, openid);
        data.put("today", today != null ? today : 0);

        // 过期未完成
        Integer overdue = jdbc.queryForObject(
            "SELECT COUNT(*) FROM pet_remind WHERE user_openid=? AND status=0 AND remind_date < CURDATE()",
            Integer.class, openid);
        data.put("overdue", overdue != null ? overdue : 0);

        // 各类型待办
        List<Map<String, Object>> byType = jdbc.queryForList(
            "SELECT remind_type, COUNT(*) cnt FROM pet_remind WHERE user_openid=? AND status=0 GROUP BY remind_type",
            openid);
        data.put("byType", byType);

        return data;
    }

    // 首页精简宠物列表
    @GetMapping("/pet/list/home")
    public Object petListHome(@RequestParam String openid) {
        List<Map<String, Object>> list = jdbc.queryForList(
            "SELECT id, name, type, breed, avatar, birthday, status " +
            "FROM pet_info WHERE user_openid=? AND status=0 LIMIT 5", openid);
        return Map.of("list", list);
    }

    // 本月收支汇总
    @GetMapping("/finance/sum/month")
    public Object financeSumMonth(@RequestParam String openid) {
        String month = new java.text.SimpleDateFormat("yyyy-MM").format(new Date());
        List<Map<String, Object>> rows = jdbc.queryForList(
            "SELECT record_type, SUM(money) total FROM finance_record " +
            "WHERE user_openid=? AND LEFT(record_date,7)=? GROUP BY record_type",
            openid, month);

        Map<String, Object> result = new HashMap<>();
        double income = 0, expense = 0;
        for (Map<String, Object> row : rows) {
            int type = (int) row.get("record_type");
            double total = ((Number) row.get("total")).doubleValue();
            if (type == 1) income = total;
            else expense = total;
        }
        result.put("income", income);
        result.put("out", expense);
        result.put("net", income - expense);
        result.put("month", month);
        return result;
    }
}
```

---

## 2. PetController.java

```java
package com.pet.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.web.bind.annotation.*;
import java.sql.*;
import java.util.*;

@RestController
@RequestMapping("/pet")
public class PetController {

    @Autowired
    private JdbcTemplate jdbc;

    // 获取宠物列表（支持状态筛选）
    @GetMapping("/list")
    public Object list(@RequestParam String openid,
                       @RequestParam(defaultValue = "0") Integer status) {
        List<Map<String, Object>> list = jdbc.queryForList(
            "SELECT id, name, type, breed, color, gender, sterilize, " +
            "birthday, avatar, status, create_time " +
            "FROM pet_info WHERE user_openid=? AND status=? ORDER BY create_time DESC",
            openid, status);
        return Map.of("list", list);  // 包裹在 { list: [...] } 中，与前端一致
    }

    // 获取所有在档宠物（下拉选择用）
    @GetMapping("/list/active")
    public Object listActive(@RequestParam String openid) {
        List<Map<String, Object>> list = jdbc.queryForList(
            "SELECT id, name, type, breed, avatar FROM pet_info WHERE user_openid=? AND status=0",
            openid);
        return Map.of("list", list);  // 包裹在 { list: [...] } 中
    }

    // 宠物详情
    @GetMapping("/detail")
    public Object detail(@RequestParam Integer id) {
        return jdbc.queryForMap(
            "SELECT * FROM pet_info WHERE id=?", id);
    }

    // 新增宠物
    @PostMapping("/add")
    public Object add(@RequestBody Map<String, Object> data) {
        String sql = "INSERT INTO pet_info(user_openid,name,type,breed,color,gender,sterilize,birthday,avatar) " +
                     "VALUES(?,?,?,?,?,?,?,?,?)";
        KeyHolder kh = new GeneratedKeyHolder();
        jdbc.update(con -> {
            PreparedStatement ps = con.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, (String) data.get("userOpenid"));
            ps.setString(2, (String) data.get("name"));
            ps.setString(3, (String) data.get("type"));
            ps.setString(4, (String) data.get("breed"));
            ps.setString(5, (String) data.get("color"));
            ps.setString(6, (String) data.get("gender"));
            ps.setObject(7, data.get("sterilize"));
            ps.setString(8, (String) data.get("birthday"));
            ps.setString(9, (String) data.get("avatar"));
            return ps;
        }, kh);
        return Map.of("id", kh.getKey().intValue());
    }

    // 更新宠物
    @PostMapping("/update")
    public Object update(@RequestBody Map<String, Object> data) {
        jdbc.update(
            "UPDATE pet_info SET name=?,type=?,breed=?,color=?,gender=?,sterilize=?,birthday=?,avatar=?,status=? WHERE id=?",
            data.get("name"), data.get("type"), data.get("breed"), data.get("color"),
            data.get("gender"), data.get("sterilize"), data.get("birthday"),
            data.get("avatar"), data.getOrDefault("status", 0), data.get("id"));
        return Map.of("ok", true);
    }
}
```

---

## 3. RemindController.java

```java
package com.pet.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.web.bind.annotation.*;
import java.text.SimpleDateFormat;
import java.util.*;

@RestController
@RequestMapping("/remind")
public class RemindController {

    @Autowired
    private JdbcTemplate jdbc;

    // 获取提醒列表
    @GetMapping("/list")
    public Object list(@RequestParam String openid) {
        // 先更新过期状态
        jdbc.update("UPDATE pet_remind SET status=2 WHERE status=0 AND remind_date < CURDATE()");

        List<Map<String, Object>> list = jdbc.queryForList(
            "SELECT r.id, r.user_openid AS userOpenid, r.pet_id AS petId, " +
            "r.remind_type AS remindType, r.title, " +
            "r.remind_date AS remindDate, r.remind_time AS remindTime, " +
            "r.remark, r.status, r.is_auto AS isAuto, r.create_time AS createTime, " +
            "p.name AS petName FROM pet_remind r " +
            "LEFT JOIN pet_info p ON r.pet_id=p.id " +
            "WHERE r.user_openid=? ORDER BY r.status ASC, r.remind_date ASC, r.remind_time ASC",
            openid);
        return Map.of("list", list);
    }

    // 新增提醒
    @PostMapping("/add")
    public Object add(@RequestBody Map<String, Object> data) {
        jdbc.update(
            "INSERT INTO pet_remind(user_openid,pet_id,remind_type,title,remind_date,remind_time,remark) VALUES(?,?,?,?,?,?,?)",
            data.get("userOpenid"), data.get("petId"), data.get("type"),
            data.get("title"), data.get("remindDate"), data.get("remindTime"),
            data.getOrDefault("remark", ""));
        return Map.of("ok", true);
    }

    // 标记完成
    @PostMapping("/done")
    public Object done(@RequestBody Map<String, Object> data) {
        jdbc.update("UPDATE pet_remind SET status=1 WHERE id=?",
                     data.get("id"));
        return Map.of("ok", true);
    }

    // 删除提醒
    @PostMapping("/delete")
    public Object delete(@RequestBody Map<String, Object> data) {
        jdbc.update("DELETE FROM pet_remind WHERE id=?", data.get("id"));
        return Map.of("ok", true);
    }

    // ============ 定时任务：每日凌晨自动生成繁育提醒 ============
    @Scheduled(cron = "0 0 2 * * ?")
    public void autoGenerateBreedRemind() {
        System.out.println("[定时任务] 开始生成繁育提醒...");

        // 查找所有有幼崽的窝次
        List<Map<String, Object>> babies = jdbc.queryForList(
            "SELECT b.id, b.name, b.birth_date, b.mating_id, m.user_openid, m.female_pet_id " +
            "FROM breed_baby b JOIN breed_mating m ON b.mating_id=m.id " +
            "WHERE b.birth_date IS NOT NULL AND b.sell_status != 2");

        SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd");
        String today = sdf.format(new Date());
        int count = 0;

        for (Map<String, Object> baby : babies) {
            if (baby.get("birth_date") == null) continue;
            String birthDate = baby.get("birth_date").toString();
            String openid = (String) baby.get("user_openid");
            int petId = (int) baby.get("female_pet_id");
            String babyName = (String) baby.getOrDefault("name", "幼崽");

            try {
                Date birth = sdf.parse(birthDate);
                long diffDays = (System.currentTimeMillis() - birth.getTime()) / (1000 * 3600 * 24);

                // 21天 → 驱虫
                if (diffDays == 21) {
                    insertRemind(openid, petId, "2", babyName + "首次驱虫提醒", today);
                    count++;
                }
                // 28天 → 断奶
                if (diffDays == 28) {
                    insertRemind(openid, petId, "8", babyName + "断奶过渡提醒", today);
                    count++;
                }
                // 56天 → 首针疫苗
                if (diffDays == 56) {
                    insertRemind(openid, petId, "1", babyName + "首针疫苗提醒", today);
                    count++;
                }
            } catch (Exception ignored) {}
        }
        System.out.println("[定时任务] 生成 " + count + " 条繁育提醒");
    }

    private void insertRemind(String openid, int petId, String type, String title, String date) {
        // 检查是否已存在
        Integer exists = jdbc.queryForObject(
            "SELECT COUNT(*) FROM pet_remind WHERE user_openid=? AND pet_id=? AND title=? AND remind_date=?",
            Integer.class, openid, petId, title, date);
        if (exists != null && exists == 0) {
            jdbc.update(
                "INSERT INTO pet_remind(user_openid,pet_id,remind_type,title,remind_date,is_auto) VALUES(?,?,?,?,?,1)",
                openid, petId, type, title, date);
        }
    }
}
```

---

## 4. FinanceController.java

```java
package com.pet.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/finance")
public class FinanceController {

    @Autowired
    private JdbcTemplate jdbc;

    // 获取账单列表（支持月份/分类/宠物/收支类型筛选）
    @GetMapping("/list")
    public Object list(@RequestParam String openid,
                       @RequestParam(defaultValue = "") String month,
                       @RequestParam(defaultValue = "") String classify,
                       @RequestParam(defaultValue = "0") Integer petId,
                       @RequestParam(defaultValue = "0") Integer recordType) {
        StringBuilder sql = new StringBuilder(
            "SELECT f.id, f.user_openid AS userOpenid, f.pet_id AS petId, " +
            "f.money, f.record_type AS recordType, f.classify, " +
            "f.record_date AS recordDate, f.remark, f.create_time AS createTime, " +
            "p.name AS petName FROM finance_record f " +
            "LEFT JOIN pet_info p ON f.pet_id=p.id WHERE f.user_openid=?");
        List<Object> args = new ArrayList<>();
        args.add(openid);

        if (!month.isEmpty()) { sql.append(" AND LEFT(f.record_date,7)=?"); args.add(month); }
        if (!classify.isEmpty()) { sql.append(" AND f.classify=?"); args.add(classify); }
        if (petId > 0) { sql.append(" AND f.pet_id=?"); args.add(petId); }
        if (recordType > 0) { sql.append(" AND f.record_type=?"); args.add(recordType); }

        sql.append(" ORDER BY f.record_date DESC, f.create_time DESC");

        List<Map<String, Object>> list = jdbc.queryForList(sql.toString(), args.toArray());

        // 计算汇总
        double income = 0, expense = 0;
        for (Map<String, Object> item : list) {
            double money = ((Number) item.get("money")).doubleValue();
            if ((int) item.get("recordType") == 1) income += money;
            else expense += money;
        }

        Map<String, Object> result = new HashMap<>();
        result.put("list", list);
        result.put("income", income);
        result.put("out", expense);
        result.put("net", income - expense);
        return result;
    }

    // 新增记录
    @PostMapping("/add")
    public Object add(@RequestBody Map<String, Object> data) {
        jdbc.update(
            "INSERT INTO finance_record(user_openid,pet_id,money,record_type,classify,record_date,remark) VALUES(?,?,?,?,?,?,?)",
            data.get("userOpenid"), data.getOrDefault("petId", null),
            data.get("money"), data.get("recordType"), data.get("classify"),
            data.get("recordDate"), data.getOrDefault("remark", ""));
        return Map.of("ok", true);
    }

    // 删除记录
    @PostMapping("/delete")
    public Object delete(@RequestBody Map<String, Object> data) {
        jdbc.update("DELETE FROM finance_record WHERE id=?", data.get("id"));
        return Map.of("ok", true);
    }

    // 获取收入分类统计（饼图用）
    @GetMapping("/chart/income")
    public Object chartIncome(@RequestParam String openid, @RequestParam String month) {
        return jdbc.queryForList(
            "SELECT classify, SUM(money) value FROM finance_record " +
            "WHERE user_openid=? AND record_type=1 AND LEFT(record_date,7)=? GROUP BY classify",
            openid, month);
    }

    // 获取支出分类统计（饼图用）
    @GetMapping("/chart/expense")
    public Object chartExpense(@RequestParam String openid, @RequestParam String month) {
        return jdbc.queryForList(
            "SELECT classify, SUM(money) value FROM finance_record " +
            "WHERE user_openid=? AND record_type=2 AND LEFT(record_date,7)=? GROUP BY classify",
            openid, month);
    }
}
```
---

## 5. BreedController.java（繁育窝次）

```java
package com.pet.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.web.bind.annotation.*;
import java.sql.*;
import java.util.*;

@RestController
@RequestMapping("/breed")
public class BreedController {

    @Autowired
    private JdbcTemplate jdbc;

    // 窝次列表
    @GetMapping("/list")
    public Object list(@RequestParam String openid) {
        return jdbc.queryForList(
            "SELECT m.id, m.user_openid AS userOpenid, m.male_pet_id AS malePetId, " +
            "m.female_pet_id AS femalePetId, m.mate_date AS mateDate, " +
            "m.expect_date AS expectDate, m.actual_date AS actualDate, " +
            "m.total_count AS totalCount, m.alive_count AS aliveCount, " +
            "m.status, m.remark, m.create_time AS createTime, " +
            "  (SELECT name FROM pet_info WHERE id=m.male_pet_id) AS maleName, " +
            "  (SELECT name FROM pet_info WHERE id=m.female_pet_id) AS femaleName " +
            "FROM breed_mating m WHERE m.user_openid=? ORDER BY m.create_time DESC", openid);
    }

    // 窝次详情
    @GetMapping("/detail")
    public Object detail(@RequestParam Integer id) {
        return jdbc.queryForMap(
            "SELECT m.id, m.user_openid AS userOpenid, m.male_pet_id AS malePetId, " +
            "m.female_pet_id AS femalePetId, m.mate_date AS mateDate, " +
            "m.expect_date AS expectDate, m.actual_date AS actualDate, " +
            "m.total_count AS totalCount, m.alive_count AS aliveCount, " +
            "m.status, m.remark, m.create_time AS createTime, " +
            "  (SELECT name FROM pet_info WHERE id=m.male_pet_id) AS maleName, " +
            "  (SELECT name FROM pet_info WHERE id=m.female_pet_id) AS femaleName " +
            "FROM breed_mating m WHERE m.id=?", id);
    }

    // 创建窝次
    @PostMapping("/create")
    public Object create(@RequestBody Map<String, Object> data) {
        String sql = "INSERT INTO breed_mating(user_openid,male_pet_id,female_pet_id,mate_date,expect_date,status,remark) " +
                     "VALUES(?,?,?,?,?,1,?)";
        KeyHolder kh = new GeneratedKeyHolder();
        jdbc.update(con -> {
            PreparedStatement ps = con.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, (String) data.get("userOpenid"));
            ps.setInt(2, (int) data.get("malePetId"));
            ps.setInt(3, (int) data.get("femalePetId"));
            ps.setString(4, (String) data.get("mateDate"));
            ps.setString(5, (String) data.get("expectDate"));
            ps.setString(6, (String) data.getOrDefault("remark", ""));
            return ps;
        }, kh);
        return Map.of("id", kh.getKey().intValue());
    }

    // 确认生产（录入出生数据 + 批量生成幼崽）
    @PostMapping("/confirmBirth")
    public Object confirmBirth(@RequestBody Map<String, Object> data) {
        int id = (int) data.get("id");
        String actualDate = (String) data.get("actualDate");
        int total = (int) data.get("totalCount");
        int alive = (int) data.get("aliveCount");

        // 更新窝次状态
        jdbc.update("UPDATE breed_mating SET actual_date=?, total_count=?, alive_count=?, status=2 WHERE id=?",
                     actualDate, total, alive, id);

        // 获取母猫信息，生成幼崽
        Map<String, Object> mating = jdbc.queryForMap(
            "SELECT user_openid, female_pet_id FROM breed_mating WHERE id=?", id);
        String openid = (String) mating.get("user_openid");
        int femaleId = (int) mating.get("female_pet_id");

        // 批量插入幼崽
        for (int i = 0; i < alive; i++) {
            jdbc.update(
                "INSERT INTO breed_baby(mating_id,user_openid,name,birth_date) VALUES(?,?,?,?)",
                id, openid, "幼崽" + (i + 1), actualDate);
        }

        return Map.of("ok", true, "babyCount", alive);
    }

    // 获取幼崽列表
    @GetMapping("/babies")
    public Object babies(@RequestParam Integer matingId) {
        return jdbc.queryForList(
            "SELECT id, mating_id AS matingId, user_openid AS userOpenid, " +
            "name, birth_date AS birthDate, color, weight, " +
            "sell_status AS sellStatus, create_time AS createTime " +
            "FROM breed_baby WHERE mating_id=? ORDER BY id", matingId);
    }

    // 幼崽详情
    @GetMapping("/baby/detail")
    public Object babyDetail(@RequestParam Integer id) {
        return jdbc.queryForMap(
            "SELECT id, mating_id AS matingId, user_openid AS userOpenid, " +
            "name, birth_date AS birthDate, color, weight, " +
            "sell_status AS sellStatus, create_time AS createTime " +
            "FROM breed_baby WHERE id=?", id);
    }

    // 更新幼崽信息
    @PostMapping("/baby/update")
    public Object babyUpdate(@RequestBody Map<String, Object> data) {
        jdbc.update("UPDATE breed_baby SET name=?, color=?, weight=? WHERE id=?",
                     data.get("name"), data.get("color"), data.get("weight"), data.get("id"));
        return Map.of("ok", true);
    }

    // 幼崽出售
    @PostMapping("/baby/sell")
    public Object babySell(@RequestBody Map<String, Object> data) {
        int babyId = (int) data.get("id");
        // 更新幼崽状态
        jdbc.update("UPDATE breed_baby SET sell_status=2 WHERE id=?", babyId);
        // 写入销售记录
        jdbc.update(
            "INSERT INTO breed_sell(baby_id,buyer_name,buyer_phone,price,sell_date,remark) VALUES(?,?,?,?,CURDATE(),?)",
            babyId, data.get("buyerName"), data.getOrDefault("buyerPhone", ""),
            data.get("price"), data.getOrDefault("remark", ""));
        return Map.of("ok", true);
    }
}
```

---

## 6. 定时任务配置（添加到主启动类）

```java
// 在 PetApplication.java 或任何 @Configuration 类上加上：
@EnableScheduling
```

---

## 7. HospitalController.java（附近宠物医院）

```java
package com.pet.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/hospital")
public class HospitalController {

    @Autowired
    private JdbcTemplate jdbc;

    // 获取医院列表（支持关键词搜索）
    @GetMapping("/list")
    public Object list(@RequestParam(defaultValue = "") String keyword) {
        StringBuilder sql = new StringBuilder("SELECT * FROM pet_hospital WHERE 1=1");
        List<Object> args = new ArrayList<>();

        if (!keyword.isEmpty()) {
            sql.append(" AND (name LIKE ? OR address LIKE ? OR tags LIKE ? OR service LIKE ?)");
            String like = "%" + keyword + "%";
            args.add(like); args.add(like); args.add(like); args.add(like);
        }

        sql.append(" ORDER BY distance ASC");
        List<Map<String, Object>> list = jdbc.queryForList(sql.toString(), args.toArray());
        return Map.of("list", list);
    }
}
```

建表 SQL 详见第 9 节。

---

## 8. PetRecordController.java（体重身长健康记录）

```java
package com.pet.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/pet_record")
public class PetRecordController {

    @Autowired
    private JdbcTemplate jdbc;

    // 获取记录列表（按时间倒序，支持单宠物筛选+时间段筛选）
    @GetMapping("/list")
    public Object list(@RequestParam String openid,
                       @RequestParam(defaultValue = "0") Integer petId,
                       @RequestParam(defaultValue = "all") String period) {

        StringBuilder sql = new StringBuilder(
            "SELECT r.id, r.user_openid AS userOpenid, r.pet_id AS petId, " +
            "r.weight, r.height, r.record_date AS recordDate, r.remark, " +
            "r.create_time AS createTime, p.name AS petName FROM pet_record r " +
            "LEFT JOIN pet_info p ON r.pet_id=p.id WHERE r.user_openid=?");
        List<Object> args = new ArrayList<>();
        args.add(openid);

        if (petId > 0) { sql.append(" AND r.pet_id=?"); args.add(petId); }

        if (!period.equals("all")) {
            switch (period) {
                case "3month":  sql.append(" AND r.record_date >= DATE_SUB(CURDATE(), INTERVAL 3 MONTH)"); break;
                case "6month":  sql.append(" AND r.record_date >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)"); break;
                case "1year":   sql.append(" AND r.record_date >= DATE_SUB(CURDATE(), INTERVAL 1 YEAR)"); break;
            }
        }

        sql.append(" ORDER BY r.record_date DESC, r.create_time DESC");

        List<Map<String, Object>> list = jdbc.queryForList(sql.toString(), args.toArray());
        return Map.of("list", list);
    }

    // 新增记录
    @PostMapping("/add")
    public Object add(@RequestBody Map<String, Object> data) {
        jdbc.update(
            "INSERT INTO pet_record(user_openid, pet_id, weight, height, record_date, remark) " +
            "VALUES(?,?,?,?,?,?)",
            data.get("userOpenid"), data.get("petId"),
            data.get("weight"), data.get("height"),
            data.get("recordDate"), data.getOrDefault("remark", ""));
        return Map.of("ok", true);
    }
}
```

建表 SQL 详见第 9 节。

---

## 9. 数据库初始化 SQL（完整版）

> **重要**：以下建表 SQL 包含了所有核心业务表，必须在 Spring Boot 启动前执行，否则所有接口都会报 500 错误。

### 9.1 创建数据库

```sql
CREATE DATABASE IF NOT EXISTS pet_db
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;
USE pet_db;
```

### 9.2 宠物信息表（最核心的表）

```sql
CREATE TABLE IF NOT EXISTS pet_info (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    user_openid VARCHAR(64)   COMMENT '用户OpenID',
    name        VARCHAR(50)   COMMENT '宠物名字',
    type        VARCHAR(10)   COMMENT '品类：猫/狗',
    breed       VARCHAR(50)   COMMENT '品种',
    color       VARCHAR(50)   COMMENT '颜色',
    gender      VARCHAR(10)   COMMENT '性别：公/母',
    sterilize   TINYINT DEFAULT 0 COMMENT '绝育：0未绝育/1已绝育',
    birthday    VARCHAR(10)   COMMENT '生日 yyyy-MM-dd',
    avatar      VARCHAR(500)  COMMENT '头像URL',
    status      TINYINT DEFAULT 0 COMMENT '状态：0正常/1已删除',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP
) COMMENT='宠物基本信息表';
```

### 9.3 提醒表

```sql
CREATE TABLE IF NOT EXISTS pet_remind (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    user_openid VARCHAR(64)   COMMENT '用户OpenID',
    pet_id      INT           COMMENT '宠物ID',
    remind_type VARCHAR(20)   COMMENT '提醒类型：1疫苗/2驱虫/3体检/4洗澡/5剪指甲/6喂食/7遛狗/8断奶/9其他',
    title       VARCHAR(100)  COMMENT '提醒标题',
    remind_date VARCHAR(10)   COMMENT '提醒日期 yyyy-MM-dd',
    remind_time VARCHAR(10)   COMMENT '提醒时间 HH:mm',
    remark      VARCHAR(200)  COMMENT '备注',
    status      TINYINT DEFAULT 0 COMMENT '状态：0待完成/1已完成/2过期',
    is_auto     TINYINT DEFAULT 0 COMMENT '是否自动生成：0手动/1系统自动',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP
) COMMENT='宠物提醒表';
```

### 9.4 财务记录表

```sql
CREATE TABLE IF NOT EXISTS finance_record (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    user_openid VARCHAR(64)   COMMENT '用户OpenID',
    pet_id      INT           COMMENT '宠物ID（0表示通用）',
    money       DECIMAL(10,2) COMMENT '金额',
    record_type TINYINT       COMMENT '类型：1收入/2支出',
    classify    VARCHAR(50)   COMMENT '分类：猫粮/狗粮/零食/玩具/医疗/美容/繁育/其他',
    record_date VARCHAR(10)   COMMENT '记录日期 yyyy-MM-dd',
    remark      VARCHAR(200)  COMMENT '备注',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP
) COMMENT='财务记录表';
```

### 9.5 繁育窝次表

```sql
CREATE TABLE IF NOT EXISTS breed_mating (
    id            INT AUTO_INCREMENT PRIMARY KEY,
    user_openid   VARCHAR(64)   COMMENT '用户OpenID',
    male_pet_id   INT           COMMENT '公宠物ID',
    female_pet_id INT           COMMENT '母宠物ID',
    mate_date     VARCHAR(10)   COMMENT '配种日期 yyyy-MM-dd',
    expect_date   VARCHAR(10)   COMMENT '预产日期 yyyy-MM-dd',
    actual_date   VARCHAR(10)   COMMENT '实际生产日期 yyyy-MM-dd',
    total_count   INT DEFAULT 0 COMMENT '总产仔数',
    alive_count   INT DEFAULT 0 COMMENT '存活数',
    status        TINYINT DEFAULT 1 COMMENT '状态：1待产/2已生产/3已结束',
    remark        VARCHAR(200)  COMMENT '备注',
    create_time   DATETIME DEFAULT CURRENT_TIMESTAMP
) COMMENT='繁育窝次表';
```

### 9.6 幼崽表

```sql
CREATE TABLE IF NOT EXISTS breed_baby (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    mating_id   INT           COMMENT '窝次ID',
    user_openid VARCHAR(64)   COMMENT '用户OpenID',
    name        VARCHAR(50)   COMMENT '幼崽名称',
    birth_date  VARCHAR(10)   COMMENT '出生日期 yyyy-MM-dd',
    color       VARCHAR(50)   COMMENT '颜色花纹',
    weight      VARCHAR(20)   COMMENT '体重(g)',
    sell_status TINYINT DEFAULT 0 COMMENT '出售状态：0在售/1已预定/2已售出',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP
) COMMENT='繁育幼崽表';
```

### 9.7 幼崽销售记录表

```sql
CREATE TABLE IF NOT EXISTS breed_sell (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    baby_id     INT           COMMENT '幼崽ID',
    buyer_name  VARCHAR(50)   COMMENT '买家姓名',
    buyer_phone VARCHAR(20)   COMMENT '买家电话',
    price       DECIMAL(10,2) COMMENT '售价',
    sell_date   VARCHAR(10)   COMMENT '出售日期 yyyy-MM-dd',
    remark      VARCHAR(200)  COMMENT '备注',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP
) COMMENT='幼崽销售记录表';
```

### 9.8 健康记录表（体重/身长）

```sql
CREATE TABLE IF NOT EXISTS pet_record (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    user_openid VARCHAR(64)   COMMENT '用户ID',
    pet_id      INT           COMMENT '宠物ID',
    weight      DECIMAL(5,2)  COMMENT '体重(kg)',
    height      DECIMAL(5,1)  COMMENT '身长(cm)',
    record_date VARCHAR(10)   COMMENT '记录日期 yyyy-MM-dd',
    remark      VARCHAR(200)  COMMENT '备注',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP
) COMMENT='宠物健康记录表';
```

### 9.9 宠物医院表

```sql
CREATE TABLE IF NOT EXISTS pet_hospital (
    id        INT AUTO_INCREMENT PRIMARY KEY,
    name      VARCHAR(100)  COMMENT '医院名称',
    address   VARCHAR(200)  COMMENT '地址',
    lat       DOUBLE        COMMENT '纬度',
    lng       DOUBLE        COMMENT '经度',
    distance  VARCHAR(20)   COMMENT '距离（km）',
    score     VARCHAR(10)   COMMENT '评分',
    open_time VARCHAR(50)   COMMENT '营业时间',
    phone     VARCHAR(20)   COMMENT '电话',
    tags      VARCHAR(100)  COMMENT '标签',
    service   VARCHAR(200)  COMMENT '服务项目'
) COMMENT='宠物医院表';

-- 演示数据（武汉地区 6 家）
INSERT INTO pet_hospital (name, address, lat, lng, distance, score, open_time, phone, tags, service) VALUES
('瑞派宠物医院（光谷店）',   '武汉市洪山区光谷大道光谷天地',        30.508, 114.408, '1.2km', '4.9', '24小时',       '027-87800001', '综合医院,24小时',     '疫苗接种 · 绝育手术 · 体检'),
('芭比堂动物医院（武昌分院）', '武汉市武昌区中北路凯德1818',          30.560, 114.343, '3.5km', '4.8', '09:00-21:00',  '027-87286666', '连锁品牌,骨科专科',   '骨科手术 · 牙科 · 皮肤病'),
('联合动物医院（汉口总院）',   '武汉市江汉区解放大道武商MALL',       30.590, 114.280, '5.8km', '4.7', '09:00-22:00',  '027-85800088', '大型综合,影像中心',   'CT核磁 · 心脏专科 · 肿瘤'),
('瑞鹏宠物医院（江夏分院）',   '武汉市江夏区文化大道联投广场',       30.375, 114.320, '2.1km', '4.6', '09:00-21:00',  '027-87990001', '社区医院,疫苗定点',   '疫苗接种 · 常规体检 · 驱虫'),
('爱诺动物医院（南湖店）',    '武汉市洪山区南湖大道保利心语',        30.495, 114.315, '0.8km', '4.8', '09:00-20:00',  '027-87778899', '猫友好,异宠',         '猫咪专科 · 兔子仓鼠 · 绝育'),
('科道动物医院（徐东店）',    '武汉市武昌区徐东大街销品茂',          30.585, 114.355, '4.2km', '4.5', '09:00-21:00',  '027-86770022', '眼科专科,转诊中心',   '眼科手术 · 转诊急救 · 住院护理');
```

### 9.10 笔记表（可选，如果 note 模块需要）

```sql
CREATE TABLE IF NOT EXISTS pet_note (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    user_openid VARCHAR(64)   COMMENT '用户OpenID',
    pet_id      INT           COMMENT '宠物ID',
    title       VARCHAR(100)  COMMENT '笔记标题',
    content     TEXT          COMMENT '笔记内容',
    create_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    update_time DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) COMMENT='宠物笔记表';
```

---

## 9A. NoteController.java（宠物笔记）

```java
package com.pet.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/note")
public class NoteController {

    @Autowired
    private JdbcTemplate jdbc;

    // 获取笔记列表（按宠物筛选）
    @GetMapping("/list")
    public Object list(@RequestParam String openid,
                       @RequestParam(defaultValue = "0") Integer petId) {
        StringBuilder sql = new StringBuilder(
            "SELECT * FROM pet_note WHERE user_openid=?");
        List<Object> args = new ArrayList<>();
        args.add(openid);

        if (petId > 0) {
            sql.append(" AND pet_id=?");
            args.add(petId);
        }

        sql.append(" ORDER BY update_time DESC");
        List<Map<String, Object>> list = jdbc.queryForList(sql.toString(), args.toArray());
        return Map.of("list", list);
    }

    // 新增笔记
    @PostMapping("/add")
    public Object add(@RequestBody Map<String, Object> data) {
        jdbc.update(
            "INSERT INTO pet_note(user_openid, pet_id, title, content) VALUES(?,?,?,?)",
            data.get("userOpenid"), data.get("petId"),
            data.getOrDefault("title", "无标题"), data.get("content"));
        return Map.of("ok", true);
    }

    // 删除笔记
    @PostMapping("/delete")
    public Object delete(@RequestBody Map<String, Object> data) {
        jdbc.update("DELETE FROM pet_note WHERE id=?", data.get("id"));
        return Map.of("ok", true);
    }
}
```

---

## 10. application.properties 补充

```properties
# 如果使用 MySQL 数据库
spring.datasource.url=jdbc:mysql://localhost:3306/pet_db?useUnicode=true&characterEncoding=utf8mb4&serverTimezone=Asia/Shanghai
spring.datasource.username=root
spring.datasource.password=你的密码
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver
```
