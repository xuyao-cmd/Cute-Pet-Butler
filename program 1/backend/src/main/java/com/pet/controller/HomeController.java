package com.pet.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import java.text.SimpleDateFormat;
import java.util.*;

@RestController
@RequestMapping("/home")
public class HomeController {

    @Autowired
    private JdbcTemplate jdbc;

    /**
     * 首页待办统计
     */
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

    /**
     * 首页精简宠物列表
     */
    @GetMapping("/pet/list/home")
    public Object petListHome(@RequestParam String openid) {
        List<Map<String, Object>> list = jdbc.queryForList(
            "SELECT id, name, type, breed, avatar, birthday, status " +
            "FROM pet_info WHERE user_openid=? AND status=0 LIMIT 5", openid);
        return Collections.singletonMap("list", list);
    }

    /**
     * 本月收支汇总
     */
    @GetMapping("/finance/sum/month")
    public Object financeSumMonth(@RequestParam String openid) {
        String month = new SimpleDateFormat("yyyy-MM").format(new Date());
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
