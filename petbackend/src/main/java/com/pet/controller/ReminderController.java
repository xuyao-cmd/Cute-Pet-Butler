package com.pet.controller;

import com.pet.entity.Reminder;
import com.pet.service.PetService;
import org.springframework.web.bind.annotation.*;

import javax.annotation.Resource;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/reminder")
public class ReminderController {

    @Resource
    private PetService petService;

    @GetMapping("/list/{userId}")
    public Map<String, Object> list(@PathVariable Integer userId) {
        Map<String, Object> res = new HashMap<>();
        res.put("code", 200);
        res.put("msg", "获取成功");
        res.put("data", petService.getReminderList(userId));
        return res;
    }

    @PostMapping
    public Map<String, Object> add(@RequestBody Reminder r) {
        Map<String, Object> res = new HashMap<>();
        if (r.getPetId() == null || r.getType() == null || r.getRemindDate() == null) {
            res.put("code", 400); res.put("msg", "请填写必填项"); return res;
        }
        int rows = petService.addReminder(r);
        res.put("code", rows > 0 ? 200 : 500);
        res.put("msg", rows > 0 ? "添加成功" : "添加失败");
        return res;
    }

    @PutMapping("/{id}")
    public Map<String, Object> updateStatus(@PathVariable Integer id, @RequestBody Map<String, String> body) {
        Map<String, Object> res = new HashMap<>();
        String status = body.get("status");
        int rows = petService.updateReminderStatus(id, status);
        res.put("code", rows > 0 ? 200 : 500);
        res.put("msg", rows > 0 ? "更新成功" : "更新失败");
        return res;
    }

    @DeleteMapping("/{id}")
    public Map<String, Object> delete(@PathVariable Integer id) {
        Map<String, Object> res = new HashMap<>();
        int rows = petService.deleteReminder(id);
        res.put("code", rows > 0 ? 200 : 500);
        res.put("msg", rows > 0 ? "删除成功" : "删除失败");
        return res;
    }
}
