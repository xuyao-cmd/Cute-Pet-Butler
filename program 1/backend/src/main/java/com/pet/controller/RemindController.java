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

    /**
     * 获取提醒列表
     */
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
        return Collections.singletonMap("list", list);
    }

    /**
     * 新增提醒
     */
    @PostMapping("/add")
    public Object add(@RequestBody Map<String, Object> data) {
        jdbc.update(
            "INSERT INTO pet_remind(user_openid,pet_id,remind_type,title,remind_date,remind_time,remark) VALUES(?,?,?,?,?,?,?)",
            data.get("userOpenid"), data.get("petId"), data.get("type"),
            data.get("title"), data.get("remindDate"), data.get("remindTime"),
            data.getOrDefault("remark", ""));
        return Collections.singletonMap("ok", true);
    }

    /**
     * 标记完成
     */
    @PostMapping("/done")
    public Object done(@RequestBody Map<String, Object> data) {
        jdbc.update("UPDATE pet_remind SET status=1 WHERE id=?", data.get("id"));
        return Collections.singletonMap("ok", true);
    }

    /**
     * 删除提醒
     */
    @PostMapping("/delete")
    public Object delete(@RequestBody Map<String, Object> data) {
        jdbc.update("DELETE FROM pet_remind WHERE id=?", data.get("id"));
        return Collections.singletonMap("ok", true);
    }

    // ==================== 定时任务：每日凌晨自动生成繁育提醒 ====================

    @Scheduled(cron = "0 0 2 * * ?")
    public void autoGenerateBreedRemind() {
        System.out.println("[定时任务] 开始生成繁育提醒...");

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
