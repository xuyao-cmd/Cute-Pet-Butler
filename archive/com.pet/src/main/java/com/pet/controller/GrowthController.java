package com.pet.controller;

import com.pet.entity.Growth;
import com.pet.mapper.GrowthMapper;
import org.springframework.web.bind.annotation.*;
import javax.annotation.Resource;
import java.util.Map;

@RestController
@RequestMapping("/growth")
public class GrowthController {
    @Resource
    GrowthMapper mapper;

    @PostMapping("/add")
    public Map add(@RequestBody Growth g) {
        mapper.insert(g);
        return Map.of("success", true);
    }

    @GetMapping("/list")
    public Map list(Integer petId) {
        return Map.of("list", mapper.list(petId));
    }
}
