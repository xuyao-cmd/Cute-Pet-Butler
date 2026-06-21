package com.pet.controller;

import com.pet.entity.CostRecord;
import com.pet.service.PetService;
import org.springframework.web.bind.annotation.*;

import javax.annotation.Resource;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/bill")
public class BillController {

    @Resource
    private PetService petService;

    @GetMapping("/list/{userId}")
    public Map<String, Object> list(@PathVariable Integer userId) {
        Map<String, Object> res = new HashMap<>();
        res.put("code", 200);
        res.put("msg", "获取成功");
        res.put("data", petService.getCostList(userId));
        return res;
    }

    @PostMapping
    public Map<String, Object> add(@RequestBody CostRecord c) {
        Map<String, Object> res = new HashMap<>();
        if (c.getAmount() == null || c.getRecordDate() == null) {
            res.put("code", 400); res.put("msg", "请填写金额和日期"); return res;
        }
        int rows = petService.addCost(c);
        res.put("code", rows > 0 ? 200 : 500);
        res.put("msg", rows > 0 ? "记账成功" : "记账失败");
        return res;
    }

    @DeleteMapping("/{id}")
    public Map<String, Object> delete(@PathVariable Integer id) {
        Map<String, Object> res = new HashMap<>();
        int rows = petService.deleteCost(id);
        res.put("code", rows > 0 ? 200 : 500);
        res.put("msg", rows > 0 ? "删除成功" : "删除失败");
        return res;
    }
}
