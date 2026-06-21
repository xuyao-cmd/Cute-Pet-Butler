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

    /**
     * 获取笔记列表（按宠物筛选）
     */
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
        return Collections.singletonMap("list", list);
    }

    /**
     * 新增笔记
     */
    @PostMapping("/add")
    public Object add(@RequestBody Map<String, Object> data) {
        jdbc.update(
            "INSERT INTO pet_note(user_openid, pet_id, title, content) VALUES(?,?,?,?)",
            data.get("userOpenid"), data.get("petId"),
            data.getOrDefault("title", "无标题"), data.get("content"));
        return Collections.singletonMap("ok", true);
    }

    /**
     * 删除笔记
     */
    @PostMapping("/delete")
    public Object delete(@RequestBody Map<String, Object> data) {
        jdbc.update("DELETE FROM pet_note WHERE id=?", data.get("id"));
        return Collections.singletonMap("ok", true);
    }
}
