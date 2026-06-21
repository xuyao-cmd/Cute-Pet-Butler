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

    /**
     * 获取医院列表（支持关键词搜索）
     */
    @GetMapping("/list")
    public Object list(@RequestParam(defaultValue = "") String keyword) {
        StringBuilder sql = new StringBuilder("SELECT id, name, phone, address, lng, lat, create_time FROM pet_hospital WHERE 1=1");
        List<Object> args = new ArrayList<>();

        if (!keyword.isEmpty()) {
            sql.append(" AND (name LIKE ? OR address LIKE ?)");
            String like = "%" + keyword + "%";
            args.add(like); args.add(like);
        }

        sql.append(" ORDER BY id ASC");
        List<Map<String, Object>> list = jdbc.queryForList(sql.toString(), args.toArray());
        return Collections.singletonMap("list", list);
    }
}
