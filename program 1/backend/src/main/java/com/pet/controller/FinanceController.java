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

    /**
     * 获取账单列表（支持月份/分类/宠物/收支类型筛选）
     */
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

    /**
     * 新增记录
     */
    @PostMapping("/add")
    public Object add(@RequestBody Map<String, Object> data) {
        jdbc.update(
            "INSERT INTO finance_record(user_openid,pet_id,money,record_type,classify,record_date,remark) VALUES(?,?,?,?,?,?,?)",
            data.get("userOpenid"), data.getOrDefault("petId", null),
            data.get("money"), data.get("recordType"), data.get("classify"),
            data.get("recordDate"), data.getOrDefault("remark", ""));
        return Collections.singletonMap("ok", true);
    }

    /**
     * 删除记录
     */
    @PostMapping("/delete")
    public Object delete(@RequestBody Map<String, Object> data) {
        jdbc.update("DELETE FROM finance_record WHERE id=?", data.get("id"));
        return Collections.singletonMap("ok", true);
    }

    /**
     * 收入分类统计（饼图用）
     */
    @GetMapping("/chart/income")
    public Object chartIncome(@RequestParam String openid, @RequestParam String month) {
        return jdbc.queryForList(
            "SELECT classify, SUM(money) value FROM finance_record " +
            "WHERE user_openid=? AND record_type=1 AND LEFT(record_date,7)=? GROUP BY classify",
            openid, month);
    }

    /**
     * 支出分类统计（饼图用）
     */
    @GetMapping("/chart/expense")
    public Object chartExpense(@RequestParam String openid, @RequestParam String month) {
        return jdbc.queryForList(
            "SELECT classify, SUM(money) value FROM finance_record " +
            "WHERE user_openid=? AND record_type=2 AND LEFT(record_date,7)=? GROUP BY classify",
            openid, month);
    }
}
