package com.pet.controller;

import com.pet.entity.FeedPlan;
import com.pet.service.PetService;
import org.springframework.web.bind.annotation.*;

import javax.annotation.Resource;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/feeding")
public class FeedingController {

    @Resource
    private PetService petService;

    @GetMapping("/list/{userId}")
    public Map<String, Object> list(@PathVariable Integer userId) {
        Map<String, Object> res = new HashMap<>();
        res.put("code", 200);
        res.put("msg", "获取成功");
        res.put("data", petService.getFeedPlanListByUser(userId));
        return res;
    }

    @PostMapping
    public Map<String, Object> add(@RequestBody FeedPlan p) {
        Map<String, Object> res = new HashMap<>();
        if (p.getPetId() == null || p.getFoodType() == null) {
            res.put("code", 400); res.put("msg", "请填写必填项"); return res;
        }
        int rows = petService.addFeedPlan(p);
        res.put("code", rows > 0 ? 200 : 500);
        res.put("msg", rows > 0 ? "添加成功" : "添加失败");
        return res;
    }

    @DeleteMapping("/{id}")
    public Map<String, Object> delete(@PathVariable Integer id) {
        Map<String, Object> res = new HashMap<>();
        int rows = petService.deleteFeedPlan(id);
        res.put("code", rows > 0 ? 200 : 500);
        res.put("msg", rows > 0 ? "删除成功" : "删除失败");
        return res;
    }
}
