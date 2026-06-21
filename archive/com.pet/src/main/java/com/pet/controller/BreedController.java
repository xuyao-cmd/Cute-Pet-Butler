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
            "SELECT m.*, " +
            "  (SELECT name FROM pet_info WHERE id=m.male_pet_id) maleName, " +
            "  (SELECT name FROM pet_info WHERE id=m.female_pet_id) femaleName " +
            "FROM breed_mating m WHERE m.user_openid=? ORDER BY m.create_time DESC", openid);
    }

    // 窝次详情
    @GetMapping("/detail")
    public Object detail(@RequestParam Integer id) {
        return jdbc.queryForMap(
            "SELECT m.*, " +
            "  (SELECT name FROM pet_info WHERE id=m.male_pet_id) maleName, " +
            "  (SELECT name FROM pet_info WHERE id=m.female_pet_id) femaleName " +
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
            "SELECT * FROM breed_baby WHERE mating_id=? ORDER BY id", matingId);
    }

    // 幼崽详情
    @GetMapping("/baby/detail")
    public Object babyDetail(@RequestParam Integer id) {
        return jdbc.queryForMap("SELECT * FROM breed_baby WHERE id=?", id);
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
