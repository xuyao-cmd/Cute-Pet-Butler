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
        return Map.of("list", list);
    }

    // 获取所有在档宠物（下拉选择用）
    @GetMapping("/list/active")
    public Object listActive(@RequestParam String openid) {
        List<Map<String, Object>> list = jdbc.queryForList(
            "SELECT id, name, type, breed, avatar FROM pet_info WHERE user_openid=? AND status=0",
            openid);
        return Map.of("list", list);
    }

    // 宠物详情（需校验用户身份）
    @GetMapping("/detail")
    public Object detail(@RequestParam Integer id,
                         @RequestParam String openid) {
        return jdbc.queryForMap(
            "SELECT * FROM pet_info WHERE id=? AND user_openid=?", id, openid);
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

    // 更新宠物（需校验用户身份）
    @PostMapping("/update")
    public Object update(@RequestBody Map<String, Object> data) {
        jdbc.update(
            "UPDATE pet_info SET name=?,type=?,breed=?,color=?,gender=?,sterilize=?,birthday=?,avatar=?,status=? " +
            "WHERE id=? AND user_openid=?",
            data.get("name"), data.get("type"), data.get("breed"), data.get("color"),
            data.get("gender"), data.get("sterilize"), data.get("birthday"),
            data.get("avatar"), data.getOrDefault("status", 0),
            data.get("id"), data.get("userOpenid"));
        return Map.of("ok", true);
    }
}
