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

    // 获取记录列表（支持单宠物筛选 + 时间段筛选）
    @GetMapping("/list")
    public Object list(@RequestParam String openid,
                       @RequestParam(defaultValue = "0") Integer petId,
                       @RequestParam(defaultValue = "all") String period) {

        StringBuilder sql = new StringBuilder(
            "SELECT r.*, p.name petName FROM pet_record r " +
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
